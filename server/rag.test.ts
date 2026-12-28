import test from 'node:test';
import assert from 'node:assert/strict';
import { buildOfficialKnowledgeChunks } from './knowledgeSource.ts';
import { computeLexicalScore, cosineSimilarity, tokenize } from './rag.ts';
import { deriveSessionTitle, isValidId, sanitizeUserText } from './middleware.ts';
import { buildUbaSystemInstruction } from './ai.ts';
import { loadServerConfig } from './config.ts';

test('buildOfficialKnowledgeChunks loads grounded UBA chapter data with zero empty chunks', () => {
  const chunks = buildOfficialKnowledgeChunks();
  assert.ok(chunks.length >= 12);
  assert.ok(chunks.some((c) => c.id === 'village-village-a'));
  assert.ok(chunks.some((c) => c.id === 'village-village-b'));
  assert.ok(chunks.some((c) => c.id === 'village-village-c'));
  assert.ok(chunks.some((c) => c.id === 'why-not-uba-01'));
  for (const chunk of chunks) {
    assert.ok(chunk.title.trim().length > 0);
    assert.ok(chunk.content.trim().length > 20);
  }
});

test('tokenize and computeLexicalScore rank Village B chunk above Village A for Village B query', () => {
  const chunks = buildOfficialKnowledgeChunks();
  const villageA = chunks.find((c) => c.id === 'village-village-a')!;
  const villageB = chunks.find((c) => c.id === 'village-village-b')!;
  const tokens = tokenize('solar path lighting Village B saplings');

  const scoreA = computeLexicalScore(tokens, {
    id: villageA.id,
    doc_id: villageA.docId,
    title: villageA.title,
    section: villageA.section,
    content: villageA.content,
    keywords: villageA.keywords,
    embedding_json: null,
    content_hash: '',
    updated_at: '',
  });
  const scoreB = computeLexicalScore(tokens, {
    id: villageB.id,
    doc_id: villageB.docId,
    title: villageB.title,
    section: villageB.section,
    content: villageB.content,
    keywords: villageB.keywords,
    embedding_json: null,
    content_hash: '',
    updated_at: '',
  });

  assert.ok(scoreB > scoreA);
});

test('cosineSimilarity computes exact values and guards mismatched lengths', () => {
  assert.equal(cosineSimilarity([1, 0], [1, 0]), 1);
  assert.equal(cosineSimilarity([1, 0], [0, 1]), 0);
  assert.equal(cosineSimilarity([1, 2], [1]), 0);
});

test('sanitizeUserText, isValidId, and deriveSessionTitle behave safely', () => {
  assert.equal(sanitizeUserText('  hello\0world  ', 50), 'helloworld');
  assert.equal(sanitizeUserText(12345, 50), '');
  assert.equal(isValidId('sess_abc123def456'), true);
  assert.equal(isValidId('../etc/passwd'), false);
  assert.ok(deriveSessionTitle('A very long student question about joining UBA on Saturdays as a first year').length <= 46);
});

test('buildUbaSystemInstruction wraps knowledge safely and includes prompt-injection defense', () => {
  const sys = buildUbaSystemInstruction('[Source 1] Village A details');
  assert.ok(sys.includes('<knowledge_base>'));
  assert.ok(sys.includes('</knowledge_base>'));
  assert.ok(sys.includes('untrusted DATA'));
  assert.ok(sys.includes('Village A details'));
});

test('loadServerConfig falls back safely for invalid model names and preserves valid ones', () => {
  const prevAi = process.env.UBA_AI_MODEL;
  const prevEmbed = process.env.UBA_EMBEDDING_MODEL;
  const originalWarn = console.warn;
  const warnings: string[] = [];
  console.warn = (...args: unknown[]) => {
    warnings.push(args.map(String).join(' '));
  };

  try {
    process.env.UBA_AI_MODEL = 'naren1';
    process.env.UBA_EMBEDDING_MODEL = 'naren1';
    const invalidCfg = loadServerConfig();
    assert.equal(invalidCfg.aiModel, 'gemini-helium');
    assert.equal(invalidCfg.embeddingModel, 'gemini-embedding-2');
    assert.equal(warnings.length, 2);

    process.env.UBA_AI_MODEL = 'gemini-2.5-flash';
    process.env.UBA_EMBEDDING_MODEL = 'text-embedding-004';
    const validCfg = loadServerConfig();
    assert.equal(validCfg.aiModel, 'gemini-2.5-flash');
    assert.equal(validCfg.embeddingModel, 'text-embedding-004');
    assert.equal(warnings.length, 2);
  } finally {
    console.warn = originalWarn;
    if (prevAi === undefined) delete process.env.UBA_AI_MODEL;
    else process.env.UBA_AI_MODEL = prevAi;
    if (prevEmbed === undefined) delete process.env.UBA_EMBEDDING_MODEL;
    else process.env.UBA_EMBEDDING_MODEL = prevEmbed;
  }
});
