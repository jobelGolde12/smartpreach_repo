# Mobile and touch

Hover does not exist on a phone, so the reveal is not forced onto hover devices only.

## Touch
- `pointerType === 'touch'` ignores the hover handlers entirely.
- A tap (`pointerdown`) places the reveal at the finger and holds it there; a second tap moves it.
  Radius jumps to the full reveal size, because a tap has no travel to sweep.
- The instruction above the frame switches from `Move across the frame` to `Tap to reveal`
  under `@media (hover: none)`.
- The toggle under the frame stays available, so the verse can also be opened and closed
  deliberately on a phone.

## Reduced motion
- `prefers-reduced-motion: reduce` skips pointer wiring and shows the verse revealed and static.
  The toggle is hidden because there is nothing to toggle.
- The hero cut-out's settle animation already had a reduced-motion guard and keeps it.

## Small screens
- The frame drops to a 20rem minimum height, the verse to 1.375rem with a 30ch measure, and the
  reference/version line stacks under the toggle rather than sitting on one line.

## Tasks
- [ ] Detect touch separately from hover
- [ ] Tap places and holds the reveal
- [ ] Swap the instruction text under `(hover: none)`
- [ ] Keep the toggle usable on touch
- [ ] Static reveal under reduced motion
- [ ] Check the frame and verse at 320 and 390
