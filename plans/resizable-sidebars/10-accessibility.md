# 10 — Accessibility

## Planning tasks
- [x] Review separator semantics, labels, keys and focus
- [x] Review rails, tabs and drawers

## In place
Focusable `role="separator"`, `aria-orientation="vertical"`, `aria-controls`, min/max/now/valuetext, distinct labels, global `:focus-visible` outline, labelled chevrons and rail buttons, reduced-motion rule.

## Gaps
| ID | Gap | Fix |
|---|---|---|
| F01 | Handle keys trigger verse navigation | see 07 |
| F08 | Chevron is replaced on toggle, focus goes to body | focus the replacement, only if focus was inside the header |
| F02 | Rail buttons announce an action with no visible result | expand on activation |
| F06 | — | hidden content must use `display:none` so it leaves the tab order |
| F12 | 12px target | about 24px under `pointer: coarse` |
| F16 | No `End` | add |
| — | Icon-only tabs have no tooltip | add `title` |

Adjacent: A3 (off-screen drawers focusable); Library tablist has no arrow-key navigation.

## Open verification
- [ ] Screen reader pass (NVDA or VoiceOver) on both handles
- [ ] Keyboard-only pass: tab order, focus visibility, collapse and restore
- [ ] Check handle hover/focus contrast in both themes
