import crypto from 'node:crypto';
import type { ServerConfig } from './config.ts';
import {
  listAllKnowledgeChunks,
  pruneKnowledgeChunksExcept,
  setSetting,
  upsertKnowledgeChunk,
  type KnowledgeChunkRecord,
  type MessageSource,
} from './db.ts';
import { buildOfficialKnowledgeChunks } from './knowledgeSource.ts';
import { generateTextEmbeddings, resetEmbeddingCooldown } from './ai.ts';

function sha256(text: string): string {
  return crypto.createHash('sha256').update(text).digest('hex');
}

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length >= 2);
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length === 0 || b.length === 0 || a.length !== b.length) return 0;
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  if (magA === 0 || magB === 0) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

export function computeLexicalScore(queryTokens: string[], chunk: KnowledgeChunkRecord): number {
  if (queryTokens.length === 0) return 0;
  const hayTitle = `${chunk.title} ${chunk.section}`.toLowerCase();
  const hayKeywords = chunk.keywords.toLowerCase();
  const hayContent = chunk.content.toLowerCase();

  let score = 0;
  for (const token of queryTokens) {
    if (hayTitle.includes(token)) {
      score += 3.0;
    } else if (hayKeywords.includes(token)) {
      score += 2.2;
    } else if (hayContent.includes(token)) {
      score += 1.0;
    } else if (token.length >= 4) {
      // Soft prefix match for minor typos/inflections
      const prefix = token.slice(0, 4);
      if (hayKeywords.includes(prefix) || hayTitle.includes(prefix)) {
        score += 0.9;
      }
    }
  }
  return score / Math.sqrt(queryTokens.length + 1);
}

/**
 * Ingests and embeds official UBA chapter knowledge chunks into SQLite.
 * Re-uses stored embeddings when content hash is unchanged to save tokens.
 */
export async function syncKnowledgeBase(
  config: ServerConfig,
  forceReembed = false
): Promise<{ totalChunks: number; embeddedChunks: number; updatedChunks: number }> {
  const rawChunks = buildOfficialKnowledgeChunks();
  const existingRows = listAllKnowledgeChunks();
  const existingById = new Map(existingRows.map((row) => [row.id, row]));

  const toEmbed: Array<{
    raw: (typeof rawChunks)[number];
    hash: string;
  }> = [];

  const now = new Date().toISOString();

  for (const raw of rawChunks) {
    const hash = sha256(`${raw.title}\n${raw.section}\n${raw.content}`);
    const existing = existingById.get(raw.id);
    const hasEmbedding = Boolean(existing?.embedding_json);
    if (forceReembed || !existing || existing.content_hash !== hash || (!hasEmbedding && config.geminiApiKey)) {
      toEmbed.push({ raw, hash });
    }
  }

  if (forceReembed) {
    resetEmbeddingCooldown();
  }

  let updatedCount = 0;

  if (toEmbed.length > 0) {
    const textsToEmbed = toEmbed.map(
      (item) => `${item.raw.title} (${item.raw.section})\n${item.raw.content}`
    );
    const vectors = await generateTextEmbeddings(config, textsToEmbed, {
      bypassCooldown: forceReembed,
    });

    toEmbed.forEach((item, idx) => {
      const vec = vectors[idx];
      upsertKnowledgeChunk({
        id: item.raw.id,
        doc_id: item.raw.docId,
        title: item.raw.title,
        section: item.raw.section,
        content: item.raw.content,
        keywords: item.raw.keywords,
        embedding_json: vec ? JSON.stringify(vec) : existingById.get(item.raw.id)?.embedding_json ?? null,
        content_hash: item.hash,
        updated_at: now,
      });
      updatedCount += 1;
    });
  }

  pruneKnowledgeChunksExcept(rawChunks.map((c) => c.id));
  setSetting('knowledge_last_synced', now);

  const finalRows = listAllKnowledgeChunks();
  const embeddedCount = finalRows.filter((row) => Boolean(row.embedding_json)).length;
  return {
    totalChunks: finalRows.length,
    embeddedChunks: embeddedCount,
    updatedChunks: updatedCount,
  };
}

export interface RetrievedChunkResult {
  chunk: KnowledgeChunkRecord;
  score: number;
  source: MessageSource;
}

/**
 * Hybrid semantic + lexical retrieval over SQLite knowledge chunks.
 */
export async function retrieveRelevantKnowledge(
  config: ServerConfig,
  query: string,
  topK = 5
): Promise<RetrievedChunkResult[]> {
  const chunks = listAllKnowledgeChunks();
  if (chunks.length === 0) return [];

  const queryTokens = tokenize(query);
  const [queryVec] = await generateTextEmbeddings(config, [query]);

  const scored: RetrievedChunkResult[] = chunks.map((chunk) => {
    const lexical = computeLexicalScore(queryTokens, chunk);
    let semantic = 0;

    if (queryVec && chunk.embedding_json) {
      try {
        const storedVec = JSON.parse(chunk.embedding_json) as number[];
        semantic = Math.max(0, cosineSimilarity(queryVec, storedVec));
      } catch {
        semantic = 0;
      }
    }

    // Weighted hybrid fusion: vector similarity + lexical keyword boost
    const combined = queryVec && chunk.embedding_json
      ? semantic * 0.68 + Math.min(lexical / 3.5, 1.0) * 0.32
      : Math.min(lexical / 3.5, 1.0);

    return {
      chunk,
      score: Math.round(combined * 1000) / 1000,
      source: {
        docId: chunk.doc_id,
        title: chunk.title,
        section: chunk.section,
        score: Math.round(combined * 100) / 100,
      },
    };
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, topK);

  // Always keep at least the overview chunk available for broad greeting questions
  const hasOverview = top.some((item) => item.chunk.id === 'overview-01');
  if (!hasOverview && top.length > 0 && top[0].score < 0.25) {
    const overview = chunks.find((c) => c.id === 'overview-01');
    if (overview) {
      top[top.length - 1] = {
        chunk: overview,
        score: 0.2,
        source: {
          docId: overview.doc_id,
          title: overview.title,
          section: overview.section,
          score: 0.2,
        },
      };
    }
  }

  return top;
}

export function formatRetrievedContext(results: RetrievedChunkResult[]): string {
  if (results.length === 0) {
    return 'No matching records found in the official chapter knowledge base.';
  }
  return results
    .map(
      (r, idx) =>
        `[Source ${idx + 1}: ${r.chunk.title} · ${r.chunk.section}]\n${r.chunk.content}`
    )
    .join('\n\n---\n\n');
}
