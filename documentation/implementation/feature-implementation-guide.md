# Feature Implementation Guide

**Status:** Active  
**Last Reviewed:** 2026-08-29  

When adding a feature:

1. Confirm it appears in missing-features or roadmap.  
2. Prefer extending existing components over new parallel UIs.  
3. API inputs go through `sanitizeQuery` / validation.  
4. DB changes require migration plan update.  
5. Update feature-status matrix and tasks.  
6. Soft-fail external dependencies.
