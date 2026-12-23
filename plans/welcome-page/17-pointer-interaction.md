# Pointer interaction

## Direction
The mask center is computed from the pointer's own position inside the frame on every event
(`clientX - rect.left`, `clientY - rect.top`). There is no assumption about which edge the pointer
came from, so all eight entry directions behave identically. Radius is derived from the frame size,
not the entry side, so entering from a corner is not weaker than entering from an edge.

## Smoothing
- Position, radius, veil opacity and parallax each have their own target and current value.
- A single `requestAnimationFrame` loop lerps current toward target: position 0.16/frame,
  radius 0.13/frame, opacity 0.16/frame, parallax 0.10/frame.
- The loop stops once all values are within a sub-pixel threshold and snaps to the exact target,
  so no frame is spent animating nothing.
- Entering: radius grows from 0 while opacity rises, so the verse swells and fades in rather than
  popping. Leaving: radius contracts first, then the veil fades, so the exit is a retraction.

## Deliberately not used
GSAP and Motion are both absent from `package.json` (`lucide-react` is the only animation-adjacent
dependency; every existing animation on this page is CSS or a hand-written rAF loop in
`PulpitToScreen`). GSAP's `quickTo()` is a lerp against a rAF ticker, which is what this
implementation is, in about 40 lines and 0 KB. Adding a 50 KB dependency for one effect on one page
would be the dependency bloat the brief warns against, so nothing was installed. Observer was
likewise unnecessary: we do not need direction callbacks, only the pointer's local position.

## React
No `useState` on pointer movement. Events write only to refs and to CSS custom properties on the
frame; the single piece of state is the keyboard/touch toggle.

## Subtle directional response
The verse block translates by up to 6px opposite the pointer (`--px`/`--py`), applied identically
to both the ghost and the revealed copy so they stay in register. This is the only other moving
thing; the page itself does not chase the cursor.

## Tasks
- [ ] Compute local pointer coordinates from the element rect
- [ ] Lerp position, radius, opacity and parallax in one rAF loop
- [ ] Stop the loop when settled
- [ ] Animate the exit as a contraction, not a cut
- [ ] Verify entry from all eight directions
- [ ] Verify slow, fast, small, large and reversing movement
- [ ] Verify enter→immediate-exit and full-width traversal
