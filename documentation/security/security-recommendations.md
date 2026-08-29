# Security Recommendations

**Status:** Active  
**Last Reviewed:** 2026-08-29  

1. Add `.env.example` without secrets (TASK-001).  
2. Tighten CSP script-src when theme bootstrap allows nonces.  
3. Move rate limits to Redis/Upstash for multi-instance.  
4. Monitor abuse on `/api/translate` and `/api/ai-suggestions`.  
5. Keep Ollama bound to localhost.  
6. Add dependency scanning in CI.  
7. Avoid reflecting unsanitized user content as HTML (currently text nodes — keep it that way).
