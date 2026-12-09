# Backend Performance

## Shape of the server work

```text
Route handler
  → schema readiness (memoized)
  → rate limit (in-memory)
  → sanitize/validate
  → local DB search (Turso)
  → external Bible API (cached 5 min)
  → JSON response
  → after(): analytics writes
```

## Findings

| # | Finding | Impact | Status |
| - | ------- | ------ | ------ |
| 1 | Schema DDL on every request | ~2.3 s per warm request | Fixed (memoized) |
| 2 | Two analytics inserts per search, unawaited | Extra writes; possible loss in serverless | Fixed (one batch inside `after()`) |
| 3 | Duplicate local DB query per search | Extra round trip | Fixed (single fetch reused) |
| 4 | N+1 inserts in `POST /api/verses` | Up to 10 round trips | Fixed (one write batch) |
| 5 | Rate-limit map never evicted | Unbounded memory | Fixed (prune at 5000) |
| 6 | Raw error messages returned | Information leakage | Fixed (generic messages) |

## Ordering that was deliberately preserved

- Local ranked search keeps priority over the external API. Running the local query and the upstream request in parallel was rejected: it would waste an upstream call whenever the local corpus already satisfies the query, and would change which result wins.
- `searchByKeyword` still runs before `fetchVerse`; both hit the same upstream endpoint but the keyword path carries curated results.

## External dependencies

| Dependency | Timeout | Cache | Notes |
| ---------- | ------- | ----- | ----- |
| bible-api.com (`fetchVerse`, `searchByKeyword`) | none set | `revalidate: 300` | A hung upstream is bounded only by the platform request timeout |
| MyMemory translate | 4 s abort | none | Falls back to original text |
| OpenRouter (AI suggestions) | see route | none | Falls back to curated suggestions |
| bible-api.com (`/api/bible-download`) | 8 s per chapter | `no-store` | Sequential by design; pauses 50 ms between chapters |

## Opportunities not taken (documented, not implemented)

- Adding an explicit timeout + single retry to `fetchVerse` / `searchByKeyword`.
- Parallelizing the offline Bible download with bounded concurrency.
- Structured request logging with a request ID and `Server-Timing` header.
