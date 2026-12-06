/* Everything the server reads from its environment, in one place. */
export const config = {
  port: Number(process.env.PORT) || 8787,
  // Sites allowed to call the API from a browser, comma separated.
  origins: (process.env.ALLOWED_ORIGINS || 'http://localhost:8766')
    .split(',').map(s => s.trim()).filter(Boolean),
  isProd: process.env.NODE_ENV === 'production',

  openaiKey: process.env.OPENAI_API_KEY || '',
  model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
  chatPerMinute: Number(process.env.CHAT_PER_MINUTE) || 10,
  contactEmail: process.env.CONTACT_EMAIL || 'contact@adamsirri.com',

  // Guards
  maxTurns: Number(process.env.MAX_TURNS) || 150,
  maxStrikes: Number(process.env.MAX_STRIKES) || 3,
  moderation: process.env.MODERATION !== 'off',

  // Token budgets, over a rolling 24 h
  visitorTokensPerDay: Number(process.env.VISITOR_TOKENS_PER_DAY) || 600_000,
  siteTokensPerDay: Number(process.env.SITE_TOKENS_PER_DAY) || 9_000_000,

  // Conversation memory
  memoryTtlMinutes: Number(process.env.MEMORY_TTL_MINUTES) || 60,
  memoryMaxMessages: Number(process.env.MEMORY_MAX_MESSAGES) || 40
};
