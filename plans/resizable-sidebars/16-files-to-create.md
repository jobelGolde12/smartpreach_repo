# 16 — Files that may be created later

## Planning tasks
- [x] Decide whether new source files are needed

No new application source file is required.

| Path (proposed) | Purpose | Why new | Depends on |
|---|---|---|---|
| `e2e/sidebars.spec.ts` | browser tests for F01–F08 and persistence | no existing browser-test location | approval of `@playwright/test` |
| `playwright.config.ts` | runner config | required by Playwright | same |

If these are added, make sure Vitest does not pick up `e2e/*.spec.ts` (its default pattern includes `.spec.ts`) and add Playwright output folders to `.gitignore`.

Splitting `useSidebarState.ts` (over 600 lines) into drag and persistence hooks is **not** recommended as part of these fixes.

## Future tasks
- [x] Create the two files only if D3 is approved

Created as `playwright.config.ts` and `tests/e2e/*.spec.ts` (the browser suite lives in the existing `tests/` tree).
