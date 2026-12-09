# 15 — Files to modify later

## Planning tasks
- [x] Map each finding to real paths
- [x] Record risk per file

| Path | Current purpose | Planned change (why) | Depends on | Risk |
|---|---|---|---|---|
| `src/hooks/useSidebarState.ts` | controller | stop key propagation (F01); click vs drag (F05); pointer guards (F09); cancel snapshot (F10); End (F16); ready flag (F11); breakpoint (F15) | `sidebarLayout.ts` | High |
| `src/components/VerseDisplay.tsx` | centre | respect `defaultPrevented` (F01); container variants, wrapping (F04) | — | High |
| `src/components/LeftSidebar.tsx` | left panel | rail expands (F02); keep mounted (F06); focus (F08) | hook callbacks | Medium |
| `src/components/VerseSidebar.tsx` | Library | F02, F06, F08; tab `title` | hook callbacks | Medium |
| `app/globals.css` | styles | handle position (F03), coarse pointer (F12), thresholds (F14), load transition (F11) | — | Medium |
| `app/page.tsx` | shell | menu stacking (F07); history bar wrap (F04); pass any new props | CSS | Medium |
| `src/lib/sidebarLayout.ts` | maths | helpers for T02, T07, T09 | — | Low |
| `__tests__/sidebarLayout.test.ts` | unit tests | new cases | maths | Low |
| `__tests__/sidebarIntegration.test.ts` | string checks | keep passing; replace with behaviour tests over time | T14 | Low |
| `package.json`, `package-lock.json` | dependencies | only if browser testing is approved | 17 | Low |
| `app/layout.tsx` | root | only if a pre-paint script is needed (F11) | — | Medium |
| `tasks/todo.md` | old checklist | note that this plan supersedes its "verified" claims where they differ | — | Low |

## Do not change
Database schema, API routes, `MobileBottomNavigation.tsx`, `SettingsSidebar.tsx`, storage key names, size constants (unless a measurement requires it).
