# API Documentation

**Status:** Active  
**Last Reviewed:** 2026-08-29  

Derived from route implementations.

---

## GET `/api/verses`

**Purpose:** Search verses by query string.  
**Authentication:** None  
**Rate limit:** 60 / minute / IP (`verses:get`)

**Request:** Query param `q` (required). Optional `type` observed in client calls (not strictly required by handler).

**Validation:** `sanitizeQuery` max 120; `isValidVerseQuery`.

**Response:** `{ verses: BibleVerse[], reference: string }`  
**Errors:** 400 missing/invalid; 429 rate; 500 internal.

**Database:** Optional local LIKE search; async `logSearch`.

**Limitations:** Depends on external API for most queries.  
**Improvements:** Debounce client-side; richer error codes; caching.

---

## POST `/api/verses`

**Purpose:** Persist displayed verses.  
**Rate limit:** 30 / minute / IP  

**Request body:** `{ reference, verses: Array<{ book_name, chapter, verse, text, ... }> }`  
**Validation:** reference sanitized; max 10 verses; numeric chapter/verse clamped.

**Response:** `{ success: true }`  
**DB:** `saveVerse` per item with ON CONFLICT update `displayed_at`.

---

## POST `/api/translate`

**Purpose:** Translate verse text.  
**Rate limit:** 20 / minute / IP  

**Request:** `{ text, targetLanguage }` — allowed `tagalog` | `english`  
**Response:** `{ translatedText }`  
**Behavior:** English returns input; Tagalog → MyMemory; failure → original text (200).

---

## POST `/api/ai-suggestions`

**Purpose:** Related verse suggestions.  
**Rate limit:** (see route — uses security helpers)  

**Request:** reference + text (sanitized).  
**Response:** `{ suggestions: { reference, reason }[] }`  
**Behavior:** Ollama then keyword/static fallbacks; always soft-fail to defaults.

---

## Related

- [Backend Architecture](backend-architecture.md)
- [Security](../security/security-overview.md)
