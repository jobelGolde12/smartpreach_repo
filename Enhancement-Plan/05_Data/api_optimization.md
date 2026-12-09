# API Optimization

## Route inventory

| Route | Method | Work | Response shape |
| ----- | ------ | ---- | -------------- |
| `/api/verses` | GET | rate limit → validate → local DB search → bible-api fallback → JSON; analytics in `after()` | `{ verses[], reference, translation, source }` |
| `/api/verses` | POST | rate limit → validate → batch save | `{ success }` |
| `/api/analytics` | GET | one batched aggregate | `{ topVerses[], topQueries[], byBook[] }` |
| `/api/analytics/event` | POST | validate → insert event | `{ success }` |
| `/api/sync` | GET/POST | read/create/update session | `{ session, state }` / `{ id }` |
| `/api/translate` | POST | validate → MyMemory → fallback | `{ translatedText }` |
| `/api/ai-suggestions` | POST | validate → OpenRouter or curated fallback | `{ suggestions[] }` |
| `/api/bible-download` | GET | chunked sequential upstream fetch | `{ verses[], count, books[], nextStart, total }` |

## Changes applied

1. **`GET /api/verses`**
   - Awaits memoized schema readiness instead of replaying DDL.
   - Searches the local corpus once; the result is reused by the fallback branch.
   - Analytics writes moved to `after()` and combined into one batch.
   - Unused import removed.
2. **`POST /api/verses`**
   - Validates and normalizes every verse first, then persists with one write batch.
   - `verse_displayed` analytics scheduled in `after()`.
3. **Error responses**
   - Both handlers return stable messages (`Failed to fetch verses`, `Failed to save verses`); internal errors stay in server logs.
4. **`/api/analytics`**
   - Backed by one batched query and normalized numeric rows.

## Response-shape discipline

- Verse payloads return only `book_name, book_id, chapter, verse, text, reference` — no timestamps or DB internals.
- Analytics returns only the fields the dashboard renders.
- Session state returns `state_json` parsed plus session metadata; `pin_hash` is included in the row but not surfaced to the UI render path and is never logged.

## Server-to-server calls avoided

- The `/analytics` page reads `getAnalytics()` directly instead of calling `/api/analytics` over HTTP.
- No route handler calls another route handler.

## Anti-patterns found and not introduced

- No new endpoint, no proxy layer, no duplicated validation module.
- Existing per-IP in-memory rate limiting retained (per-instance; documented limitation).

## Remaining API risks

- External upstream (`bible-api.com`) has no explicit timeout on search calls; a slow upstream holds the request until the platform timeout.
- `/api/sync` accepts any session id and has no auth; it is designed for a short-lived display link.
- `POST /api/verses` trusts the submitted verse text after sanitization and length limits — it is a write path for text the user just received from the app.
