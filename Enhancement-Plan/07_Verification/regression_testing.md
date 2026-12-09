# Regression Testing

## Commands run

| Check | Command | Result |
| ----- | ------- | ------ |
| Type checking | `npx tsc --noEmit` | PASS — 0 errors |
| Unit/integration tests | `npm test` | PASS — 7 files, 106 tests |
| Lint | `npm run lint` | PASS — 0 errors, 4 pre-existing warnings (`features.test.ts` unused import, `public/sw.js` unused const, two `VerseDisplay.tsx` hook warnings; none introduced by this work) |
| Production build | `npx next build` | PASS — 16 routes, `/analytics` now dynamic (`ƒ`) |
| Runtime smoke (`next start`) | `curl` on local server | PASS — see table below |

## Runtime workflows verified

| Test | Expected | Actual | Status |
| ---- | -------- | ------ | ------ |
| Search by reference (`John 3:16`) | HTTP 200, exact verse | 200, KJV John 3:16 returned from local cache | PASS |
| Search by reference (`Psalm 23`) | HTTP 200, upstream fetch on miss | 200, result returned | PASS |
| Repeated requests reuse schema | Schema DDL runs once | 6 requests → 1 `[db] schema ready` log line | PASS |
| Verse search analytics | Row written after response | `/api/analytics?days=1` listed `Psalm 23` and `John 3:16` | PASS |
| Analytics page | 200 with data in server HTML | 200, `Pastor Analytics` + populated sections in HTML | PASS |
| Analytics API | 200, normalized numeric JSON | 200, `cnt`/`last` numeric | PASS |
| Presentations page | 200 | 200 | PASS |
| Settings page | 200 | 200 | PASS |
| Display page (unknown session) | 200 waiting state | 200 | PASS |
| Home page | 200 | 200 | PASS |
| Server logs after exercising routes | No errors/warnings | No error lines found | PASS |

## Not executed

- Browser-based interaction testing (clicking through sidebars, playlists, presentation upload). No UI markup was intentionally changed except the analytics page split, whose rendered HTML was verified from the server response.
- Load or concurrency testing.
- Authentication/authorization flows: the application has no user accounts or auth layer; data is shared per deployment. No auth code was touched.

## Security re-checks after optimization

| Control | Expected | Actual | Status |
| ------- | -------- | ------ | ------ |
| Input sanitization | Still applied to every search/POST field | `sanitizeQuery` unchanged and called before query args | PASS |
| Rate limiting | Applied per IP per route | `rateLimit` calls unchanged; only eviction added | PASS |
| Parameterized SQL | No interpolated input | All modified queries use `?` args | PASS |
| Client-facing errors | No internal detail | `/api/verses` now returns generic failure messages | PASS |
| Secrets | Not read, logged, or returned | Only env var names referenced; no `.env` access | PASS |
| CSP / security headers | Unchanged | `next.config.ts` untouched | PASS |
