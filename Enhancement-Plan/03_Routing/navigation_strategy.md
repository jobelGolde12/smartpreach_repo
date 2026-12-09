# Navigation Strategy

## Route map

```text
/                     Client page — live search + verse display (static shell)
/analytics            Server page (dynamic) — dashboard data read on the server
/presentations        Server wrapper — client upload/library
/presentations/[id]   Server wrapper — client viewer
/display/[id]         Client page — presentation sync display (1.5 s polling)
/settings             Server wrapper — client settings panel
/api/verses           GET search, POST persist displayed verse
/api/analytics        GET aggregates (used by dashboard refresh/range change)
/api/analytics/event  POST client analytics events
/api/sync             GET session state, POST create/update
/api/translate        POST translation proxy
/api/ai-suggestions   POST verse suggestions (optional OpenRouter)
/api/bible-download   GET chunked offline Bible download
```

## Rendering strategy

| Route | Strategy | Reason |
| ----- | -------- | ------ |
| `/` | Static shell + client interactivity | Search happens client-side against `/api/verses`; no per-user server data |
| `/settings` | Static shell + client panel | Preferences live in localStorage |
| `/presentations` | Static shell + client library | Decks live in IndexedDB |
| `/analytics` | Dynamic server render | Live operational data; must not be baked at build time |
| `/display/[id]` | Dynamic client | Depends on a session id and polls every 1.5 s |
| `/api/*` | Dynamic route handlers | Request-dependent |

## Navigation rules preserved

- All internal links use `next/link` (no full page reloads).
- Protected routes: none exist — there is no auth layer.
- Redirects: none added or removed.
- Query state: `/?view=bible-navigator|notes|playlists` still opens the matching sidebar panel.
- Middleware/proxy: none configured; nothing runs per request beyond route handlers.

## Changes in this pass

- None to the route table. `/analytics` changed from a static client shell to a dynamic server-rendered page (same URL, same UI, data arrives with the document).
- The dashboard's range selector and refresh button still refetch `/api/analytics`, so URL state was not introduced for the date range: it is a short-lived view toggle, not a shareable filter, and adding URL state would change existing behavior.

## Verified

- Direct access to every route returns 200 (see `regression_testing.md`).
- No new client-side navigation code, redirects, or middleware.
