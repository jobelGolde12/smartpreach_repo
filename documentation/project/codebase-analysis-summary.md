# Codebase Analysis Summary

**Status:** Active  
**Last Reviewed:** 2026-08-29  
**Based On:** Full inspection of the SmartPreach repository  

---

## Strengths

- Clear product focus: fast verse display for preaching.  
- Modern stack (Next 16, React 19, Tailwind 4, TypeScript strict).  
- Lean dependency set.  
- Security headers + input sanitization + rate limiting present early.  
- Soft-fail design for translate and AI keeps core path usable.  
- Responsive layout with dedicated mobile navigation.  
- Fullscreen and keyboard shortcuts support live presentation.  
- Turso schema for history/favorites already designed.  
- Small codebase (~2.7k lines app TS/TSX) — easy to navigate.

---

## Weaknesses

- No automated tests or CI.  
- Missing `.env.example` despite README instructions.  
- Settings mostly non-persistent; font size not wired to display.  
- Favorites/recent backend without complete UI.  
- Search debounce documented but not implemented.  
- Possible dual back-button UX in Bible Navigator.  
- In-memory rate limiter not multi-instance safe.  
- Heavy client components; page.tsx accumulates concerns.  
- External API dependency for most verse content.  
- Package name typo (`smartspreach`).  
- No formal DB migrations.

---

## Critical Issues

1. DB initialization path reliability (**Needs Verification** / treat as critical until proven).  
2. Onboarding broken without `.env.example`.  
3. Incomplete use of persistence features operators would expect (favorites/recent).  

---

## Highest Priority Improvements

1. TASK-001 `.env.example`  
2. TASK-002 DB init guarantee  
3. TASK-003 Favorites + recent UI  
4. TASK-004 Navigator back UX  
5. TASK-005 Preference persistence  
6. Tests + CI (TASK-007, TASK-008)

---

## Missing Features (Most Valuable)

- Favorites UI  
- Recent verses UI  
- Durable preferences  
- Offline Bible corpus  
- Debounced/documented search consistency  
- Notes (placeholder only)

---

## Technical Debt (Most Important)

- Large page and VerseDisplay components  
- No migrations  
- Duplicated topical verse data  
- Zero test coverage  
- Rate limiter scalability

---

## Recommended Development Direction

Stabilize the **live preaching loop** and finish half-built persistence before expanding product scope. Add minimal quality gates (env template, tests, CI). Then improve offline reliability and operator UX. Defer auth, multi-tenant, and large AI features until the core is trustworthy in a service context.

---

## Related

- [Overview](overview.md)  
- [Implementation Roadmap](../implementation/implementation-roadmap.md)  
- [Immediate Tasks](../tasks/immediate-tasks.md)  
- [Known Issues](../fixes/known-issues.md)
