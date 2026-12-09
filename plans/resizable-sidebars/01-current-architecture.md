# 01 — Current architecture

## Planning tasks
- [x] Read README references, AGENTS.md, package.json, configs, tasks/
- [x] Check git status, branches and log
- [x] Locate shell, header, sidebars, centre, mobile nav, state and styles
- [x] Record ownership of width, visibility and responsiveness

## Stack
Next.js 16.1.1 (App Router), React 19.2.3, TypeScript 5, Tailwind CSS 4 (`@tailwindcss/postcss`), lucide-react, Turso (`@libsql/client`), npm, Vitest 4 (`environment: 'node'`). No UI component library.

`AGENTS.md` rules that matter to implementers: never read `.env*`, `node_modules/`, `.next/`, `.git/`; it also asks agents to read Next docs inside `node_modules` before writing code, which conflicts with the previous rule. Ask the owner which applies.

## Files
| File | Purpose / responsibility | Relevant state and layout | Future change |
|---|---|---|---|
| `app/layout.tsx` | Root, providers, skip link, pre-paint theme script | none for sidebars | Optional (F11) |
| `app/page.tsx` | `Home`: header, workspace, mobile open state wiring | calls `useSidebarState`; flex row `ref={workspaceRef} style={workspaceStyle}`; renders both handles | F07 |
| `src/hooks/useSidebarState.ts` | Single controller | widths, collapsed, previousWidth, drag, keyboard, persistence, ResizeObserver, drawer open flags | F01, F05, F09, F10, F16 |
| `src/lib/sidebarLayout.ts` | Pure constants and maths | bounds, fit, resize, restore, parse | Possibly F10, F15 |
| `src/components/LeftSidebar.tsx` | Menu, sub-views, rail | local `currentView`, `navViewState` | F02, F06, F08 |
| `src/components/VerseSidebar.tsx` | Library tabs, results, rail | local `activeTab`, fetched lists | F02, F06, F08 |
| `src/components/VerseDisplay.tsx` | Centre content | window `keydown` for arrows | F01, F04 |
| `app/globals.css` | Handle, rail, drag and container-query CSS | `.smartpreach-sidebar-panel`, `.sidebar-resize-handle` | F03, F12, F14 |
| `src/hooks/useKeyboardShortcuts.ts` | Global shortcuts | `alt+Arrow` history | F01 (check only) |
| `src/components/MobileBottomNavigation.tsx` | Mobile tabs (`lg:hidden`) | drives drawers via `handleBottomTab` | none |
| `BibleNavigatorContent`, `SermonOutline`, `PlaylistPanel`, `SettingsPanel` | Left sub-views | local state | indirectly F06 |
| `CollectionsPanel.tsx` | Library tab | local state | indirectly F06 |
| `__tests__/sidebarLayout.test.ts` | 14 maths tests | — | extend |
| `__tests__/sidebarIntegration.test.ts` | 4 source-string checks | — | replace/extend (F13) |

## Ownership
| Element | Rendered by | State | Width | Visibility | Responsive | Contains |
|---|---|---|---|---|---|---|
| Left sidebar | `Home` | hook + local view | `--left-sidebar-width` | hook `leftSidebarOpen` (mobile), `leftPanel.collapsed` (desktop) | Tailwind `lg`, container query | four sub-views |
| Right sidebar | `Home` | hook + local tab | `--right-sidebar-width` | `rightSidebarOpen`, `rightPanel.collapsed` | same | tabs, CollectionsPanel |
| Centre | `Home` | `Home` | flex remainder | always | viewport variants only | history bar, VerseDisplay |
| Header | `Home` | `Home` | full | always | `sm`/`lg`/`xl` | SearchBar, selectors, menu |
| Handles | `Home` (hook props) | hook | 12px, net 0 | `hidden lg:block` | `lg` | — |

Dependants: `Home` is the only consumer of the hook. Routing is irrelevant apart from the `?view=` deep link. `PreferencesProvider` does not hold panel sizes. `/settings` has its own `SettingsSidebar` with separate storage.
