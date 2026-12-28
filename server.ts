import 'dotenv/config';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import express from 'express';
import { loadServerConfig } from './server/config.ts';
import { initDatabase } from './server/db.ts';
import { syncKnowledgeBase } from './server/rag.ts';
import { createApiRouter } from './server/api.ts';
import { securityHeaders } from './server/middleware.ts';

async function bootstrap() {
  const config = loadServerConfig();
  initDatabase(config.dbPath);

  // Sync & embed official UBA chapter knowledge on startup (idempotent)
  try {
    const stats = await syncKnowledgeBase(config, false);
    console.log(
      `[UBA AI] Knowledge base ready: ${stats.totalChunks} chunks (${stats.embeddedChunks} embedded, ${stats.updatedChunks} updated).`
    );
  } catch (err) {
    console.warn(
      '[UBA AI] Initial knowledge sync completed with fallback:',
      err instanceof Error ? err.message : String(err)
    );
  }

  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(securityHeaders);
  app.use(express.json({ limit: '64kb' }));

  app.use('/api', createApiRouter(config));

  const httpServer = http.createServer(app);

  if (!config.isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  httpServer.listen(config.port, '0.0.0.0', () => {
    console.log(`[UBA CLUB] Server running at http://localhost:${config.port} (${config.nodeEnv})`);
  });
}

bootstrap().catch((err) => {
  console.error('[UBA CLUB] Fatal startup error:', err);
  process.exit(1);
});
