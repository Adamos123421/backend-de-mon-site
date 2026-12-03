import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { config } from './config.js';
import { health } from './routes/health.js';
import { chatRouter } from './routes/chat.js';

/* Builds the Express app without starting it. The assistant and the memory are passed in,
   so tests can run the whole app with a fake model. */
export function createApp({ assistant, memory, budget, chatPerMinute = config.chatPerMinute, apiPerMinute = 30,
  maxTurns = config.maxTurns, maxStrikes = config.maxStrikes }) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1); // behind the host's proxy, req.ip is the visitor's address

  app.use(cors({ origin: config.origins, exposedHeaders: ['X-Tokens-Remaining'] }));
  app.use(express.json({ limit: '50kb' }));

  // Every /api route: a cap per visitor per minute.
  app.use('/api', rateLimit({ windowMs: 60_000, limit: apiPerMinute, standardHeaders: 'draft-8', legacyHeaders: false,
    message: { error: 'Trop de requêtes, réessayez dans une minute.' } }));

  app.use('/api', health);
  app.use('/api', chatRouter({ assistant, memory, budget, perMinute: chatPerMinute, maxTurns, maxStrikes }));

  app.use((req, res) => res.status(404).json({ error: 'Route inconnue' }));

  // Errors: the detail goes to the logs, the visitor gets a plain message.
  app.use((err, req, res, next) => {
    let status = err.status || err.statusCode || 500;
    if (err.type === 'entity.parse.failed') status = 400;
    if (status >= 500) console.error(err);
    const msg = status === 503 ? "L'assistant est saturé, réessayez dans un instant."
      : status >= 500 ? "L'assistant ne répond pas pour le moment."
      : err.type === 'entity.parse.failed' ? 'JSON invalide.'
      : err.message;
    res.status(status).json({ error: msg });
  });

  return app;
}
