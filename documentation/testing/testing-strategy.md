# Testing Strategy

**Status:** Active  
**Last Reviewed:** 2026-08-29  

1. **Unit:** security helpers, pure mappers, keyword map behavior.  
2. **Integration:** API routes with mocked fetch and mocked Turso.  
3. **E2E (smoke):** search → select → fullscreen → theme toggle.  
4. **Manual:** live preaching checklist before each release.

Prefer Vitest + React Testing Library + Playwright for Next 16 compatibility (verify at implementation time).
