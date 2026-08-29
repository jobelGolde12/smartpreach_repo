# Application Flow

**Status:** Active  
**Last Reviewed:** 2026-08-29  

---

## Primary User Flows

### A. Search by Reference or Keyword

1. User focuses search (`id="verse-search"`) or uses mobile Search tab.
2. Submits query via `SearchBar` → `onSearch` → `handleSearch` in `app/page.tsx`.
3. Client sets loading; `GET /api/verses?q=<query>`.
4. Server: rate limit → sanitize → `searchAllSources` (keyword map → bible-api → local LIKE).
5. Response `{ verses, reference }` → client updates `searchedVerses`, often selects first verse into `selectedVerse`.
6. `VerseDisplay` renders; right sidebar shows results.
7. Optional: POST save of selected verse(s) to Turso.

### B. Bible Navigator Browse

1. Open left sidebar (desktop always; mobile via Bible tab / drawer).
2. Choose Bible Navigator from menu → `BibleNavigatorContent`.
3. Filter by testament / search book name.
4. Select book → chapter grid → select chapter → `GET /api/verses?q=<Book Chapter>`.
5. Select verse → `onSelectVerse` → same display path as search.
6. Back buttons: internal (“Back to chapters/books”) and LeftSidebar “Back to Menu” — potential duplicate UX (see Known Issues).

### C. Fullscreen Presentation

1. With a verse selected, click Maximize or press `F`.
2. Modal overlay with larger text; Esc or F exits.
3. Prev/Next still available when context allows.

### D. Previous / Next Verse

1. From current `selectedVerse` context (book, chapter, verse).
2. Client requests adjacent verse via API search pattern (implementation in `page.tsx` / `VerseDisplay` handlers).
3. Updates selected verse and context.

### E. Translation

1. Language control (header dropdown / settings) selects non-English (Tagalog supported).
2. `VerseDisplay` calls `POST /api/translate` with verse text.
3. Display swaps to translated text or falls back to original.

### F. Related Suggestions

1. Right sidebar with current verse requests `POST /api/ai-suggestions`.
2. Ollama if available; else keyword fallbacks.
3. Selecting a suggestion triggers a new verse fetch.

### G. Settings

1. Navigate to `/settings` or mobile Settings tab.
2. Appearance (theme via ThemeProvider), font size, audio, notifications, privacy, account — mostly local React state on the settings page.
3. Theme persists via ThemeProvider (localStorage pattern typical; confirm implementation in ThemeProvider).

---

## Error & Empty Paths

- API 400/429/500 → client should show loading end; error UI is minimal in places (**Needs Verification** of all user-visible error toasts).
- `app/error.tsx`, `loading.tsx`, `not-found.tsx` provide route-level fallbacks.
- Empty search → empty verse list; display shows empty state when no `selectedVerse`.

---

## Related

- [Architecture](architecture.md)
- [API Documentation](../backend/api-documentation.md)
- [Known Issues](../fixes/known-issues.md)
