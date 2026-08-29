# Security Overview

**Status:** Active  
**Last Reviewed:** 2026-08-29  

**Strengths:** Security headers, CSP baseline, input sanitization, query allowlist, rate limiting, secrets via env, no hardcoded tokens in source.

**Weaknesses:** Public unauthenticated APIs; in-memory rate limits; CSP `unsafe-inline`/`unsafe-eval`; proxyable translate/AI endpoints.

See [security-issues.md](../fixes/security-issues.md) and [security-recommendations.md](security-recommendations.md).
