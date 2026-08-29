# Project Overview — SmartPreach

**Status:** Active  
**Last Reviewed:** 2026-08-29  
**Based On:** Current Codebase Analysis  
**Purpose:** High-level description of what the project is, its purpose, maturity, and recommended direction.

---

## Project Name

- **Display name:** SmartPreach  
- **Package name:** `smartspreach` (typo in `package.json` — missing “p”)  
- **Repository:** https://github.com/jobelGolde12/smartpreach_repo.git  

---

## Project Purpose

SmartPreach is a web application for **church preaching / live services**. It enables a pastor or operator to:

- Quickly search or browse Bible verses (primarily KJV via bible-api.com).
- Display a selected verse in large, readable form suitable for projection or congregation viewing.
- Navigate previous/next verses, enter fullscreen presentation mode, and optionally translate verse text (e.g. to Tagalog).
- Access related/suggested verses and a simple Bible book → chapter → verse navigator.

Primary goal: **fast, reliable, low-clutter verse access during live preaching**.

---

## Main Problem Solved

Pastors and operators need a dedicated, distraction-free tool to put a specific Bible verse on screen quickly during a service, without switching between apps or fighting small text. SmartPreach focuses on:

1. Instant search by reference or keyword.
2. Large serif typography and fullscreen mode.
3. Mobile + desktop layouts with sidebars and bottom navigation.
4. Optional translation and AI-assisted related verses.

---

## Target Users

- Pastors / preachers  
- Service operators / AV volunteers  
- Possibly small groups or personal study (secondary)

No multi-user accounts or church-wide multi-tenancy in the current codebase.

---

## Main Technologies

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16.1.1 (App Router) |
| UI | React 19.2.3, Tailwind CSS v4, lucide-react |
| Language | TypeScript (strict) |
| Database | Turso (libSQL / SQLite) via `@libsql/client` |
| External APIs | bible-api.com (KJV), api.mymemory.translated.net, optional local Ollama |
| Styling | CSS variables + Tailwind `@theme`, dark mode class strategy |
| Fonts | Geist / Geist Mono (next/font) |

---

## Current Project Maturity

**Early MVP / prototype with usable core flows.**

- Core path (search → select → display → fullscreen / nav) is implemented and functional in code.
- Several secondary features are partial (settings persistence, favorites UI, notes, AI).
- No automated tests, no CI, no authentication, no production monitoring.
- Package version: `0.1.0`.

---

## Current Development Status

| Area | Status |
|------|--------|
| Verse search (reference + keyword map + API) | Implemented |
| Verse display + fullscreen + prev/next | Implemented |
| Bible Navigator (books/chapters/verses) | Implemented |
| Dark / light / system theme | Implemented |
| Translation (English ↔ Tagalog) | Implemented (API + UI) |
| AI-related suggestions | Partial (Ollama + static fallbacks) |
| Recent verses / search logs | Backend + schema; limited UI surface |
| Favorites | Schema + server actions; UI incomplete |
| Settings page | UI present; most values local state only |
| Notes | Placeholder |
| Auth / multi-user | Not present |
| Tests / CI | Not present |

---

## Major Features (High Level)

1. **Live verse search** — header search bar; results feed right sidebar and selection.
2. **Verse display** — large text, book/chapter:verse header, fullscreen modal, keyboard shortcuts (← → F Esc).
3. **Bible Navigator** — left sidebar: Old/New Testament books → chapter grid → verse list.
4. **Related / study panel** — right sidebar with searched results and AI/fallback suggestions.
5. **Mobile bottom navigation** — Home / Bible / Search / Study / Settings.
6. **Theme toggle** — light / dark / system via ThemeProvider.
7. **Settings page** — appearance, audio, notifications, privacy, account sections (mostly non-persistent).
8. **Security basics** — input sanitization, simple rate limiting, security headers + CSP in `next.config.ts`.

---

## Known Limitations

- Single-instance in-memory rate limiting (not distributed).
- Keyword search falls back to a small hardcoded map then bible-api.com; not a full-text Bible search engine.
- Favorites and recent verses are not fully exposed in a polished UI.
- Settings (font size, etc.) are largely component-local or page-local and do not sync with verse display preferences.
- No offline-first Bible data (depends on network to bible-api.com except for small keyword map and local DB cache of previously saved verses).
- No user accounts, no multi-device sync of favorites/notes.
- README claims “Debounced Search: 300ms”; `SearchBar.tsx` has no debounce implementation.
- Package name typo (`smartspreach`).
- No `.env.example` committed (README documents expected vars).

---

## High-Level System Overview

```
Browser (Client)
  ├── Header: SearchBar → GET /api/verses?q=...
  ├── LeftSidebar: Menu | BibleNavigatorContent → GET /api/verses
  ├── Main: VerseDisplay (translate POST /api/translate, prev/next via API)
  ├── Right: VerseSidebar (AI suggestions POST /api/ai-suggestions)
  └── MobileBottomNavigation
         │
         ▼
Next.js App Router (Server)
  ├── Route handlers (rate limit + sanitize)
  ├── Server Actions (saveVerse, getRecent, favorites, logSearch)
  └── Turso / local SQLite (verses, search_logs, favorites)
         │
         ▼
External: bible-api.com | MyMemory | optional Ollama
```

---

## Current State Summary

The application is a focused single-page-style preaching tool built on modern Next.js. The critical path for displaying a verse works. Data persistence for history and favorites exists at the database and server-action layer but is underused in the UI. Settings and notes are incomplete. Security hygiene is present at a basic level (headers, sanitization, rate limits) but rate limiting and Ollama connectivity are environment-sensitive. There is no test suite or deployment automation in the repository.

The codebase is small (~2.7k lines of application TS/TSX), which is an advantage for maintainability if technical debt is addressed early.

---

## Recommended Direction

1. **Stabilize the core preaching loop** — search reliability, navigator UX, fullscreen, persistence of recent/favorites, and preference storage.
2. **Close incomplete features** that already have UI or schema (favorites, notes placeholder, settings persistence) rather than adding many new product surfaces.
3. **Add minimal quality gates** — `.env.example`, lint/typecheck/build in CI, a few critical unit/integration tests.
4. **Optional later** — offline Bible snapshot, more translations, auth for shared church libraries, richer AI sermon tools.

Prioritize reliability and readability during live use over feature breadth.

---

## Related Documentation

- [Architecture](architecture.md)
- [Project Structure](project-structure.md)
- [Technology Stack](technology-stack.md)
- [Current Features](../features/current-features.md)
- [Codebase Analysis Summary](codebase-analysis-summary.md)
- [Implementation Roadmap](../implementation/implementation-roadmap.md)
