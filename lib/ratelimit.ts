const hits = new Map<string, { n: number; reset: number }>();

/** Fixed-window limiter. In-memory, so per server instance; swap for Redis/Upstash when scaling out. */
export function limited(key: string, max = 8, windowMs = 60_000): boolean {
  const now = Date.now();
  const h = hits.get(key);
  if (!h || h.reset < now) { hits.set(key, { n: 1, reset: now + windowMs }); return false; }
  h.n += 1;
  if (hits.size > 5000) for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
  return h.n > max;
}
