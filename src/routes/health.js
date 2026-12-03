import { Router } from 'express';

export const health = Router();

const started = Date.now();

/* For the host and for the site: is the API up, and since when. */
health.get('/health', (req, res) => {
  res.json({ ok: true, uptime: Math.round((Date.now() - started) / 1000) });
});
