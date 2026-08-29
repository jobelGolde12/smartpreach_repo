# Refactoring Plan

**Status:** Active  
**Last Reviewed:** 2026-08-29  

**Order (after Phase 1 stability):**

1. Preferences provider (enables settings wiring).  
2. Extract `useVerseSearch` / `useSidebarLayout` from page.  
3. Split VerseDisplay into Display + FullscreenModal + useVerseKeyboard.  
4. Shared `topicalVerses.ts` data.  
5. Optional server-side extraction of `searchAllSources` for unit testing.

Do not refactor and add features in the same change set.
