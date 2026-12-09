# Frontend Performance

## Current client boundaries

| Area | Type | Why |
| ---- | ---- | --- |
| `app/page.tsx` | Client | Live search, display, keyboard shortcuts, sidebar state, localStorage preferences, sync |
| `app/analytics/*` | Server page + client dashboard | Data read on the server; interactivity isolated to the dashboard |
| `app/presentations/page.tsx` | Server page + client library | Upload/list interaction |
| `app/presentations/[id]/page.tsx` | Server wrapper + client viewer | Slide navigation and fullscreen |
| `app/display/[id]/page.tsx` | Client | 1.5 s polling of sync state, wake lock, fullscreen |
| `app/settings/page.tsx` | Server page + client panel | Preference controls |

The interactive surface of this app is genuinely client-heavy (keyboard-driven live search), so the main page is correctly a Client Component. No `"use client"` was added in this pass; one page (`/analytics`) moved data fetching back to the server.

## Findings

| # | Finding | Impact | Status |
| - | ------- | ------ | ------ |
| 1 | `/analytics` fetched its data after mount and rendered a skeleton first | Extra request + blank first paint | Fixed (SSR initial data) |
| 2 | Search request on every keystroke | Server/API load | Already handled — `SearchBar` debounces 300 ms |
| 3 | `handleVerseSelect` awaited a DB save | Perceived search latency | Previously fixed (save is fire-and-forget client-side) |
| 4 | Full Bible download is sequential per chapter | Very slow first-time offline setup | Not changed (see backend notes) |

## Bundle

- Total client JS chunks: 1,469,458 B before, 1,469,539 B after (+81 B). No dependency was added or removed.
- `lucide-react` is imported per icon (tree-shakeable); no barrel-import problem found.
- Fonts use `next/font` (Geist) with `display: swap`, subsets limited to `latin`.

## Perceived performance

- `/analytics` now paints complete content on first response.
- Search results already update without a full page reload; navigation between `/`, `/settings`, `/analytics`, `/presentations` uses `next/link`.
- Progressive loading: `app/loading.tsx` and `app/error.tsx` exist at the root.
