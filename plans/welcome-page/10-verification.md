# Verification
- [x] `npx tsc --noEmit`
- [x] ESLint on changed files
- [x] `npm test`
- [x] `npm run build`
- [x] Browser: 320, 375, 390, 430, 768, 1024, 1280, 1440, 1920
- [x] Light, dark, reduced motion, keyboard

## Results (2026-12-10)
- tsc clean; ESLint clean on new and changed files; 111/111 tests; production build prerenders `/welcome`
- Chromium on the production build: no horizontal overflow at all nine widths; no text under 4.5:1 (light and dark, reduced-motion layout); focus order and rings correct; no console errors
- Pinned sequence needs width 1024px+ and height 704px+; otherwise the stacked layout shows
- Visual review used screenshots from a scratch copy of the page

## Editorial pass (plans 11–12)
- `npx tsc --noEmit` clean; ESLint clean on `app/welcome/page.tsx` and the welcome components
- Production build prerenders `/welcome`; `welcome.spec.ts` first-visit test passes
- Chromium at 1440, 1024, 768, 767, 640, 430, 390, 360 and 320: no horizontal overflow, no console errors; headline stays on four lines, falling back to 68px from 640 to 767
- Cut-out checked over the headline at 1440/1024/768 and in flow at 767/430/390/320; alt text present, `aria-hidden` on the duplicate ticker list
- Dark mode and reduced motion (ticker animation `none`, sticker animation `none`) checked
- Fixed during QA: the hero's `.stage` class collided with the pinned section's sticky stage

## Not verified
- A real phone, Safari, Firefox, a screen reader
- The existing Playwright suite (it writes searches to the Turso database)
- `npm run lint` over the whole repo already reported many problems before this work, largely in generated folders
