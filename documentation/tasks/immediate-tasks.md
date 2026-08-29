# Immediate Development Priorities

**Status:** Active  
**Last Reviewed:** 2026-08-29  

---

## 1. Add `.env.example` and Fix README Onboarding ✅ DONE

**Priority:** Critical  
**Task ID:** TASK-001  

**Why now:** README instructs `cp .env.example .env` but the file is missing; new developers fail setup.

**Implementation summary:** Create `.env.example` with:

```
TURSO_DATABASE_URL=file:local.db
TURSO_AUTH_TOKEN=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
# Optional Ollama (AI suggestions)
# OLLAMA_URL=http://localhost:11434
# OLLAMA_MODEL=llama3.2
```

Update README if variable names differ from `ai-suggestions` implementation.

**Expected result:** Fresh clone can configure env without guessing.

---

## 2. Verify and Guarantee Database Initialization

**Priority:** Critical  
**Task ID:** TASK-002  

**Why now:** Schema only exists if `initializeDatabase()` runs; call path needs confirmation.

**Implementation summary:** Grep for call sites; if missing, invoke once from a server entry (e.g. first API request guard or instrumentation). Log clear errors.

**Expected result:** Tables exist on first use of local or Turso DB.

---

## 3. Surface Recent Verses and Favorites in UI ✅ DONE

**Priority:** High  
**Task ID:** TASK-003  

**Why now:** Backend complete; product incomplete.

**Implementation summary:** List recent via `getRecentVerses` in left or right sidebar; star control on VerseDisplay calling add/remove favorites; favorites list view.

**Expected result:** Operator can re-open last verses and mark favorites without re-searching.

---

## 4. Fix Bible Navigator Back Button Coordination

**Priority:** High  
**Task ID:** TASK-004  

**Why now:** Documented in TODO.md; live UX friction.

**Implementation summary:** Finish `onViewStateChange` (or equivalent) so LeftSidebar only shows “Back to Menu” at books level; content owns deeper backs.

**Expected result:** Single clear back affordance at each depth.

---

## 5. Persist Display Preferences (Font Size + Language)

**Priority:** High  
**Task ID:** TASK-005  

**Why now:** Settings UI exists but does not affect display durably.

**Implementation summary:** Preferences context + localStorage; VerseDisplay reads font size token; language default from storage.

**Expected result:** Refresh keeps preferred size and language.

---

## Related Full Task Specs

See [backlog.md](backlog.md) for detailed TASK-* entries with acceptance criteria.
