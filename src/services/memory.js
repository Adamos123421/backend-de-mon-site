import { randomUUID } from 'node:crypto';

/* Conversation memory, kept in RAM.
   Each conversation keeps its last `maxMessages` messages and is forgotten after `ttlMs`
   without activity. The number of conversations is capped so memory use stays bounded.
   Everything is lost when the server restarts: swap this class for a Redis one to keep it. */
export class MemoryStore {
  constructor({ ttlMs = 30 * 60_000, maxMessages = 20, maxConversations = 5_000 } = {}) {
    this.ttlMs = ttlMs;
    this.maxMessages = maxMessages;
    this.maxConversations = maxConversations;
    this.conversations = new Map(); // id -> { messages, touched, turns, strikes }
    this.sweeper = setInterval(() => this.sweep(), 60_000);
    this.sweeper.unref();
  }

  create() {
    if (this.conversations.size >= this.maxConversations) {
      // Map keeps insertion order and touch() re-inserts: the first one is the least recent.
      this.conversations.delete(this.conversations.keys().next().value);
    }
    const id = randomUUID();
    this.conversations.set(id, { messages: [], touched: Date.now(), turns: 0, strikes: 0 });
    return id;
  }

  /* Messages of a live conversation, or null if it does not exist or has expired. */
  history(id) {
    const c = this.conversations.get(id);
    if (!c) return null;
    if (Date.now() - c.touched > this.ttlMs) { this.conversations.delete(id); return null; }
    return c.messages;
  }

  append(id, ...messages) {
    const c = this.conversations.get(id);
    if (!c) return;
    c.messages.push(...messages);
    if (c.messages.length > this.maxMessages) c.messages.splice(0, c.messages.length - this.maxMessages);
    this.touch(id, c);
  }

  touch(id, c) {
    c.touched = Date.now();
    this.conversations.delete(id);
    this.conversations.set(id, c);
  }

  /* Counters the guards rely on: answered turns and refused messages. */
  stats(id) {
    const c = this.conversations.get(id);
    return c ? { turns: c.turns, strikes: c.strikes } : null;
  }

  countTurn(id) { const c = this.conversations.get(id); if (c) c.turns++; }

  strike(id) {
    const c = this.conversations.get(id);
    if (!c) return 0;
    c.strikes++;
    this.touch(id, c);
    return c.strikes;
  }

  forget(id) { return this.conversations.delete(id); }

  sweep() {
    const now = Date.now();
    for (const [id, c] of this.conversations) if (now - c.touched > this.ttlMs) this.conversations.delete(id);
  }

  close() { clearInterval(this.sweeper); }
}
