# Welcome page UI/UX enhancement

Date: 2026-12-23. Branch: `add/welcome-page`. Route: `/welcome`.
The product is **SmartPreach**. LocalBridge is the development plugin, not a brand on the page.
Earlier notes live in `plans/welcome-page/` and still apply unless this file says otherwise.

## Current page
Next 16.1.1 App Router, React 19.2.3, Tailwind 4, CSS modules, Geist, lucide-react (already installed).
Sections: header, hero with cut-out still life, capability ticker, verse reveal, live search demo,
pulpit-to-screen scroll sequence, preparation list, keyboard shortcuts, closing CTA, footer.
The art direction is already deliberate (warm paper, ink, one blue, serif for scripture). Keep it.

Baseline before changes: build passes, 111 unit tests pass, ESLint is clean on the welcome files.
Repo-wide lint fails only on generated files in `playwright-report/`.

## Problems found
1. No navigation below 768px: section links disappear.
2. Header scrolls away; no sense of position on a long page.
3. The ticker moves for more than five seconds with no pause control (WCAG 2.2.2).
4. The hero does not say who the product is for.
5. Preparation list is hard to scan: no icons.
6. Footer offers one link.
7. `page.tsx` holds most sections in one component.

## Design direction
- Colour: existing tokens in `welcome.module.css` (ink, soft, line, canvas, tint, screen, solid, accent),
  light and dark. No new hues, gradients, glass or glow. Blur only behind the scrolled header.
- Type: Geist for UI, system serif for scripture. No new font download.
- Spacing: 76rem max width, `--gutter`, existing section rhythm. 44px minimum touch targets.

## Components (`src/components/welcome/`)
- New: `MotionRoot`, `Reveal`, `WelcomeNavbar`, `HeroSection`, `CapabilityTicker`,
  `FeatureSection`, `ShortcutsSection`, `CtaSection`, `WelcomeFooter`
- Keep: `VerseConsole`, `VerseReveal`, `SpokenReference`, `PulpitToScreen`, `verses.ts`
- `page.tsx` stays a server component and only composes sections.

## Motion
- `motion` with `LazyMotion` + `m` + `domAnimation` to limit bundle size.
- Uses: section reveals, staggered feature rows, mobile menu, hero image parallax, reading progress bar.
- Content is never hidden in server HTML; a reveal hides only what is still below the fold.
- Reduced motion: no parallax, reveals or progress animation; ticker is static.
- Existing hero CSS entrance and scroll sequence stay.

## Images and video
- Keep the existing hero cut-out (made for this page, `12-image-art-direction.md`).
- No new stock imagery. No video: the Mixkit Bible clips checked are licensed for personal use only.
  A clip of the church's own services would be the better addition later.

## Dependencies
- Add `motion`.
- Do not add Lenis: the page relies on native sticky scrolling and anchor links; CSS smooth
  scrolling (only when motion is allowed) covers the need.
- No GSAP or component kits.

## Responsive
Test 320, 375, 390, 414, 768, 1024, 1280, 1440, 1920, 2560. Menu button below 768px.
No horizontal overflow. Anchored sections clear the sticky header.

## Accessibility
One `h1`, ordered headings, menu button with `aria-expanded` and Escape to close, `aria-current`
on the active section link, pause button for the ticker, visible focus, decorative icons hidden.

## Performance
Static prerender stays. Client components only where there is interaction. Transform and opacity only.

## Phases
1. Install `motion`, add `MotionRoot` and `Reveal`.
2. Navbar and hero.
3. Ticker, features, shortcuts, CTA, footer.
4. Verify.

## Testing checklist
- [x] `npm run lint` (0 errors, 5 older warnings), `npm run build`, `npm test` (111 passed)
- [x] Playwright (Chromium): first visit redirect, overflow at every width, mobile menu, ticker pause,
      reduced motion, server HTML hides nothing for reveals
- [x] Look at light and dark on desktop and phone (screenshots in `tmp-qa/welcome-*.png`)

## Known limits
- Without JavaScript the page stays on the `app/loading.tsx` state: Next sends the content in a
  hidden block that a script swaps in. Changing that is outside the welcome page.
- Not tested in Firefox, Safari or on a real phone. Slow network and missing image not tested.
