# 18 — Risk analysis

## Planning tasks
- [x] Assess risks of the fixes and of the current code

S = severity, L = likelihood (H/M/L).

| Risk | S | L | Files | Mitigation | Validation |
|---|---|---|---|---|---|
| Preacher changes verse by accident while resizing with keys (F01) | H | H | hook, VerseDisplay | T01 first | arrow on handle leaves verse unchanged |
| Centre controls clipped (F04) | H | M | VerseDisplay, page | container variants | 1024px, both panels default and max |
| Containment breaks fullscreen overlay | H | M | VerseDisplay | do not contain the overlay's ancestor | fullscreen check |
| Moving handle breaks drag feel or centre clicks (F03) | M | M | globals.css | shift only the left handle | drag, scroll, click near edge |
| Keeping content mounted causes stale or focusable hidden UI (F06) | M | M | sidebars | `hidden`, test tab order | keyboard pass |
| Capture-loss handling reverts a valid drag (F09) | H | M | hook | commit on up before handling loss | mouse, touch drags persist |
| Raising menu z-index covers dialogs (F07) | M | L | page | stay below z-70 dialogs and the shortcut modal (check its z) | open each overlay |
| Arrow guard disables verse navigation | M | L | VerseDisplay | guard only on `defaultPrevented` | arrows with body focus |
| CSS and JS constants drift | M | M | CSS, lib | change together | review |
| Unlayered CSS overrides Tailwind utilities | M | M | globals.css | check computed styles | devtools |
| Mobile drawers regress | H | L | sidebars, CSS | scope desktop rules to ≥1024 | 320–820 pass |
| Saved layouts lost | M | L | hook | keep keys | reload test |
| String-matching tests give false confidence or break on refactor | M | H | tests | T14 | behaviour tests |
| Merging to `main` brings the other work on this branch too (F17) | H | M | repo | owner chooses merge vs. isolated port | diff review |
| Browser, touch, nested scroll, sticky header differences | M | M | several | matrix in 12 and 13 | manual |
