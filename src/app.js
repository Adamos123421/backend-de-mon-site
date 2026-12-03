import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { config } from './config.js';
import { health } from './routes/health.js';

/* Builds the Express app without starting it, so tests can use it directly. */
export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1); // behind the host's proxy, req.ip is the visitor's address

  app.use(cors({ origin: config.origins }));
  app.use(express.json({ limit: '50kb' }));

  // Every /api route: 30 requests per visitor per minute.
  app.use('/api', rateLimit({ windowMs: 60_000, limit: 30, standardHeaders: 'draft-8', legacyHeaders: false,
    message: { error: 'Trop de requêtes, réessayez dans une minute.' } }));

  app.use('/api', health);

  app.use((req, res) => res.status(404).json({ error: 'Route inconnue' }));

  // Errors: the detail goes to the logs, the visitor gets a plain message.
  app.use((err, req, res, next) => {
    const status = err.status || err.statusCode || 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ error: status >= 500 ? 'Erreur du serveur' : err.message });
  });

  return app;
}
