import OpenAI from 'openai';
import { createApp } from './app.js';
import { config } from './config.js';
import { createAssistant } from './services/assistant.js';
import { MemoryStore } from './services/memory.js';
import { TokenBudget } from './services/budget.js';

if (!config.openaiKey) {
  console.error('OPENAI_API_KEY manque : ajoutez-la dans .env (voir .env.example).');
  process.exit(1);
}

const assistant = createAssistant({
  openai: new OpenAI({ apiKey: config.openaiKey }), model: config.model, moderation: config.moderation
});
const memory = new MemoryStore({ ttlMs: config.memoryTtlMinutes * 60_000, maxMessages: config.memoryMaxMessages });

const budget = new TokenBudget({ perVisitor: config.visitorTokensPerDay, global: config.siteTokensPerDay });

const server = createApp({ assistant, memory, budget }).listen(config.port, () => {
  console.log(`API prête sur http://localhost:${config.port} · modèle ${config.model} · ${config.visitorTokensPerDay} tokens par visiteur et ${config.siteTokensPerDay} pour le site, par jour`);
});

// Stop cleanly when the host restarts the container.
for (const sig of ['SIGTERM', 'SIGINT']) {
  process.on(sig, () => { memory.close(); budget.close(); server.close(() => process.exit(0)); });
}
