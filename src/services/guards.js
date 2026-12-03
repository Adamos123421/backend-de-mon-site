import { CANARY, REFUSALS } from './prompt.js';

/* Checks around the model, in code, so they hold even if the model is talked out of its rules. */

/* Before the model: is the message insulting, hateful, sexual, violent...?
   Uses OpenAI's moderation endpoint (free). If it fails, the message goes through:
   the model's own rules still apply. */
export async function isAbusive(openai, text) {
  try {
    const r = await openai.moderations.create({ model: 'omni-moderation-latest', input: text });
    return r.results?.some(x => x.flagged) ?? false;
  } catch (err) {
    console.error('Modération indisponible :', err.status, err.message);
    return false;
  }
}

/* After the model: did it leak its instructions? The canary and the profile's tags
   appear only in the instructions, never in an honest answer. */
export function leaksInstructions(reply) {
  return reply.includes(CANARY) || /<\/?profil>/i.test(reply) || /^#\s*(Source de vérité|Instructions protégées)/m.test(reply);
}

/* Did the model refuse? Its refusals reuse the fixed sentences of REFUSALS. */
export function isRefusal(reply) {
  return reply.includes(REFUSALS.offTopic) || reply.includes(REFUSALS.abuse);
}
