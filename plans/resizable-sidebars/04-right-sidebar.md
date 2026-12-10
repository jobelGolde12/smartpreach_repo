# 04 — Right sidebar / Library (`src/components/VerseSidebar.tsx`)

## Planning tasks
- [x] Analyse header, tabs, content states, rail
- [x] Decide behaviour for each element
- [x] Record defects

## Behaviour by element
| Element | ≥300 | 260–299 | Rail (56) |
|---|---|---|---|
| "Library" heading + Network icon | shown | shown | hidden |
| Tabs Related / Collections / Saved | icon + label | icon only, `aria-label` kept | vertical icon buttons, `aria-pressed` |
| Content padding | 16px | 12px | — |
| Search result cards | reference + 2-line text | same | unmounted |
| AI suggestion cards | reference + reason wraps | same | unmounted |
| Favourites / Recent | truncate | truncate | unmounted |
| Collections panel | `min-w-0` inputs | same | unmounted |
| Loading / error / "Try again" | centred | same | unmounted |
| Empty-state explanation | shown | hidden (`.sidebar-narrow-copy`) | unmounted |
| "No saved verses yet" | both lines | both lines wrap | unmounted |

Tabs lack a `title` while icon-only: sighted mouse users get no tooltip. `tasks/plan.md` said they would have one. Add it (part of T10).

## Required changes
- **F02:** rail icon must set the tab and expand.
- **F06:** keep content mounted. Fetch effects live in `VerseSidebar` itself, so data survives; `CollectionsPanel` selection does not.
- **F08:** focus handoff.
- **F14:** use thresholds that account for the 1px border, and decide whether phone drawers should keep labels (scope the compact rules to `min-width: 1024px`, recommended).

## Adjacent
A1 (double empty state) is outside this feature.

## Future tasks
- [x] T03 rail activation (rail tab sets the tab and expands)
- [x] T05 preserve content
- [x] T08 focus handoff
- [x] T10 tab tooltips and thresholds
