# Backend Architecture

**Status:** Active  
**Last Reviewed:** 2026-08-29  

- Next.js Route Handlers for HTTP APIs.
- Server Actions for DB mutations/queries used from server context.
- No separate Express/Fastify service.
- Stateless request handling except in-memory rate limit Map and Turso remote state.

**Auth:** None.  
**Sessions:** None.  
**Error handling:** try/catch with JSON error bodies; translate/AI prefer 200 + fallback payload.

---

## Related

- [API Documentation](api-documentation.md)
- [Services](services.md)
- [Error Handling](error-handling.md)
