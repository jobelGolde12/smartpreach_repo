# Potential Bugs

**Status:** Active  
**Last Reviewed:** 2026-08-29  

---

# Potential: Database Not Initialized on First Request

## Status
Needs Verification

## Severity
High if true

## Location
`src/lib/turso.ts` — `initializeDatabase()` exists but call sites in request path need confirmation.

## Problem
If `CREATE TABLE IF NOT EXISTS` never runs, inserts/selects fail at runtime.

## How It Can Occur
Fresh Turso DB or new local `file:local.db` without a startup call.

## Impact
Silent empty results or errors on save/search local.

## Recommended Fix
Call `initializeDatabase()` once on module load or in a guarded layout/route bootstrap; log success/failure.

## Related Areas
All server actions, verses API local fallback

---

# Potential: Race on Rapid Verse Selection + Translate

## Status
Potential

## Severity
Low–Medium

## Location
`VerseDisplay.tsx` language change + async translate

## Problem
Switching language quickly may apply stale translation to a newer verse if not aborted/cancelled.

## Recommended Fix
AbortController per request; ignore outdated responses with a generation counter.

---

# Potential: Rate Limit Map Memory Growth

## Status
Potential

## Severity
Low (single instance)

## Location
`src/lib/security.ts` — `buckets` Map never pruned except by window expiry on access

## Problem
Many unique IPs without revisiting leave entries until process restart.

## Recommended Fix
Periodic cleanup or TTL structure; for multi-instance use Redis.

---

# Potential: Verse POST Saves Incomplete Rows

## Status
Potential

## Severity
Low

## Location
`app/api/verses/route.ts` POST — skips verses missing `book_name` or `text` with `continue`

## Problem
Partial batch success without client notification of skipped items.

## Recommended Fix
Return counts of saved vs skipped; validate more strictly.

---

# Potential: Ollama JSON Parse Brittleness

## Status
Potential

## Severity
Low

## Location
`app/api/ai-suggestions/route.ts` — regex `\{[\s\S]*\}` then JSON.parse

## Problem
Model may return markdown fences or extra text; parse fails → fallback (OK) but quality varies.

## Recommended Fix
Stricter prompt; optional JSON mode if Ollama supports; already soft-fails.

---

# Potential: FTS Index on Non-FTS Column

## Status
Needs Verification

## Severity
Low

## Location
`turso.ts` — `CREATE INDEX IF NOT EXISTS idx_verses_text_fts ON verses(text)`

## Problem
Name suggests FTS but definition is a normal B-tree index on `text`; LIKE `%term%` cannot use it efficiently.

## Recommended Fix
Use proper FTS5 virtual table if full-text search is desired, or rename index.

---

## Related

- [Known Issues](known-issues.md)
- [Reliability Issues](reliability-issues.md)
