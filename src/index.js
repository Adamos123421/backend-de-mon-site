import OpenAI from 'openai';
import { createApp } from './app.js';
import { config } from './config.js';
import { createAssistant } from './services/assistant.js';
import { MemoryStore } from './services/memory.js';

if (!config.openaiKey) {
  console.error('OPENAI_API_KEY manque : ajoutez-la dans .env (voir .env.example).');
  process.exit(1);
}

const assistant = createAssistant({
  openai: new OpenAI({ apiKey: config.openaiKey }), model: config.model, moderation: config.moderation
});
const memory = new MemoryStore({ ttlMs: config.memoryTtlMinutes * 60_000, maxMessages: config.memoryMaxMessages });

const server = createApp({ assistant, memory }).listen(config.port, () => {
  console.log(`API prête sur http://localhost:${config.port} · modèle ${config.model}`);
});

// Stop cleanly when the host restarts the container.
for (const sig of ['SIGTERM', 'SIGINT']) {
  process.on(sig, () => { memory.close(); server.close(() => process.exit(0)); });
}
