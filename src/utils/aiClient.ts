export interface AiSource {
  docId: string;
  title: string;
  section: string;
  score: number;
}

export interface AiChatMessage {
  id: string;
  sessionId: string;
  role: 'user' | 'assistant';
  content: string;
  sources: AiSource[];
  createdAt: string;
}

export interface AiSessionSummary {
  id: string;
  title: string;
  messageCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface KnowledgeChunkSummary {
  id: string;
  docId: string;
  title: string;
  section: string;
  hasEmbedding: boolean;
  preview: string;
  updatedAt: string;
}

export interface KnowledgeOverview {
  totalChunks: number;
  embeddedChunks: number;
  lastSyncedAt: string | null;
  chunks: KnowledgeChunkSummary[];
}

const CLIENT_TOKEN_STORAGE_KEY = 'uba-ai-client-token-v1';

export function getOrCreateClientToken(): string {
  try {
    const existing = window.localStorage.getItem(CLIENT_TOKEN_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{16,128}$/.test(existing)) {
      return existing;
    }
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? `uba_${crypto.randomUUID().replace(/-/g, '')}`
        : `uba_${Date.now()}_${Math.random().toString(36).slice(2, 14)}`;
    window.localStorage.setItem(CLIENT_TOKEN_STORAGE_KEY, generated);
    return generated;
  } catch {
    return 'uba_ephemeral_session_token';
  }
}

function authHeaders(extra?: Record<string, string>): Record<string, string> {
  return {
    'X-Uba-Client-Token': getOrCreateClientToken(),
    ...extra,
  };
}

export async function fetchHealth(): Promise<{
  status: string;
  aiConfigured: boolean;
  knowledgeChunks: number;
  embeddedChunks: number;
}> {
  const res = await fetch('/api/health', { headers: authHeaders() });
  if (!res.ok) throw new Error('Unable to reach the UBA AI backend.');
  return res.json();
}

export async function fetchSessions(): Promise<AiSessionSummary[]> {
  const res = await fetch('/api/sessions', { headers: authHeaders() });
  if (!res.ok) throw new Error('Could not load saved chats.');
  const data = await res.json();
  return data.sessions ?? [];
}

export async function createNewSession(title?: string): Promise<AiSessionSummary> {
  const res = await fetch('/api/sessions', {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ title }),
  });
  if (!res.ok) throw new Error('Could not start a new chat session.');
  const data = await res.json();
  return data.session;
}

export async function fetchSessionMessages(sessionId: string): Promise<AiChatMessage[]> {
  const res = await fetch(`/api/sessions/${encodeURIComponent(sessionId)}/messages`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error('Could not load conversation messages.');
  const data = await res.json();
  return data.messages ?? [];
}

export async function deleteSession(sessionId: string): Promise<void> {
  const res = await fetch(`/api/sessions/${encodeURIComponent(sessionId)}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error('Could not delete this conversation.');
}

export async function clearSessionMessages(sessionId: string): Promise<void> {
  const res = await fetch(`/api/sessions/${encodeURIComponent(sessionId)}/messages`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error('Could not clear this conversation.');
}

export async function fetchKnowledgeOverview(): Promise<KnowledgeOverview> {
  const res = await fetch('/api/knowledge', { headers: authHeaders() });
  if (!res.ok) throw new Error('Could not load chapter knowledge index.');
  return res.json();
}

export async function reindexKnowledge(): Promise<{
  totalChunks: number;
  embeddedChunks: number;
  updatedChunks: number;
}> {
  const res = await fetch('/api/knowledge/reindex', {
    method: 'POST',
    headers: authHeaders(),
  });
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.error || 'Could not re-index chapter knowledge.');
  }
  return res.json();
}

export interface StreamHandlers {
  onMeta: (payload: { sessionId: string; sessionTitle: string; userMessage: AiChatMessage }) => void;
  onStatus: (payload: { phase: string; label: string }) => void;
  onSources: (sources: AiSource[]) => void;
  onDelta: (text: string) => void;
  onDone: (assistantMessage: AiChatMessage) => void;
  onError: (message: string) => void;
}

export async function streamChatMessage(
  sessionId: string | null,
  message: string,
  handlers: StreamHandlers,
  signal?: AbortSignal
): Promise<void> {
  const res = await fetch('/api/chat/stream', {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ sessionId: sessionId || undefined, message }),
    signal,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    handlers.onError(body.error || 'Could not connect to UBA AI. Please retry.');
    return;
  }

  const reader = res.body?.getReader();
  if (!reader) {
    handlers.onError('Streaming is unavailable in this browser.');
    return;
  }

  const decoder = new TextDecoder();
  let buffer = '';

  const dispatchEvent = (block: string) => {
    const lines = block.split('\n');
    let eventName = 'message';
    let dataLine = '';
    for (const line of lines) {
      if (line.startsWith('event:')) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith('data:')) {
        dataLine += line.slice(5).trim();
      }
    }
    if (!dataLine) return;

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(dataLine);
    } catch {
      return;
    }

    if (eventName === 'meta') {
      handlers.onMeta(
        parsed as { sessionId: string; sessionTitle: string; userMessage: AiChatMessage }
      );
    } else if (eventName === 'status') {
      handlers.onStatus(parsed as { phase: string; label: string });
    } else if (eventName === 'sources') {
      handlers.onSources((parsed.sources as AiSource[]) ?? []);
    } else if (eventName === 'delta') {
      if (typeof parsed.text === 'string') handlers.onDelta(parsed.text);
    } else if (eventName === 'done') {
      handlers.onDone(parsed.assistantMessage as AiChatMessage);
    } else if (eventName === 'error') {
      handlers.onError(
        typeof parsed.message === 'string'
          ? parsed.message
          : 'Sorry buddy, something went wrong while answering.'
      );
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let separatorIndex = buffer.indexOf('\n\n');
    while (separatorIndex !== -1) {
      const eventBlock = buffer.slice(0, separatorIndex).trim();
      buffer = buffer.slice(separatorIndex + 2);
      if (eventBlock) dispatchEvent(eventBlock);
      separatorIndex = buffer.indexOf('\n\n');
    }
  }

  if (buffer.trim()) {
    dispatchEvent(buffer.trim());
  }
}
