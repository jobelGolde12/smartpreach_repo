# Technical Debt

**Status:** Active  
**Last Reviewed:** 2026-08-29  

---

## Large Client Page Component

### Current Implementation
`app/page.tsx` (~304 lines) holds many pieces of UI state and handlers (sidebars, language, bottom tabs, search, selection, more options).

### Problem
Harder to test and reason about; high coupling.

### Why It Matters
Future features will bloat this further.

### Recommended Refactor
Extract hooks (`useVerseSearch`, `useSidebarState`) and smaller presentational pieces.

### Files Affected
`app/page.tsx`, possibly new `src/hooks/*`

### Risk Level
Medium | **Priority:** Medium | **Complexity:** Medium

---

## Large VerseDisplay Component

### Current Implementation
`VerseDisplay.tsx` (~339 lines): display, modal, translation, keyboard, nav bar.

### Recommended Refactor
Split modal, keyboard hook, translation controller.

### Priority
Medium

---

## Hardcoded Keyword Maps Duplicated Conceptually

### Current Implementation
Keyword → verses in `bibleApi.ts` and similar fallbacks in `ai-suggestions/route.ts`.

### Problem
Duplication of topical knowledge; drift risk.

### Recommended Refactor
Single shared data module for topical verse lists.

### Priority
Low–Medium

---

## No Formal Migrations

### Current Implementation
`initializeDatabase()` runs raw `CREATE TABLE IF NOT EXISTS`.

### Problem
Schema evolution (new columns) is manual and error-prone.

### Recommended Refactor
Introduce migration files or a lightweight migrator; version table.

### Priority
Medium (before production data matters)

---

## In-Memory Rate Limiter

### Current Implementation
Module-level `Map` in `security.ts`.

### Problem
Not shared across serverless instances; resets on cold start.

### Recommended Refactor
Upstash Redis / Turso-backed counters if deploying multi-instance.

### Priority
Medium for production scale

---

## Settings State Isolation

### Current Implementation
Local `useState` on settings page; VerseDisplay uses its own sizing logic.

### Problem
No single source of truth for user preferences.

### Recommended Refactor
Preferences context + persistence.

### Priority
High

---

## Missing Tests & CI

### Problem
Zero automated regression protection.

### Recommended Refactor
Vitest for lib/security and API handlers; Playwright smoke for search→display; GitHub Actions lint/typecheck/build.

### Priority
High

---

## Documentation / Code Drift

### Examples
README debounce; TODO.md claims props not present in current `BibleNavigatorContent` interface.

### Recommended Refactor
Keep docs and code in sync as part of Definition of Done.

### Priority
Medium

---

## Related

- [Code Improvements](../improvements/code-improvements.md)
- [Refactoring Plan](../implementation/refactoring-plan.md)
