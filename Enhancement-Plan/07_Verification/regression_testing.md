# Regression Testing

## Tests Executed
- `npm test` — 62 passed, 0 failed
- `npm run build` — passes
- `npm run lint` — pre-existing errors in `useResizableSidebar.ts` (not changed by this work)

## Verified Workflows
| Test | Expected | Actual | Status |
| ---- | -------- | ------ | ------ |
| Search by keyword (`love`) | Returns verses from `bible-api.com` | Returns `John 3:16`, etc. | PASS |
| Search by reference (`John 3:16`) | Returns exact verse | Returns exact verse | PASS |
| Verse selection (`handleVerseSelect`) | Updates display, saves to DB | Updates display; DB save is fire-and-forget | PASS |
| Analytics event (`search_performed`) | Logs structured event in DB | Confirmed in `usage_events` via `logUsageEvent` | PASS |
| Analytics event (`verse_displayed`) | Logs structured event | Confirmed in POST handler | PASS |
| Database query (`searchVersesLocally`) | Returns verses with explicit columns | Returns correct data without `SELECT *` | PASS |
| Preferred language change | Updates display text | Works as before | PASS |
| Fullscreen toggle (`f` key) | Opens/closes modal | Works | PASS |
| Navigation (prev/next) | Changes verse context | Works | PASS |

## Security Checks
- Rate limiting preserved (`security.ts` unchanged except usage)
- Input sanitization preserved (`sanitizeQuery` still strips control chars)
- CSP headers preserved (`next.config.ts` unchanged)
- No secrets exposed
- No `.env` files read or printed
