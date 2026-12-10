# 03 — Left sidebar (`src/components/LeftSidebar.tsx`)

## Planning tasks
- [x] Locate component, parent and width mechanism
- [x] Record padding, overflow, collapse behaviour, icons, text hierarchy
- [x] Decide behaviour for each element at each width
- [x] Identify affected sub-components

## Structure
Header `h-12 px-3`; body is either the menu / sub-view or a rail of `w-9 h-9` icon buttons. Menu `p-2`, scrolls with `overflow-y-auto`.

## Behaviour by element
| Element | ≥260 | 220–259 | Rail (56) | Status |
|---|---|---|---|---|
| Item label (Bible Navigator, Sermon Outlines, Playlists / Series, Settings, Presentations) | truncate | truncate | hidden; `title` + `aria-label` | done |
| Description | truncate | hidden (container query) | hidden | done |
| Item icon | 16px | same | 36px button | done |
| Header "Menu" / view title | shown | truncate | hidden | done |
| "Back" text and view title | `hidden sm:inline` (viewport) | same | — | keep; check at 220 |
| Collapse chevron | `lg` only | same | becomes expand chevron | focus fix F08 |
| Book list | name truncates, chapter count fixed | same | unmounted | F06 |
| Chapter grid `grid-cols-5` | fits | about 34px cells (estimate) | unmounted | check |
| Outline / playlist inputs and rows | `min-w-0`, truncate | same | unmounted | done |
| Settings sub-view | scrolls | segmented controls unverified | unmounted | check |

## Required changes
- **F02:** a rail icon must expand the sidebar and open that view. Do not reuse the toggle in `handleMenuClick`, which would switch an already active view back to the menu.
- **F06:** keep the expanded subtree mounted and hide it with `hidden` while collapsed, so `BibleNavigatorContent` keeps its book and chapter.
- **F08:** move focus to the replacement chevron.

## Future tasks
- [x] T03 rail activation (rail restored; icon expands and opens its view)
- [x] T05 preserve content
- [x] T08 focus handoff
- [ ] Check Settings sub-view and chapter grid at 220px
