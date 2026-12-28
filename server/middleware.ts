import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import type { ServerConfig } from './config.ts';

export function securityHeaders(_req: Request, res: Response, next: NextFunction): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
  res.setHeader('X-XSS-Protection', '0');
  next();
}

/**
 * Extracts and hashes the per-browser client token so every browser visitor
 * accesses only their own persisted chat sessions in SQLite.
 */
export function resolveClientOwnerHash(req: Request): string {
  const rawHeader = req.header('x-uba-client-token') || '';
  const clean = rawHeader.trim();
  const validToken = /^[a-zA-Z0-9_-]{16,128}$/.test(clean) ? clean : 'anonymous-local';
  return crypto.createHash('sha256').update(validToken).digest('hex');
}

export function isValidId(value: string): boolean {
  return /^[a-zA-Z0-9_-]{6,80}$/.test(value);
}

export function sanitizeUserText(input: unknown, maxLength: number): string {
  if (typeof input !== 'string') return '';
  // Strip null bytes and trim outer whitespace
  const cleaned = input.replace(/\0/g, '').trim();
  return cleaned.slice(0, maxLength);
}

interface Bucket {
  timestamps: number[];
}

export function createRateLimiter(config: ServerConfig) {
  const buckets = new Map<string, Bucket>();

  // Periodic cleanup to keep memory bounded
  const cleanupTimer = setInterval(() => {
    const cutoff = Date.now() - config.rateLimitWindowMs;
    for (const [key, bucket] of buckets.entries()) {
      bucket.timestamps = bucket.timestamps.filter((t) => t > cutoff);
      if (bucket.timestamps.length === 0) {
        buckets.delete(key);
      }
    }
  }, config.rateLimitWindowMs);
  cleanupTimer.unref();

  return (req: Request, res: Response, next: NextFunction): void => {
    const ip = (req.ip || req.socket.remoteAddress || 'unknown').toString();
    const now = Date.now();
    const cutoff = now - config.rateLimitWindowMs;

    const bucket = buckets.get(ip) ?? { timestamps: [] };
    bucket.timestamps = bucket.timestamps.filter((t) => t > cutoff);

    if (bucket.timestamps.length >= config.rateLimitMaxRequests) {
      const oldest = bucket.timestamps[0];
      const retryAfterSec = Math.max(1, Math.ceil((oldest + config.rateLimitWindowMs - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      res.status(429).json({
        error: `Too many messages sent quickly. Please wait ${retryAfterSec} seconds and try again.`,
      });
      return;
    }

    bucket.timestamps.push(now);
    buckets.set(ip, bucket);
    next();
  };
}

export function deriveSessionTitle(firstUserMessage: string): string {
  const compact = firstUserMessage.replace(/\s+/g, ' ').trim();
  if (!compact) return 'New chat with UBA AI';
  return compact.length > 46 ? `${compact.slice(0, 44).trim()}…` : compact;
}

export function formatFriendlyUpstreamError(err: unknown): { status: number; message: string } {
  const statusCode =
    typeof err === 'object' && err !== null && 'statusCode' in err
      ? Number((err as { statusCode?: number }).statusCode)
      : typeof err === 'object' && err !== null && 'status' in err
        ? Number((err as { status?: number }).status)
        : 500;

  const rawMsg = err instanceof Error ? err.message : String(err);

  if (statusCode === 503 || rawMsg.includes('GEMINI_API_KEY is not configured')) {
    return {
      status: 503,
      message:
        'UBA AI needs a configured server API key before replying. Please configure GEMINI_API_KEY in the server environment or Settings > Secrets.',
    };
  }
  if (rawMsg.includes('AbortError') || rawMsg.toLowerCase().includes('aborted')) {
    return {
      status: 504,
      message: 'The AI took too long to reply. Please try asking again.',
    };
  }
  if (statusCode === 429 || rawMsg.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'UBA AI hit a temporary rate or quota limit. Please wait a moment and try again.',
    };
  }
  if (rawMsg.toLowerCase().includes('free tier is not available') || rawMsg.toLowerCase().includes('billing')) {
    return {
      status: 403,
      message:
        'Gemini API free tier is unavailable for this project right now. Please select a billing-enabled API key in Settings > Secrets to enable live UBA AI replies.',
    };
  }
  if (statusCode === 403 || rawMsg.includes('PERMISSION_DENIED') || rawMsg.includes('API_KEY_INVALID')) {
    return {
      status: 502,
      message: 'The configured Gemini API key could not authenticate. Please verify it in Settings > Secrets.',
    };
  }
  return {
    status: 500,
    message: 'Sorry buddy, I ran into a server error while thinking. Please retry your question.',
  };
}
