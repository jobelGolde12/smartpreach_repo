# Implementation Roadmap

**Status:** Active  
**Last Reviewed:** 2026-08-29  

---

# Phase 1 — Critical Stability & DX

**Goal:** Reliable core preaching loop and basic developer onboarding.

Tasks:
- Add `.env.example` with documented placeholders.
- Verify/fix database initialization on startup path.
- Align README with actual search behavior (or implement debounce).
- Fix Bible Navigator dual back-button UX.
- Wire favorites and recent verses into visible UI.
- Ensure save-on-display path is consistent.

---

# Phase 2 — Preferences & Code Health

**Goal:** Persist user preferences; reduce technical debt in large components.

Tasks:
- Preferences context + localStorage for theme (already), font size, language.
- Connect font size setting to VerseDisplay.
- Extract hooks from `app/page.tsx` and split VerseDisplay concerns.
- Rename package `smartspreach` → `smartpreach` if appropriate.
- Shared topical verse data module (dedupe AI + search maps).

---

# Phase 3 — Quality Gates

**Goal:** Prevent regressions.

Tasks:
- Unit tests for `security.ts`, search orchestration, server actions (mocked DB).
- API route integration tests.
- Minimal Playwright/Cypress: search → select → fullscreen.
- GitHub Actions: install, lint, `tsc`, build.
- Optional: `npm audit` in CI.

---

# Phase 4 — UX Polish for Live Services

**Goal:** Operator confidence under pressure.

Tasks:
- Clear empty/error/loading states everywhere.
- Copy verse button; optional session “verse queue”.
- Improve mobile drawer focus management and a11y labels.
- Subtle indicators when translation/AI fallback engages.
- PWA icons and basic offline shell if desired.

---

# Phase 5 — Production Hardening & Scale

**Goal:** Deploy with confidence.

Tasks:
- Durable rate limiting if multi-instance.
- Health endpoint + basic logging/metrics.
- Schema migrations strategy.
- Offline Bible package (licensing permitting).
- Tighten CSP; review POST endpoints.
- Deployment docs (Vercel/Node) and backup notes for Turso.

---

# Phase 6 — Product Expansion (Optional)

Notes, multi-user sync, additional translations, sermon session mode — only after Phases 1–5 fundamentals.

---

## Related

- [Implementation Priorities](implementation-priorities.md)
- [Next Steps](next-steps.md)
- [Task Backlog](../tasks/backlog.md)
