import path from 'node:path';

export interface ServerConfig {
  port: number;
  nodeEnv: string;
  isProduction: boolean;
  geminiApiKey: string;
  aiModel: string;
  embeddingModel: string;
  dbPath: string;
  maxMessageLength: number;
  maxHistoryMessages: number;
  rateLimitWindowMs: number;
  rateLimitMaxRequests: number;
  requestTimeoutMs: number;
}

function resolveModelName(
  rawValue: string | undefined,
  fallback: string,
  allowedPrefix: RegExp,
  envName: string
): string {
  const trimmed = (rawValue || '').trim();
  if (!trimmed) return fallback;
  if (allowedPrefix.test(trimmed)) return trimmed;
  console.warn(
    `[UBA AI] Ignoring unrecognized ${envName} value "${trimmed}"; using "${fallback}".`
  );
  return fallback;
}

export function loadServerConfig(): ServerConfig {
  const nodeEnv = process.env.NODE_ENV || 'development';
  const portRaw = Number(process.env.PORT || '3000');
  const port = Number.isFinite(portRaw) && portRaw > 0 ? portRaw : 3000;

  return {
    port,
    nodeEnv,
    isProduction: nodeEnv === 'production',
    geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
    aiModel: resolveModelName(process.env.UBA_AI_MODEL, 'gemini-helium', /^gemini-/i, 'UBA_AI_MODEL'),
    embeddingModel: resolveModelName(
      process.env.UBA_EMBEDDING_MODEL,
      'gemini-embedding-2',
      /^(gemini-embedding|text-embedding)/i,
      'UBA_EMBEDDING_MODEL'
    ),
    dbPath: path.resolve(process.cwd(), process.env.UBA_DB_PATH || 'data/uba-ai.sqlite'),
    maxMessageLength: 1500,
    maxHistoryMessages: 16,
    rateLimitWindowMs: 60_000,
    rateLimitMaxRequests: 25,
    requestTimeoutMs: 35_000,
  };
}
