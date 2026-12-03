/* Everything the server reads from its environment, in one place. */
export const config = {
  port: Number(process.env.PORT) || 8787,
  // Sites allowed to call the API from a browser, comma separated.
  origins: (process.env.ALLOWED_ORIGINS || 'http://localhost:8766')
    .split(',').map(s => s.trim()).filter(Boolean),
  isProd: process.env.NODE_ENV === 'production'
};
