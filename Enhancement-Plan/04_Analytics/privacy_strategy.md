# Privacy Strategy

## What is collected

| Data | Stored in | Example | Why |
| ---- | --------- | ------- | --- |
| Search text | `search_logs.query`, `usage_events.payload` | `John 3:16`, `love` | Understand what pastors search for; surface top queries |
| Result count | `search_logs.result_count` | `3` | Detect searches that return nothing (usefulness signal) |
| Translation id | `usage_events.payload.translation` | `kjv` | Which translations are actually used |
| Search source | `usage_events.payload.source` | `local` / `api` | Measure offline-cache effectiveness |
| Displayed verse reference | `verses.reference`, `displayed_at` | `John 3:16` | Top verses / usage by book |
| Event type | `usage_events.event_type` | `verse_displayed` | Feature usage counts |

## What is NOT collected

- No names, emails, accounts, or user identifiers — the app has no authentication.
- No IP addresses are stored (IPs are only used transiently as an in-memory rate-limit key and are never persisted).
- No device fingerprints, cookies-for-analytics, or cross-site identifiers.
- No page-view tracking of the marketing/info routes.
- No third-party analytics vendor or script; events go to this deployment's own Turso database.
- No message content beyond the Bible verse reference/search term the pastor already typed.

## Where it goes

- Written server-side to the same Turso database the app uses. There is no external analytics processor.
- Read back only by `/api/analytics` and the `/analytics` page.

## Retention

- No automatic deletion job exists. Rows accumulate in `search_logs` and `usage_events`.
- Because these are aggregate counters plus the searched terms, retention is low-risk, but a periodic prune (e.g. delete rows older than 180 days) is a sensible follow-up.

## Client analytics endpoint

- `/api/analytics/event` accepts a client event name and a flat property bag, sanitizes the event name, and rate-limits per IP.
- It does not require or accept user identity.

## Opt-out

- There is no user-facing analytics toggle. Given that the payload contains no personal identifiers, this is closer to product telemetry than user tracking. If the app ever gains accounts, an opt-out should be added alongside it.

## Rules applied in this pass

- Analytics writes were moved into `after()` and batched — this changed *when* and *how* they are stored, not *what* is stored.
- No new properties were added. No secret or credential is ever included in an event payload.
