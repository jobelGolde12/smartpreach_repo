# Deployment Overview

**Status:** Active  
**Last Reviewed:** 2026-08-29  

No Dockerfile or platform config in repo beyond Vercel-oriented ignore and public assets.

**Likely targets:** Vercel / Node host with env vars for Turso.

**Build:** `next build` → `next start` (or platform adapter).

**CSP connect-src** must include production origins for any new APIs.
