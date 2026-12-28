import crypto from 'node:crypto';
import { Router, type Request, type Response } from 'express';
import type { ServerConfig } from './config.ts';
import {
  clearMessagesForOwnerSession,
  createSession,
  deleteSessionForOwner,
  getSessionForOwner,
  getSetting,
  insertMessage,
  listAllKnowledgeChunks,
  listMessages,
  listSessionsByOwner,
  updateSessionTitleAndTimestamp,
  type MessageRecord,
} from './db.ts';
import {
  formatRetrievedContext,
  retrieveRelevantKnowledge,
  syncKnowledgeBase,
} from './rag.ts';
import { buildUbaSystemInstruction, streamUbaAnswer } from './ai.ts';
import {
  createRateLimiter,
  deriveSessionTitle,
  formatFriendlyUpstreamError,
  isValidId,
  resolveClientOwnerHash,
  sanitizeUserText,
} from './middleware.ts';

function serializeMessage(msg: MessageRecord) {
  let sources: Array<{ docId: string; title: string; section: string; score: number }> = [];
  try {
    sources = JSON.parse(msg.sources_json);
  } catch {
    sources = [];
  }
  return {
    id: msg.id,
    sessionId: msg.session_id,
    role: msg.role,
    content: msg.content,
    sources,
    createdAt: msg.created_at,
  };
}

export function createApiRouter(config: ServerConfig): Router {
  const router = Router();
  const chatRateLimiter = createRateLimiter(config);

  router.get('/health', (_req: Request, res: Response) => {
    const chunks = listAllKnowledgeChunks();
    const embeddedChunks = chunks.filter((c) => Boolean(c.embedding_json)).length;
    res.json({
      status: 'ok',
      aiConfigured: Boolean(config.geminiApiKey),
      model: config.aiModel,
      knowledgeChunks: chunks.length,
      embeddedChunks,
      lastSyncedAt: getSetting('knowledge_last_synced'),
    });
  });

  router.get('/knowledge', (_req: Request, res: Response) => {
    const chunks = listAllKnowledgeChunks().map((c) => ({
      id: c.id,
      docId: c.doc_id,
      title: c.title,
      section: c.section,
      hasEmbedding: Boolean(c.embedding_json),
      preview: c.content.slice(0, 180) + (c.content.length > 180 ? '…' : ''),
      updatedAt: c.updated_at,
    }));
    res.json({
      totalChunks: chunks.length,
      embeddedChunks: chunks.filter((c) => c.hasEmbedding).length,
      lastSyncedAt: getSetting('knowledge_last_synced'),
      chunks,
    });
  });

  router.post('/knowledge/reindex', chatRateLimiter, async (_req: Request, res: Response) => {
    try {
      const stats = await syncKnowledgeBase(config, true);
      res.json({ ok: true, ...stats });
    } catch (err) {
      const friendly = formatFriendlyUpstreamError(err);
      res.status(friendly.status).json({ error: friendly.message });
    }
  });

  router.get('/sessions', (req: Request, res: Response) => {
    const ownerHash = resolveClientOwnerHash(req);
    const sessions = listSessionsByOwner(ownerHash).map((s) => ({
      id: s.id,
      title: s.title,
      messageCount: s.message_count,
      createdAt: s.created_at,
      updatedAt: s.updated_at,
    }));
    res.json({ sessions });
  });

  router.post('/sessions', (req: Request, res: Response) => {
    const ownerHash = resolveClientOwnerHash(req);
    const title = sanitizeUserText(req.body?.title, 80) || 'New chat with UBA AI';
    const id = `sess_${crypto.randomUUID().replace(/-/g, '').slice(0, 18)}`;
    const session = createSession(id, title, ownerHash);
    res.status(201).json({
      session: {
        id: session.id,
        title: session.title,
        messageCount: 0,
        createdAt: session.created_at,
        updatedAt: session.updated_at,
      },
    });
  });

  router.get('/sessions/:id/messages', (req: Request, res: Response) => {
    const sessionId = String(req.params.id || '');
    if (!isValidId(sessionId)) {
      res.status(400).json({ error: 'Invalid session identifier.' });
      return;
    }
    const ownerHash = resolveClientOwnerHash(req);
    const session = getSessionForOwner(sessionId, ownerHash);
    if (!session) {
      res.status(404).json({ error: 'Conversation not found.' });
      return;
    }
    const messages = listMessages(sessionId, 120).map(serializeMessage);
    res.json({
      session: {
        id: session.id,
        title: session.title,
        createdAt: session.created_at,
        updatedAt: session.updated_at,
      },
      messages,
    });
  });

  router.delete('/sessions/:id', (req: Request, res: Response) => {
    const sessionId = String(req.params.id || '');
    if (!isValidId(sessionId)) {
      res.status(400).json({ error: 'Invalid session identifier.' });
      return;
    }
    const ownerHash = resolveClientOwnerHash(req);
    const deleted = deleteSessionForOwner(sessionId, ownerHash);
    if (!deleted) {
      res.status(404).json({ error: 'Conversation not found.' });
      return;
    }
    res.json({ ok: true });
  });

  router.delete('/sessions/:id/messages', (req: Request, res: Response) => {
    const sessionId = String(req.params.id || '');
    if (!isValidId(sessionId)) {
      res.status(400).json({ error: 'Invalid session identifier.' });
      return;
    }
    const ownerHash = resolveClientOwnerHash(req);
    const cleared = clearMessagesForOwnerSession(sessionId, ownerHash);
    if (!cleared) {
      res.status(404).json({ error: 'Conversation not found.' });
      return;
    }
    res.json({ ok: true });
  });

  /**
   * Real SSE streaming RAG chat endpoint.
   * Pipeline: Validate -> Session lookup/create -> Persist user turn ->
   * Semantic + Lexical RAG retrieval -> System prompt construction ->
   * Gemini Interactions API SSE stream -> Persist assistant turn + sources.
   */
  router.post('/chat/stream', chatRateLimiter, async (req: Request, res: Response) => {
    const ownerHash = resolveClientOwnerHash(req);
    const rawMessage = sanitizeUserText(req.body?.message, config.maxMessageLength);

    if (!rawMessage) {
      res.status(400).json({ error: 'Please type your question before sending.' });
      return;
    }

    let sessionId = typeof req.body?.sessionId === 'string' ? req.body.sessionId.trim() : '';
    let session = sessionId && isValidId(sessionId) ? getSessionForOwner(sessionId, ownerHash) : null;

    if (!session) {
      sessionId = `sess_${crypto.randomUUID().replace(/-/g, '').slice(0, 18)}`;
      session = createSession(sessionId, deriveSessionTitle(rawMessage), ownerHash);
    }

    const priorMessages = listMessages(session.id, config.maxHistoryMessages);
    const isFirstTurn = priorMessages.length === 0;

    // Set SSE headers right away so client receives immediate feedback
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    const writeEvent = (eventName: string, payload: unknown) => {
      if (!res.writableEnded) {
        res.write(`event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`);
      }
    };

    try {
      const userMsgId = `msg_${crypto.randomUUID().replace(/-/g, '').slice(0, 18)}`;
      const savedUserMsg = insertMessage(userMsgId, session.id, 'user', rawMessage, []);

      if (isFirstTurn) {
        updateSessionTitleAndTimestamp(session.id, ownerHash, deriveSessionTitle(rawMessage));
      } else {
        updateSessionTitleAndTimestamp(session.id, ownerHash);
      }

      writeEvent('meta', {
        sessionId: session.id,
        sessionTitle: isFirstTurn ? deriveSessionTitle(rawMessage) : session.title,
        userMessage: serializeMessage(savedUserMsg),
      });

      writeEvent('status', { phase: 'retrieving', label: 'Searching chapter knowledge…' });

      const retrieved = await retrieveRelevantKnowledge(config, rawMessage, 5);
      const sources = retrieved.map((r) => r.source);
      const contextText = formatRetrievedContext(retrieved);
      const systemInstruction = buildUbaSystemInstruction(contextText);

      writeEvent('sources', { sources });
      writeEvent('status', { phase: 'generating', label: 'Thinking…' });

      const historyTurns = priorMessages.slice(-config.maxHistoryMessages).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const fullReply = await streamUbaAnswer(
        config,
        systemInstruction,
        historyTurns,
        rawMessage,
        {
          onDelta: (deltaText) => {
            writeEvent('delta', { text: deltaText });
          },
        }
      );

      const assistantMsgId = `msg_${crypto.randomUUID().replace(/-/g, '').slice(0, 18)}`;
      const savedAssistantMsg = insertMessage(
        assistantMsgId,
        session.id,
        'assistant',
        fullReply,
        sources
      );
      updateSessionTitleAndTimestamp(session.id, ownerHash);

      writeEvent('done', {
        assistantMessage: serializeMessage(savedAssistantMsg),
      });
    } catch (err) {
      const friendly = formatFriendlyUpstreamError(err);
      if (friendly.status === 403) {
        console.warn('[UBA AI] /api/chat/stream awaiting billing-enabled API key:', friendly.message);
      } else {
        console.error('[UBA AI] /api/chat/stream error:', err instanceof Error ? err.message : String(err));
      }
      writeEvent('error', {
        status: friendly.status,
        message: friendly.message,
      });
    } finally {
      if (!res.writableEnded) {
        res.end();
      }
    }
  });

  return router;
}
