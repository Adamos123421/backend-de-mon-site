import { INSTRUCTIONS } from './prompt.js';
import { isAbusive } from './guards.js';
import { estimateTokens } from './budget.js';

/* Answers one visitor message, given the conversation so far.
   `openai` is passed in so tests can use a fake client. */
export function createAssistant({ openai, model, maxOutputTokens = 400, moderation = true }) {
  return {
    moderate: text => (moderation ? isAbusive(openai, text) : Promise.resolve(false)),

    /* Upper estimate of what a call will cost: everything sent, plus the longest possible answer. */
    estimate(history, message) {
      const sent = INSTRUCTIONS + history.map(m => m.content).join('') + message;
      return estimateTokens(sent) + maxOutputTokens;
    },

    async reply(history, message) {
      let response;
      try {
        response = await openai.responses.create({
          model,
          instructions: INSTRUCTIONS,
          input: [...history, { role: 'user', content: message }],
          max_output_tokens: maxOutputTokens,
          temperature: 0.3, // steady answers: the same question gets the same facts
          store: false
        });
      } catch (err) {
        // OpenAI's own errors (bad key, quota...) stay in the logs, never reach the visitor.
        console.error('OpenAI :', err.status, err.message);
        throw Object.assign(new Error('Modèle indisponible'), { status: err.status === 429 ? 503 : 502 });
      }
      const text = response.output_text?.trim();
      if (!text) throw Object.assign(new Error('Réponse vide du modèle'), { status: 502 });
      return { text, usage: response.usage };
    }
  };
}
