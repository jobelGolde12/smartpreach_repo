# 00 — Overview and findings register

## Planning tasks
- [x] Compare the request with the repository as it is
- [x] Confirm scope with the owner ("audit and improve")
- [x] Record every finding with an ID, priority and evidence level

## Situation
The feature requested (resizable, collapsible, restorable sidebars) **already exists** on `feature/powerpoint-preaching` (commit `0d893b3`). It is not on `main`, `origin/main` or `improve-site`, which still contain the older `src/hooks/useResizableSidebar.ts`. This package plans the **hardening** of the existing feature, not a rebuild.

Earlier records: `tasks/plan.md` (design) and `tasks/todo.md` (all items ticked, including browser checks). Those browser checks were **not** re-run for this audit.

## Layout
```text
┌──────────────────────────── HEADER (h-14) ───────────────────────────┐
├──────────────┬─┬──────────────────────────────┬─┬────────────────────┤
│ LEFT         │‖│ MAIN (flex-1, min-w-0)       │‖│ RIGHT "Library"    │
│ 220–480      │ │ reserve: 360                 │ │ 260–480            │
│ default 320  │ │                              │ │ default 320        │
│ collapsed 56 │ │                              │ │ collapsed 56       │
└──────────────┴─┴──────────────────────────────┴─┴────────────────────┘
‖ = 12px separator, zero net layout width (margins -6px)
```
Below 1024px both sidebars are off-canvas drawers and the handles are hidden.

## Already present
Pointer-event resize, collapse threshold, chevron / double-click / keyboard collapse and restore, remembered width, localStorage persistence, viewport fitting, container queries, ARIA separator, requestAnimationFrame updates, 18 sidebar tests.

## Baseline measured 2026-12-09
| Check | Result |
|---|---|
| `npm test` | 110/110 pass, 8 files |
| `npx tsc --noEmit --incremental false` | exit 0 |
| `npx eslint` on the 5 feature `.ts/.tsx` files | exit 0 |
| `npm run build` | not run |
| Browser behaviour | not tested |

## Implementation result 2026-12-10
All P0–P3 tasks are implemented. Final checks: `npm test` 111/111, `tsc` exit 0, `eslint` 0 errors on feature files, `npm run build` success, Playwright 54 total on Chromium: 53 pass, 1 flaky parallel-mode reload test (passes on retry), including 10 sidebar behaviour tests. Touch, screen-reader, other-browser, full viewport-matrix, edge-case and performance checks remain open; see `19-implementation-checklist.md`.

One planning deviation in the working tree was corrected: the left sidebar had been reduced to a fully hidden 0px panel without its rail, contrary to T03 and `08-collapse-and-restore.md`. The 56px rail with expand-on-activate icons is restored.

## Findings register
Evidence: **Code** = follows directly from reading the source. **Inferred** = geometry or CSS reasoning; confirm in a browser first. Nothing below has been reproduced in a browser.

| ID | Pri | Finding | Evidence |
|---|---|---|---|
| F01 | P0 | Arrow keys on a focused resize handle also change the verse | Code |
| F02 | P1 | Icons in a collapsed rail change hidden state; nothing visible happens | Code |
| F03 | P1 | Left handle's hit area covers the left sidebar's scrollbar | Inferred |
| F04 | P1 | Verse bottom bar and parallel view use viewport breakpoints; likely clipped when the centre is narrow | Inferred |
| F05 | P1 | A click on a divider (no drag) saves a temporarily fitted width over the preferred width | Code |
| F06 | P1 | Collapsing unmounts panel content and loses book/chapter/collection selection | Code |
| F07 | P1 | "More options" menu may be painted under the right sidebar and handle | Inferred |
| F08 | P2 | Keyboard focus is lost after using a collapse/expand chevron | Code |
| F09 | P2 | `pointerup`/`pointercancel` ignore `pointerId`; no `lostpointercapture`/blur handling | Code |
| F10 | P2 | Cancelling a drag begun on a collapsed panel does not restore the opposite panel's width | Code |
| F11 | P2 | Saved layout is applied after first paint, with a 200ms width animation | Code (visibility inferred) |
| F12 | P2 | 12px handle is small for touch screens ≥1024px | Code |
| F13 | P2 | No behavioural tests for the hook or components | Code |
| F14 | P3 | Container thresholds act 1px early (panel border); phone drawers ≤340px hide Library tab labels | Inferred |
| F15 | P3 | JS breakpoint is 1024px, Tailwind `lg` is 64rem; they differ if browser default font size changes | Inferred |
| F16 | P3 | `End` key (jump to maximum) is not handled | Code |
| F17 | Release | Feature is not on `main` | Git |

### Adjacent issues (outside this feature, owner decides)
- A1: Library "Related" tab can render two empty states together on a fresh account (`VerseSidebar.tsx`).
- A2: `/?view=notes` selects a left view that renders nothing (`app/page.tsx`, `LeftSidebar.tsx`).
- A3: Closed mobile drawers are only translated off-screen, so their controls stay focusable.
- A4: CI uses Node 20 while `package.json` asks for 24.x, and CI runs only for `main`.

## Non-goals
Rewriting the shell in CSS Grid, new state library, database or API changes, resizing the `/settings` sidebar or presentation pages, redesigning mobile.
