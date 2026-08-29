# Security Issues

**Status:** Active  
**Last Reviewed:** 2026-08-29  

Code-level review only. No secret values were read from `.env` files.

---

## Confirmed / Observable

### CSP Allows `unsafe-inline` and `unsafe-eval` for Scripts

**Location:** `next.config.ts` Content-Security-Policy  
**Severity:** Medium  
**Problem:** Broad script-src weakens XSS mitigation.  
**Recommendation:** Tighten when possible; prefer nonces/hashes for any required inline scripts (theme FOUC script is a candidate).

### In-Memory Rate Limiting Only

**Location:** `src/lib/security.ts`  
**Severity:** Medium in multi-instance deployments  
**Problem:** Attackers can distribute load; limits reset on restart.  
**Recommendation:** External store for production.

### No Authentication on API Routes

**Location:** All `app/api/*`  
**Severity:** Low–Medium for public preaching tool  
**Problem:** Anyone can hit verses/translate/ai endpoints subject to rate limits.  
**Recommendation:** Acceptable for public read-oriented MVP; add auth or stricter limits if abuse appears. POST save endpoint could be restricted.

### Translation & AI Proxy Open to Clients

**Location:** `/api/translate`, `/api/ai-suggestions`  
**Severity:** Low–Medium  
**Problem:** Can be used as free proxy for third-party APIs (MyMemory / Ollama).  
**Recommendation:** Keep rate limits tight; captcha or auth if abused.

---

## Positive Findings

- Input sanitization and length limits on queries.
- Query character allowlist for verse searches.
- Security headers: X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy.
- `poweredByHeader: false`.
- Secrets via env (not hardcoded in source).
- `.env*` gitignored.

---

## Needs Verification

- Whether `initializeDatabase` or any admin path is exposed without protection.
- Exact Ollama URL configuration (localhost-only is safer than public).

---

## Related

- [Security Overview](../security/security-overview.md)
- [Security Recommendations](../security/security-recommendations.md)
