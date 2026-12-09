# Caching Strategy

## Caches that exist

| What | Layer | Duration | Who can see it | Invalidation | Notes |
| ---- | ----- | -------- | -------------- | ------------ | ----- |
| Bible API verse responses (`fetchVerse`, `searchByKeyword`) | Next.js data cache | 300 s | All users (public scripture text) | Time-based | Keyed by URL incl. reference + translation. Safe: content is public and immutable |
| Static assets (`.js`, `.css`, `.woff2`) | CDN/browser | 1 year, immutable, production only | All users | Filename change on deploy | `next.config.ts`; disabled in development so HMR is visible |
| Schema-ready flag | Process memory | Process lifetime | Server only | Process restart, or reset on failure | Prevents re-running DDL |
| Turso client | Process memory | Process lifetime | Server only | Process restart | Single connection reuse |
| Rate-limit buckets | Process memory | Sliding 60 s window per key | Server only | Expiry + pruning at 5000 entries | Not a cache of user data |
| Offline Bible | Browser IndexedDB | Until user clears | Single browser | User action / `CLEAR_BIBLE_CACHE` | Downloaded on demand |
| Service worker responses | Browser Cache Storage | Versioned cache name | Single browser | `CACHE_VERSION` bump | See `public/sw.js` |
| Preferences | `localStorage` | Until cleared | Single browser | User change | Translation, theme, sync id |

## Caches deliberately NOT added

- **No HTTP/CDN caching for `/api/verses`.** Results combine shared scripture with this deployment's saved verses; a public cache could serve stale local results after a save, and the query space is unbounded. The expensive part (schema DDL) is removed instead.
- **No caching of `/api/analytics` or `/analytics`.** Live operational numbers; stale dashboards are worse than a fast one.
- **No global caching of user-specific data.** Nothing in this app is per-user today, and nothing private is cached globally.
- **No caching for `/api/sync`.** Session state must be read fresh for a live presentation.
- **No caching for `/api/translate`.** Input is user-supplied text; caching it globally across users was judged a privacy risk for a small latency gain.

## Invalidation summary

- Time-based: Bible API (5 min), static assets (1 year via content hashing).
- Process-scoped: schema flag and DB client (restart on deploy).
- Browser-scoped: IndexedDB, Cache Storage, localStorage — user-controlled.

## Verification

- Search for a previously saved reference returns from the local DB immediately (no upstream call).
- Analytics refresh always re-reads the database (`cache: 'no-store'` on the client fetch and a dynamic page).
