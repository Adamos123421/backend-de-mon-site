import { createHash } from 'node:crypto';

const DAY = 24 * 60 * 60_000;

/* Rough token count of a text, on the safe side (about 3.5 characters per token in French). */
export const estimateTokens = text => Math.ceil(text.length / 3.5);

/* Token budget per visitor and for the whole site, over a rolling day.

   Before a model call, its cost is estimated and reserved; once the answer arrives, the
   reservation is replaced by the real count from OpenAI. A call that would go over the
   limit is refused before it is made, so the limits are never exceeded, even by
   several messages sent at once.

   Visitors are known by a hash of their IP address: the address itself is never kept. */
export class TokenBudget {
  constructor({ perVisitor = 40_000, global = 1_000_000, windowMs = DAY, now = () => Date.now() } = {}) {
    this.perVisitor = perVisitor;
    this.global = global;
    this.windowMs = windowMs;
    this.now = now;
    this.visitors = new Map(); // hashed ip -> { used, resetAt }
    this.site = { used: 0, resetAt: 0 };
    this.sweeper = setInterval(() => this.sweep(), 10 * 60_000);
    this.sweeper.unref();
  }

  key(ip) { return createHash('sha256').update(String(ip)).digest('hex').slice(0, 16); }

  bucket(b) {
    const t = this.now();
    if (t >= b.resetAt) { b.used = 0; b.resetAt = t + this.windowMs; }
    return b;
  }

  visitor(ip) {
    const k = this.key(ip);
    let b = this.visitors.get(k);
    if (!b) { b = { used: 0, resetAt: 0 }; this.visitors.set(k, b); }
    return this.bucket(b);
  }

  /* Reserves `estimate` tokens. Returns { ok: true, release } or { ok: false, scope, resetAt }.
     Call release(realTokens) once the answer is known (or release(0) if the call failed). */
  reserve(ip, estimate) {
    const v = this.visitor(ip), s = this.bucket(this.site);
    if (s.used + estimate > this.global) return { ok: false, scope: 'site', resetAt: s.resetAt };
    if (v.used + estimate > this.perVisitor) return { ok: false, scope: 'visitor', resetAt: v.resetAt };
    v.used += estimate; s.used += estimate;
    let done = false;
    const release = real => {
      if (done) return;
      done = true;
      const delta = real - estimate;
      v.used = Math.max(0, v.used + delta);
      s.used = Math.max(0, s.used + delta);
    };
    return { ok: true, release };
  }

  remaining(ip) {
    return Math.max(0, Math.min(this.perVisitor - this.visitor(ip).used, this.global - this.bucket(this.site).used));
  }

  /* Drops visitors whose day is over, so the map does not grow forever. */
  sweep() {
    const t = this.now();
    for (const [k, b] of this.visitors) if (t >= b.resetAt) this.visitors.delete(k);
  }

  close() { clearInterval(this.sweeper); }
}
