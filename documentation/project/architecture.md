# Architecture

**Status:** Active  
**Last Reviewed:** 2026-08-29  
**Based On:** Current Codebase Analysis  
**Purpose:** Describe the system architecture as implemented.

---

## Overview

SmartPreach is a **Next.js App Router** application with:

- Predominantly **client components** for interactive UI (`'use client'` on page, sidebars, display, settings).
- **Route handlers** under `app/api/*` for verse search, translation, and AI suggestions.
- **Server Actions** (`'use server'` in `src/lib/serverActions.ts`) for Turso writes/reads.
- A thin **lib** layer for Bible API client, static book data, security helpers, and DB client.

There is no separate backend service process; everything runs inside the Next.js server (Node).

---

## Layers

### 1. Presentation (Client)

| Component | Role |
|-----------|------|
| `app/page.tsx` | Home shell: header, sidebars, verse display, mobile nav, language dropdown |
| `app/settings/page.tsx` | Settings UI |
| `src/components/SearchBar.tsx` | Search form |
| `src/components/VerseDisplay.tsx` | Main verse view + fullscreen modal + translate + keyboard shortcuts |
| `src/components/LeftSidebar.tsx` | Menu + embeds BibleNavigatorContent |
| `src/components/BibleNavigatorContent.tsx` | Books → chapters → verses browser |
| `src/components/VerseSidebar.tsx` | Search results + related suggestions |
| `src/components/MobileBottomNavigation.tsx` | Mobile tab bar |
| `src/components/ThemeProvider.tsx` | Theme context (light/dark/system) |

State is mostly **React local state** lifted to `app/page.tsx` (selected verse, sidebars open/collapsed, language, bottom tab). No global store (Redux/Zustand/etc.).

### 2. API / Edge of Server

| Route | Methods | Responsibility |
|-------|---------|----------------|
| `/api/verses` | GET, POST | Search all sources; save displayed verses |
| `/api/translate` | POST | Translate text via MyMemory (Tagalog) |
| `/api/ai-suggestions` | POST | Ollama suggestions or keyword/static fallbacks |

All routes apply `sanitizeQuery`, validation, and in-memory `rateLimit` from `src/lib/security.ts`.

### 3. Domain / Data Access

| Module | Responsibility |
|--------|----------------|
| `src/lib/bibleApi.ts` | Types, `fetchVerse`, keyword map, `searchByKeyword` → bible-api.com |
| `src/lib/bibleData.ts` | Static `BIBLE_BOOKS` list + testament counts |
| `src/lib/serverActions.ts` | `saveVerse`, `getRecentVerses`, `getFavorites`, `addToFavorites`, `removeFromFavorites`, `logSearch` |
| `src/lib/turso.ts` | Client factory, `initializeDatabase`, `searchVersesLocally` |
| `src/lib/security.ts` | Sanitize, validate query, rate limit, IP helper |

### 4. Persistence

Turso (or local `file:local.db`):

- `verses` — cached/saved verses with `reference` UNIQUE, `displayed_at`
- `search_logs` — query analytics
- `favorites` — FK to `verses.id`

Schema created at runtime via `initializeDatabase()` (no formal migration tooling).

### 5. External Systems

- **bible-api.com** — KJV verse text by reference/keyword-like path
- **api.mymemory.translated.net** — free translation API
- **Ollama** (optional, `http://localhost:11434` by default) — local LLM for related verses; fails soft to fallbacks

---

## Request Flows

### Search flow

1. User submits SearchBar → `handleSearch` in `app/page.tsx`.
2. `GET /api/verses?q=...`
3. Route: rate limit → sanitize → `searchAllSources`:
   - `searchByKeyword` (map then bible-api)
   - else `fetchVerse`
   - else `searchVersesLocally`
4. Fire-and-forget `logSearch`
5. Client sets `searchedVerses` and may auto-select first verse.

### Display / save flow

1. Selecting a verse calls `handleVerseSelect` → sets `selectedVerse`.
2. Client may POST `/api/verses` with reference + verses to persist via `saveVerse` (ON CONFLICT updates `displayed_at`).

### Translation flow

1. Language change in UI → `POST /api/translate` with text + targetLanguage.
2. Allowed: `tagalog` / `english`; English returns original; Tagalog calls MyMemory with 4s timeout; failure returns original text.

### AI suggestions flow

1. VerseSidebar (or similar) POSTs reference + text to `/api/ai-suggestions`.
2. Rate limit → try Ollama with short timeout → parse JSON suggestions → sanitize.
3. On connection failure or error → keyword/static `FALLBACK_BY_KEYWORD` or defaults.

---

## Cross-Cutting Concerns

### Security

- Security headers + CSP in `next.config.ts` (`connect-src` allows bible-api, mymemory, localhost:11434).
- Input sanitization and allowlist-style query validation.
- Rate limiting per IP (in-memory Map; not multi-instance safe).

### Theming

- Class-based dark mode (`dark` on root) via ThemeProvider; CSS variables in `app/globals.css`.
- Script in layout for early theme flash prevention.

### Responsiveness

- Desktop: dual sidebars + header search.
- Mobile: drawers + bottom nav; sidebars fixed/off-canvas.

---

## Architectural Strengths

- Clear separation of API routes vs server actions vs pure lib helpers.
- Soft-fail external dependencies (translate and AI) keep the core verse path usable offline-ish for already-cached data.
- Security headers and basic input hygiene present early.

## Architectural Weaknesses

- Heavy client component tree; little use of Server Components for data fetching on first paint.
- No shared state library; `page.tsx` accumulates many concerns.
- DB initialization is ad-hoc (`initializeDatabase` must be called somewhere — **Status: Needs Verification** where/when it runs in production path).
- Rate limiter and optional Ollama assume single-node deployment.
- No formal migrations; schema only via `CREATE TABLE IF NOT EXISTS`.

---

## Related Documentation

- [Project Structure](project-structure.md)
- [Application Flow](application-flow.md)
- [Backend Architecture](../backend/backend-architecture.md)
- [Frontend Architecture](../frontend/frontend-architecture.md)
- [Database Overview](../database/database-overview.md)
