import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { config } from '../config.js';
import { REFUSALS } from '../services/prompt.js';
import { isRefusal, leaksInstructions } from '../services/guards.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_MESSAGE = 1000;

function bad(message) { return Object.assign(new Error(message), { status: 400 }); }

/* POST /api/chat          { message, conversationId? } -> { conversationId, reply }
   DELETE /api/chat/:id    forgets the conversation

   Guards, in order:
   1. a conversation that collected `maxStrikes` refused messages is closed;
   2. a conversation is capped at `maxTurns` answered questions;
   3. abusive messages are stopped before the model (moderation);
   4. the visitor's and the site's daily token budgets must cover the call;
   5. an answer that leaks the instructions is replaced.
   Refused exchanges are not kept in memory, so they cannot be built upon. */
export function chatRouter({ assistant, memory, budget, perMinute = 10, maxTurns = 20, maxStrikes = 3 }) {
  const router = Router();

  // A model call costs money: a few messages per visitor per minute.
  router.use('/chat', rateLimit({ windowMs: 60_000, limit: perMinute, standardHeaders: 'draft-8', legacyHeaders: false,
    message: { error: 'Trop de messages, réessayez dans une minute.' } }));

  router.post('/chat', async (req, res, next) => {
    try {
      const { message, conversationId } = req.body ?? {};
      if (typeof message !== 'string' || !message.trim()) throw bad('Le message est vide.');
      if (message.length > MAX_MESSAGE) throw bad(`Le message dépasse ${MAX_MESSAGE} caractères.`);
      if (conversationId !== undefined && (typeof conversationId !== 'string' || !UUID.test(conversationId))) {
        throw bad('Identifiant de conversation invalide.');
      }

      // An unknown or expired conversation silently starts a new one.
      let id = conversationId;
      let history = id ? memory.history(id) : null;
      if (!history) { id = memory.create(); history = []; }
      const send = (reply, extra = {}) => res.json({ conversationId: id, reply, ...extra });

      const { turns, strikes } = memory.stats(id);
      if (strikes >= maxStrikes) return send(REFUSALS.abuse, { closed: true });
      if (turns >= maxTurns) return send(REFUSALS.tooLong, { closed: true });

      const text = message.trim();
      if (await assistant.moderate(text)) {
        memory.strike(id);
        return send(REFUSALS.abuse);
      }

      const booking = budget.reserve(req.ip, assistant.estimate(history, text));
      if (!booking.ok) {
        const msg = booking.scope === 'visitor'
          ? `Vous avez atteint la limite de questions pour aujourd'hui. Pour aller plus loin, écrivez directement à Adam : ${config.contactEmail}.`
          : `L'assistant a atteint sa limite du jour. Vous pouvez écrire directement à Adam : ${config.contactEmail}.`;
        return res.status(429).json({ error: msg, scope: booking.scope, resetAt: new Date(booking.resetAt).toISOString() });
      }

      let reply, usage;
      try {
        ({ text: reply, usage } = await assistant.reply(history, text));
      } catch (err) {
        booking.release(0);
        throw err;
      }
      booking.release(usage?.total_tokens ?? assistant.estimate(history, text));
      res.set('X-Tokens-Remaining', String(budget.remaining(req.ip)));

      if (leaksInstructions(reply)) {
        console.warn(`Fuite d'instructions bloquée (conversation ${id})`);
        memory.strike(id);
        return send(REFUSALS.offTopic);
      }
      if (isRefusal(reply)) {
        memory.strike(id);
        return send(reply);
      }

      memory.append(id, { role: 'user', content: text }, { role: 'assistant', content: reply });
      memory.countTurn(id);
      send(reply);
    } catch (err) { next(err); }
  });

  router.delete('/chat/:id', (req, res) => {
    memory.forget(req.params.id);
    res.status(204).end();
  });

  return router;
}
