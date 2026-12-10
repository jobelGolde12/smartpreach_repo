# Codebase analysis
- [x] Framework: Next.js 16.1.1 App Router, React 19, TypeScript, npm
- [x] Styling: Tailwind 4 in `app/globals.css`, class-based dark mode, Geist
- [x] Routes: `/`, `/settings`, `/analytics`, `/presentations`, `/presentations/[id]`, `/display/[id]`
- [x] Authentication and roles: none. No user accounts, so no sign-in action
- [x] Database: Turso; schema and seed in `scripts/turso/`
- [x] Existing welcome screen: only the empty state inside `VerseDisplay`

## What it is
Instant Bible verse search and projection for live preaching.
Users (from README, not enforced in code): pastors, worship leaders, church tech teams.
Journey: open app, search (type or speak), verse shows, project (fullscreen or second screen), move on.

## Limits that shape the copy
- Theme words are answered by a fixed list of 9 keywords plus stored verses, so the page must not promise search for any word
- `searchOffline` is not called anywhere, so the page must not promise offline search of a downloaded Bible
- Data in Turso is shared by everyone using a deployment (no accounts), so no privacy claim, except decks, which stay in the browser
