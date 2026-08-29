# Current Features

**Status:** Active  
**Last Reviewed:** 2026-08-29  

---

## Feature: Live Verse Search

### Status
Implemented

### Location
- `src/components/SearchBar.tsx`
- `app/page.tsx` (`handleSearch`)
- `app/api/verses/route.ts`
- `src/lib/bibleApi.ts` (`searchByKeyword`, `fetchVerse`)
- `src/lib/turso.ts` (`searchVersesLocally`)

### Description
User enters a reference (e.g. “John 3:16”) or keyword (e.g. “grace”). Results come from a static keyword map, bible-api.com, or local DB LIKE search.

### Current Flow
1. Form submit → API GET with sanitized query.
2. Multi-source search; log search count async.
3. Results into `searchedVerses` and typically auto-select.

### Dependencies
bible-api.com, Turso (optional for local hits), security helpers.

### Limitations
- No client-side debounce (README claims 300ms; code does not implement it).
- Keyword map is small and hardcoded.
- bible-api.com availability required for most queries.
- Validation regex limits characters.

### Recommended Enhancements
Add debounce; expand offline index; show explicit empty/error states.

### Priority
High (core path)

---

## Feature: Verse Display & Fullscreen

### Status
Implemented

### Location
`src/components/VerseDisplay.tsx`, `app/page.tsx`

### Description
Large centered serif verse text, book label, chapter:verse, prev/next controls, fullscreen modal, keyboard shortcuts (arrows, F, Esc), optional translation overlay loading.

### Current Flow
Select verse → display → optional F for modal → Esc exit; language change triggers translate API.

### Dependencies
`/api/translate`, selected language from parent.

### Limitations
Font size controls on settings page do not clearly drive `getFontSizeClass` in VerseDisplay (local heuristics based on text length).

### Priority
Critical (core preaching UX)

---

## Feature: Bible Navigator

### Status
Implemented

### Location
`src/components/BibleNavigatorContent.tsx`, `src/components/LeftSidebar.tsx`, `src/lib/bibleData.ts`

### Description
Browse 66 books (Old/New), filter/search books, pick chapter, load verses for chapter via API, select verse.

### Current Flow
Menu → Navigator → books → chapters → verses → select.

### Dependencies
`BIBLE_BOOKS`, `/api/verses`.

### Limitations
Possible duplicate back controls between LeftSidebar and navigator content (TODO.md describes a fix that is only partially reflected in current prop interface).

### Priority
High

---

## Feature: Related / AI Suggestions

### Status
Partial

### Location
`src/components/VerseSidebar.tsx`, `app/api/ai-suggestions/route.ts`

### Description
Shows searched verses and related references with reasons. Tries local Ollama; falls back to keyword-based static lists.

### Dependencies
Ollama optional; sanitize helpers.

### Limitations
Requires Ollama for “AI”; fallbacks are static; UX depends on sidebar open state.

### Priority
Medium

---

## Feature: Translation (Tagalog)

### Status
Implemented (limited languages)

### Location
`app/api/translate/route.ts`, `VerseDisplay.tsx`, language UI in `app/page.tsx`

### Description
POST text + language; MyMemory for en→tl; English returns original; failures return original.

### Limitations
Only Tagalog allowed beyond English; free API quotas/rate limits; no offline translation.

### Priority
Medium

---

## Feature: Theme (Light / Dark / System)

### Status
Implemented

### Location
`src/components/ThemeProvider.tsx`, `app/layout.tsx`, `app/globals.css`, settings appearance section

### Description
Class-based dark mode with CSS variables; early script to reduce FOUC.

### Priority
High

---

## Feature: Recent Verses & Search Logs

### Status
Partial (backend)

### Location
`src/lib/serverActions.ts`, `src/lib/turso.ts` schema

### Description
`getRecentVerses`, `logSearch`, `saveVerse` with `displayed_at`. UI surface for recent list is limited / not prominent.

### Priority
Medium

---

## Feature: Favorites

### Status
Partial (schema + server actions)

### Location
`serverActions.ts` (`getFavorites`, `addToFavorites`, `removeFromFavorites`), `favorites` table

### Description
DB-backed favorites by verse_id. UI to add/list/remove not fully wired in main components inspected.

### Priority
Medium

---

## Feature: Settings Page

### Status
Partial

### Location
`app/settings/page.tsx`

### Description
Sections: appearance, audio, notifications, privacy, account. Theme uses ThemeProvider; other controls use local useState (font size, volume, toggles).

### Limitations
Most settings do not persist and do not affect VerseDisplay or global preferences.

### Priority
Medium

---

## Feature: Mobile Bottom Navigation

### Status
Implemented

### Location
`src/components/MobileBottomNavigation.tsx`, coordination in `app/page.tsx`

### Description
Tabs: home, bible, search, related, settings; opens drawers or focuses search.

### Priority
High

---

## Feature: Security Headers & Rate Limiting

### Status
Implemented (basic)

### Location
`next.config.ts`, `src/lib/security.ts`, all API routes

### Description
CSP, X-Frame-Options, etc.; per-IP in-memory rate limits.

### Priority
High (maintain)

---

## Feature: SEO Basics

### Status
Implemented

### Location
`app/robots.ts`, `app/sitemap.ts`, metadata in layout

### Description
Robots disallow `/api/`; sitemap for `/` and `/settings`.

### Priority
Low
