# Recommended Tests

**Status:** Active  
**Last Reviewed:** 2026-08-29  

- `sanitizeQuery` strips controls and truncates  
- `isValidVerseQuery` rejects short/invalid chars  
- `rateLimit` blocks after max  
- GET `/api/verses` 400 without `q`  
- GET `/api/verses` returns mapped keyword verses offline  
- `saveVerse` upsert path (mocked client)  
- SearchBar submit calls onSearch with trimmed query  
- ThemeProvider toggles class on document  

Map to TASK-007 and expand over time.
