# Scalability Improvements

**Status:** Active  
**Last Reviewed:** 2026-08-29  

1. Distributed rate limiting.  
2. CDN/edge caching for public verse GETs (careful with personalization).  
3. Read replicas if Turso usage grows.  
4. Avoid storing full sermon text logs if volume high.  
5. Horizontal instances require sticky-less design (already mostly stateless).
