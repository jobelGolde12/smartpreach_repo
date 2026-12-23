# Hero image: recomposition

The first hero put a 330px cut-out beside a 108px headline. At 1440 the image was 28% of the
content width and read as a decoration parked in the upper right. This pass makes it one of the
two subjects of the hero without changing the visual language (warm canvas, navy ink, one blue
accent, uppercase editorial type).

## What changed and why
- **Shared grid cell instead of absolute placement.** The headline and the cut-out now occupy the
  same cell of `.heroStage`. The taller item sets the row height, so the image sizes the hero
  honestly and can never bleed into the support row.
- **Scale.** Desktop 28% → 45% of the content width (330px → 490px at 1440, 402px → 604px tall).
  Mobile 58% → 82% capped at 22rem (207px → 276px at 390).
- **Controlled overlap.** The cut-out is flush to the right margin and its lower-left mass tucks
  under the last word of the headline. The headline is layered above the image (`z-index`), so no
  glyph is ever hidden; the die-cut edge rides over the type, not through it.
- **Rotation.** Desktop tilt flipped to -3.5deg so the box rotates its clear corner into the
  headline instead of its object. Mobile stays at 3deg.
- **Negative space.** The image now hangs below the headline's baseline, which is what makes the
  type block feel composed around it rather than stacked above a picture.

## Image quality
Source master is 895×1120 RGBA with no transparent padding (alpha bbox 0,0→872,1120). At the new
desktop size the image renders at 490 CSS px, so the 895px file is 1.8× at 1× density and 93% of
native at 2× density: sharp, and it never renders larger because the hero is capped at 76rem.
No regeneration was needed, and no upscaled file was created.

## Tasks
- [ ] Measure the current headline and image boxes at 1920–320px
- [ ] Decide the new composition (shared cell, flush right, type above image)
- [ ] Rebuild `.heroStage` at desktop
- [ ] Rebuild the mobile composition
- [ ] Confirm required image dimensions against the master file
- [ ] Verify no word is covered at every breakpoint
- [ ] Verify no horizontal overflow at every breakpoint
- [ ] Verify the image stays sharp at 1440 and 1920
