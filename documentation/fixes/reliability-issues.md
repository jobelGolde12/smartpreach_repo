# Reliability Issues

**Status:** Active  
**Last Reviewed:** 2026-08-29  

---

## External API Dependency (bible-api.com)

**Impact:** Core search fails if API is down (except keyword map + local cache hits).  
**Mitigation present:** Multi-source fallback chain.  
**Recommendation:** Bundle offline corpus for production preaching.

## Soft Failures on Translate / AI

**Impact:** Positive — original text or static suggestions keep UX alive.  
**Risk:** Users may not notice translation failed (returns original).  
**Recommendation:** Subtle “translation unavailable” indicator.

## Local DB Optional

**Impact:** If Turso client null, features degrade silently to empty arrays.  
**Recommendation:** Health indicator in settings or admin; clear logging.

## No Health Check Route

**Impact:** Harder to monitor deployment.  
**Recommendation:** Simple `/api/health` checking DB connectivity.

## Serverless Cold Starts + Rate Limit Map

**Impact:** Rate limits reset; first requests after idle may differ.  
**Recommendation:** Document; use durable limiter if needed.

---

## Related

- [Potential Bugs](potential-bugs.md)
- [Monitoring](../maintenance/monitoring.md)
