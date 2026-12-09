/**
 * Lightweight security helpers — no external deps.
 * Used by API routes to sanitize user input and rate-limit.
 */

// Strip control chars, trim, limit length
export function sanitizeQuery(input: string, maxLen = 120): string {
  if (typeof input !== "string") return "";
  // Remove control chars and trim; collapse whitespace
  const cleaned = input.replace(/[\x00-\x1F\x7F]/g, "").replace(/\s+/g, " ").trim();
  return cleaned.slice(0, maxLen);
}

export function isValidVerseQuery(q: string): boolean {
  if (!q || q.length < 2 || q.length > 120) return false;
  // Allow letters, numbers, spaces, : - . , '  (covers "John 3:16", "1 Corinthians", "love")
  return /^[A-Za-z0-9\s:\-.,'’]+$/.test(q);
}

// Very small in-memory token bucket per IP (suitable for single-instance; resets on restart)
// Not for distributed deployments — upgrade to Redis if needed.
const buckets = new Map<string, { tokens: number; resetAt: number }>();

// Keep the in-memory bucket map bounded: long-lived processes otherwise grow
// an entry per IP / rate-limit key forever.
const MAX_BUCKETS = 5000;

function pruneExpiredBuckets(now: number) {
  for (const [key, entry] of buckets) {
    if (now > entry.resetAt) buckets.delete(key);
  }
}

export function rateLimit(key: string, max = 30, windowMs = 60_000): { ok: boolean; remaining: number } {
  const now = Date.now();
  const entry = buckets.get(key);
  if (!entry || now > entry.resetAt) {
    if (buckets.size >= MAX_BUCKETS) pruneExpiredBuckets(now);
    buckets.set(key, { tokens: max - 1, resetAt: now + windowMs });
    return { ok: true, remaining: max - 1 };
  }
  if (entry.tokens <= 0) return { ok: false, remaining: 0 };
  entry.tokens -= 1;
  return { ok: true, remaining: entry.tokens };
}

export function clientIpFromHeaders(headers: Headers): string {
  // Next.js may provide x-forwarded-for or x-real-ip behind proxies
  const xff = headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return headers.get("x-real-ip") || "unknown";
}
