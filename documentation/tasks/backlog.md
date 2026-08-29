# Task Backlog

**Status:** Active  
**Last Reviewed:** 2026-08-29  

All tasks start as **Not Started**. IDs are unique.

---

# TASK-001

## Title
Add `.env.example` and align README env instructions

## Category
Documentation / DX

## Priority
Critical

## Status
Completed

## Problem
README references `.env.example` which is not in the repository.

## Goal
Developers can configure environment variables from a committed template.

## Files Likely Affected
- `.env.example` (new)
- `README.md`
- Possibly `app/api/ai-suggestions/route.ts` (document actual env keys)

## Implementation Steps
1. Inspect code for all `process.env.*` usages.
2. Create `.env.example` with empty/placeholder values only.
3. Update README Getting Started section if needed.
4. Ensure `.gitignore` still ignores `.env`.

## Acceptance Criteria
- [x] `.env.example` exists and lists required vars
- [x] No real secrets in the file
- [x] README `cp` instruction works

## Risks
None significant

## Dependencies
None

---

# TASK-002

## Title
Ensure `initializeDatabase` runs before DB operations

## Category
Bug / Reliability

## Priority
Critical

## Status
Completed

## Problem
Schema creation may not run automatically on fresh databases.

## Goal
Tables `verses`, `search_logs`, `favorites` always exist when client is available.

## Files Likely Affected
- `src/lib/turso.ts`
- Possibly `app/api/verses/route.ts` or a new bootstrap module
- `src/lib/serverActions.ts`

## Implementation Steps
1. Search codebase for `initializeDatabase` invocations.
2. If absent or incomplete, add idempotent init (once per process) before first query.
3. Test with `file:local.db` deleted then `npm run dev` + search/save.

## Acceptance Criteria
- [x] Fresh local DB gets tables without manual SQL
- [x] Init failures are logged clearly
- [x] Existing DBs remain intact (IF NOT EXISTS)

## Risks
Double-init races (mitigate with lock/flag)

## Dependencies
None

---

# TASK-003

## Title
Wire Favorites and Recent Verses into UI

## Category
Feature

## Priority
High

## Status
Not Started

## Problem
Server actions and schema exist; operators cannot use them in the UI.

## Goal
Visible recent list and favorite toggle + list.

## Files Likely Affected
- `src/components/VerseDisplay.tsx`
- `src/components/VerseSidebar.tsx` or `LeftSidebar.tsx`
- `app/page.tsx`
- `src/lib/serverActions.ts` (already)

## Implementation Steps
1. Add client-callable wrappers or use server actions from client components.
2. Fetch recent on mount of sidebar section.
3. Toggle favorite on current verse; refresh list.
4. Handle DB-unavailable gracefully.

## Acceptance Criteria
- [x] Recent verses appear and are selectable
- [x] Favorite add/remove works when DB available
- [x] No crash when Turso unavailable

## Risks
Server Actions from client boundaries; follow Next.js patterns

## Dependencies
TASK-002 recommended first

---

# TASK-004

## Title
Coordinate Bible Navigator back navigation

## Category
UI/UX

## Priority
High

## Status
Not Started

## Problem
Risk of two back buttons; TODO.md fix may be incomplete vs current props.

## Goal
One clear back control per navigation depth.

## Files Likely Affected
- `src/components/BibleNavigatorContent.tsx`
- `src/components/LeftSidebar.tsx`

## Implementation Steps
1. Compare TODO.md with current interfaces.
2. Implement view-level callback or lift view state.
3. Hide sidebar “Back to Menu” when not at books root of navigator.
4. Manual test desktop + mobile.

## Acceptance Criteria
- [ ] At books list: only “Back to Menu” (or equivalent)
- [ ] At chapters/verses: only content back control
- [ ] No duplicate overlapping buttons

## Risks
Mobile drawer edge cases

## Dependencies
None

---

# TASK-005

## Title
Persist font size and language preferences

## Category
Enhancement

## Priority
High

## Status
Not Started

## Problem
Settings controls do not durably affect VerseDisplay.

## Goal
Preferences survive reload and drive display.

## Files Likely Affected
- `app/settings/page.tsx`
- `src/components/VerseDisplay.tsx`
- `app/page.tsx`
- New: `src/components/PreferencesProvider.tsx` or extend ThemeProvider

## Implementation Steps
1. Define preference keys and localStorage schema.
2. Provider with read/write.
3. Settings page writes; VerseDisplay reads font scale.
4. Language default applied on load.

## Acceptance Criteria
- [ ] Font size change reflects in verse text after navigation away and back
- [ ] Values restore after full page reload
- [ ] Theme still works

## Risks
Hydration mismatch — use mounted guard like ThemeProvider

## Dependencies
None

---

# TASK-006

## Title
Implement search debounce or correct README

## Category
Enhancement / Documentation

## Priority
Medium

## Status
Not Started

## Problem
Doc/code mismatch on 300ms debounce.

## Goal
Truthful docs and optional better UX.

## Files Likely Affected
- `SearchBar.tsx`, `app/page.tsx`, `README.md`

## Implementation Steps
1. Decide: submit-only vs live search.
2. If live: debounce 300ms before API.
3. Update README accordingly.

## Acceptance Criteria
- [ ] README matches behavior
- [ ] If debounce added, no request storms while typing

## Dependencies
None

---

# TASK-007

## Title
Add unit tests for security helpers and verse search orchestration

## Category
Testing

## Priority
High

## Status
Not Started

## Problem
Zero automated tests.

## Goal
Baseline regression protection for critical pure functions and API logic.

## Files Likely Affected
- New test config and `__tests__` or `*.test.ts`
- `package.json` scripts

## Implementation Steps
1. Add Vitest (or Jest).
2. Test `sanitizeQuery`, `isValidVerseQuery`, `rateLimit`.
3. Mock fetch for searchAllSources paths if extracted.

## Acceptance Criteria
- [ ] `npm test` runs and passes
- [ ] Security edge cases covered (empty, control chars, length)

## Dependencies
None

---

# TASK-008

## Title
Add GitHub Actions CI for lint, typecheck, build

## Category
CI/CD

## Priority
High

## Status
Not Started

## Problem
No automated quality gate on PRs.

## Goal
CI fails on lint/type/build errors.

## Files Likely Affected
- `.github/workflows/ci.yml` (new)

## Implementation Steps
1. Workflow on push/PR: Node LTS, npm ci, lint, tsc --noEmit, build.
2. Provide dummy env for build if needed.

## Acceptance Criteria
- [ ] Workflow file committed
- [ ] Build succeeds on main with placeholders

## Dependencies
TASK-001 helpful for env

---

# TASK-009

## Title
Improve empty and error states for search and display

## Category
UI/UX

## Priority
Medium

## Status
Not Started

## Problem
Operators need clear feedback when no results or API fails.

## Goal
Visible empty/error messaging without clutter.

## Files Likely Affected
- `VerseSidebar.tsx`, `VerseDisplay.tsx`, `app/page.tsx`

## Acceptance Criteria
- [ ] No results message shown
- [ ] Rate limit / network errors surface briefly

## Dependencies
None

---

# TASK-010

## Title
Extract hooks from `app/page.tsx`

## Category
Refactor

## Priority
Medium

## Status
Not Started

## Problem
Page accumulates too many concerns.

## Goal
Smaller page; reusable hooks.

## Files Likely Affected
- `app/page.tsx`, new `src/hooks/*`

## Acceptance Criteria
- [ ] Behavior unchanged
- [ ] Page line count reduced meaningfully

## Dependencies
Prefer after TASK-003–005 to avoid merge pain

---

## Shorter Lists

See also:
- [short-term-tasks.md](short-term-tasks.md)
- [medium-term-tasks.md](medium-term-tasks.md)
- [long-term-tasks.md](long-term-tasks.md)
