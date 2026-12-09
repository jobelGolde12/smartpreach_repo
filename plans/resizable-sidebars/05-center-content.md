# 05 — Centre content

## Planning tasks
- [x] Inspect `main#main-content` and `VerseDisplay`
- [x] Work through each sidebar combination
- [x] Estimate the real minimum width

## Response
The centre is `flex-1 min-w-0`: it gains or loses exactly what the sidebars give or take. `getMaxSidebarWidth` and `fitSidebarWidths` keep it ≥360.

| Case (workspace W) | Centre |
|---|---|
| Left or right grows / shrinks | W − left − right |
| Both grow | never below 360 |
| One collapsed | W − 56 − other |
| Both collapsed | W − 112 |

## The problem (F04, estimated)
`VerseDisplay` pads `lg:p-10` (80px total) on desktop viewports. At a 360px centre only about 280px is usable. The bottom bar holds Previous, four 28px icon buttons, language chip, dot, reference and Next; text labels are shown because `sm:` tests the **viewport**. Estimated need: about 460px, so about 540px of centre. With default widths at a 1024px viewport the centre is about 369–384px, so Next is probably cut off (the container clips).

The parallel view (`grid lg:grid-cols-2`) also splits by viewport, giving two very narrow columns. The history bar in `app/page.tsx` has no wrapping.

## Decision
Make the centre respond to **its own width**: mark `main` as a Tailwind 4 container (`@container`) and replace `sm:`/`lg:` in the bottom bar, padding and parallel grid with container variants; allow the bar to wrap.
Reason: raising the 360px reserve to about 540 would not fit two 320px defaults at 1024px.
Note: the fullscreen overlay inside `VerseDisplay` is `fixed`. Container containment can change what `fixed` is relative to, so put the container on the inner non-modal wrapper, not on `main`, or render the overlay outside it. Verify fullscreen after the change.

## Preventing overflow
`min-w-0` on flex children, wrapping for the bar, one column for parallel view below about 640px of centre, no page-level horizontal scroll.

## Open verification
- [ ] Measure the bar's real width in a browser at 1024, 1100, 1180
- [ ] Confirm fullscreen still covers the viewport after any containment change
