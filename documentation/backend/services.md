# Services

**Status:** Active  
**Last Reviewed:** 2026-08-29  

| Service module | Role |
|----------------|------|
| `bibleApi.ts` | External + keyword map verse retrieval |
| `bibleData.ts` | Static book metadata |
| `turso.ts` | DB client + schema init + local search |
| `serverActions.ts` | Verse save, recent, favorites, search log |
| `security.ts` | Sanitize, validate, rate limit, IP |

No formal service layer classes — functional modules.

---

## Related

- [Backend Architecture](backend-architecture.md)
