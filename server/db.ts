import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export interface SessionRecord {
  id: string;
  title: string;
  owner_token_hash: string;
  created_at: string;
  updated_at: string;
}

export interface MessageSource {
  docId: string;
  title: string;
  section: string;
  score: number;
}

export interface MessageRecord {
  id: string;
  session_id: string;
  role: 'user' | 'assistant';
  content: string;
  sources_json: string;
  created_at: string;
}

export interface KnowledgeChunkRecord {
  id: string;
  doc_id: string;
  title: string;
  section: string;
  content: string;
  keywords: string;
  embedding_json: string | null;
  content_hash: string;
  updated_at: string;
}

let dbInstance: DatabaseSync | null = null;

export function initDatabase(dbPath: string): DatabaseSync {
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec(`PRAGMA journal_mode = WAL;`);
  db.exec(`PRAGMA foreign_keys = ON;`);

  db.exec(`
    CREATE TABLE IF NOT EXISTS chat_sessions (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      owner_token_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_owner_updated
      ON chat_sessions (owner_token_hash, updated_at DESC);

    CREATE TABLE IF NOT EXISTS chat_messages (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
      content TEXT NOT NULL,
      sources_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL,
      FOREIGN KEY (session_id) REFERENCES chat_sessions(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_messages_session_created
      ON chat_messages (session_id, created_at ASC);

    CREATE TABLE IF NOT EXISTS knowledge_chunks (
      id TEXT PRIMARY KEY,
      doc_id TEXT NOT NULL,
      title TEXT NOT NULL,
      section TEXT NOT NULL,
      content TEXT NOT NULL,
      keywords TEXT NOT NULL,
      embedding_json TEXT,
      content_hash TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_knowledge_doc
      ON knowledge_chunks (doc_id);

    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  dbInstance = db;
  return db;
}

export function getDb(): DatabaseSync {
  if (!dbInstance) {
    throw new Error('Database has not been initialized.');
  }
  return dbInstance;
}

export function listSessionsByOwner(ownerHash: string): Array<SessionRecord & { message_count: number }> {
  const db = getDb();
  const stmt = db.prepare(`
    SELECT
      s.id,
      s.title,
      s.owner_token_hash,
      s.created_at,
      s.updated_at,
      COUNT(m.id) AS message_count
    FROM chat_sessions s
    LEFT JOIN chat_messages m ON m.session_id = s.id
    WHERE s.owner_token_hash = ?
    GROUP BY s.id
    ORDER BY s.updated_at DESC
    LIMIT 50
  `);
  return stmt.all(ownerHash) as unknown as Array<SessionRecord & { message_count: number }>;
}

export function getSessionForOwner(sessionId: string, ownerHash: string): SessionRecord | null {
  const db = getDb();
  const stmt = db.prepare(`
    SELECT id, title, owner_token_hash, created_at, updated_at
    FROM chat_sessions
    WHERE id = ? AND owner_token_hash = ?
  `);
  const row = stmt.get(sessionId, ownerHash) as unknown as SessionRecord | undefined;
  return row ?? null;
}

export function createSession(id: string, title: string, ownerHash: string): SessionRecord {
  const db = getDb();
  const now = new Date().toISOString();
  const stmt = db.prepare(`
    INSERT INTO chat_sessions (id, title, owner_token_hash, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?)
  `);
  stmt.run(id, title, ownerHash, now, now);
  return {
    id,
    title,
    owner_token_hash: ownerHash,
    created_at: now,
    updated_at: now,
  };
}

export function updateSessionTitleAndTimestamp(sessionId: string, ownerHash: string, title?: string): void {
  const db = getDb();
  const now = new Date().toISOString();
  if (title !== undefined) {
    db.prepare(`
      UPDATE chat_sessions SET title = ?, updated_at = ?
      WHERE id = ? AND owner_token_hash = ?
    `).run(title, now, sessionId, ownerHash);
  } else {
    db.prepare(`
      UPDATE chat_sessions SET updated_at = ?
      WHERE id = ? AND owner_token_hash = ?
    `).run(now, sessionId, ownerHash);
  }
}

export function deleteSessionForOwner(sessionId: string, ownerHash: string): boolean {
  const db = getDb();
  const res = db.prepare(`
    DELETE FROM chat_sessions WHERE id = ? AND owner_token_hash = ?
  `).run(sessionId, ownerHash);
  return Number(res.changes) > 0;
}

export function clearMessagesForOwnerSession(sessionId: string, ownerHash: string): boolean {
  const session = getSessionForOwner(sessionId, ownerHash);
  if (!session) return false;
  const db = getDb();
  db.prepare(`DELETE FROM chat_messages WHERE session_id = ?`).run(sessionId);
  updateSessionTitleAndTimestamp(sessionId, ownerHash, 'New chat with UBA AI');
  return true;
}

export function listMessages(sessionId: string, limit = 100): MessageRecord[] {
  const db = getDb();
  const stmt = db.prepare(`
    SELECT id, session_id, role, content, sources_json, created_at
    FROM chat_messages
    WHERE session_id = ?
    ORDER BY created_at ASC, rowid ASC
    LIMIT ?
  `);
  return stmt.all(sessionId, limit) as unknown as MessageRecord[];
}

export function insertMessage(
  id: string,
  sessionId: string,
  role: 'user' | 'assistant',
  content: string,
  sources: MessageSource[] = []
): MessageRecord {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO chat_messages (id, session_id, role, content, sources_json, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, sessionId, role, content, JSON.stringify(sources), now);
  return {
    id,
    session_id: sessionId,
    role,
    content,
    sources_json: JSON.stringify(sources),
    created_at: now,
  };
}

export function listAllKnowledgeChunks(): KnowledgeChunkRecord[] {
  const db = getDb();
  return db
    .prepare(`
      SELECT id, doc_id, title, section, content, keywords, embedding_json, content_hash, updated_at
      FROM knowledge_chunks
      ORDER BY doc_id ASC, id ASC
    `)
    .all() as unknown as KnowledgeChunkRecord[];
}

export function upsertKnowledgeChunk(chunk: KnowledgeChunkRecord): void {
  const db = getDb();
  db.prepare(`
    INSERT INTO knowledge_chunks (
      id, doc_id, title, section, content, keywords, embedding_json, content_hash, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      doc_id = excluded.doc_id,
      title = excluded.title,
      section = excluded.section,
      content = excluded.content,
      keywords = excluded.keywords,
      embedding_json = excluded.embedding_json,
      content_hash = excluded.content_hash,
      updated_at = excluded.updated_at
  `).run(
    chunk.id,
    chunk.doc_id,
    chunk.title,
    chunk.section,
    chunk.content,
    chunk.keywords,
    chunk.embedding_json,
    chunk.content_hash,
    chunk.updated_at
  );
}

export function pruneKnowledgeChunksExcept(validIds: string[]): void {
  const db = getDb();
  if (validIds.length === 0) {
    db.prepare(`DELETE FROM knowledge_chunks`).run();
    return;
  }
  const placeholders = validIds.map(() => '?').join(',');
  db.prepare(`DELETE FROM knowledge_chunks WHERE id NOT IN (${placeholders})`).run(...validIds);
}

export function getSetting(key: string): string | null {
  const db = getDb();
  const row = db
    .prepare(`SELECT value FROM app_settings WHERE key = ?`)
    .get(key) as unknown as { value: string } | undefined;
  return row?.value ?? null;
}

export function setSetting(key: string, value: string): void {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
  `).run(key, value, now);
}
