# Performance Improvements

**Status:** Active  
**Last Reviewed:** 2026-08-29  

1. Debounce search if typeahead added.  
2. Cache verse GET responses (short TTL) at edge or in-memory.  
3. Avoid re-fetching chapter when navigating verses within same chapter if possible.  
4. Code-split settings page (already separate route).  
5. FTS5 if local search becomes primary.
