# Missing Features

**Status:** Active  
**Last Reviewed:** 2026-08-29  

Recommendations are grounded in existing UI placeholders, schema, README claims, and typical needs of a preaching display app.

---

## 1. Search Debounce

**Why needed:** README advertises 300ms debounced search; `SearchBar` fires only on submit today, but if live-as-you-type is added later, debounce is required. Even on submit-only, rapid resubmits benefit from client throttling.

**User benefit:** Smoother typing experience; fewer API hits.

**Technical approach:** `useDeferredValue` or custom debounce in SearchBar / parent before calling API.

**Files likely affected:** `SearchBar.tsx`, `app/page.tsx`

**Complexity:** Low | **Priority:** Medium

---

## 2. Favorites UI

**Why needed:** Table + server actions exist; no clear star/list UI on VerseDisplay or sidebar.

**User benefit:** Quick recall of sermon-critical verses during service.

**Technical approach:** Heart toggle calling `addToFavorites`/`removeFromFavorites`; list in sidebar or dedicated view using `getFavorites`.

**DB impact:** Existing `favorites` table.

**Complexity:** Medium | **Priority:** High

---

## 3. Recent Verses Panel

**Why needed:** `getRecentVerses` exists; not prominently surfaced.

**User benefit:** Re-display last used verses without re-search.

**Approach:** Sidebar section or home empty-state list.

**Complexity:** Low–Medium | **Priority:** High

---

## 4. Persistent Settings

**Why needed:** Font size, volume, notification toggles are local state on settings page only.

**User benefit:** Preferences survive refresh; font size should control VerseDisplay.

**Approach:** localStorage and/or DB user prefs table; context provider shared with VerseDisplay.

**Complexity:** Medium | **Priority:** High

---

## 5. Notes Feature

**Why needed:** Menu item labeled “Coming soon”.

**User benefit:** Attach sermon notes to a verse/session.

**Approach:** New table `notes`; editor in LeftSidebar notes view; optional markdown.

**Complexity:** High | **Priority:** Medium (after core stability)

---

## 6. Full Offline Bible Snapshot

**Why needed:** Live service may have unreliable network; currently depends on bible-api.com.

**User benefit:** Reliability.

**Approach:** Bundle or download KJV JSON/SQLite; prefer local lookup before network.

**Complexity:** High | **Priority:** Medium–High for production preaching use

---

## 7. Additional Bible Translations

**Why needed:** Only KJV path is hardwired (`translation=kjv`, `translation: 'kjv'`).

**User benefit:** NIV/ESV/etc. where licensing allows.

**Approach:** Parameterize translation in API + UI selector; respect license constraints.

**Complexity:** Medium | **Priority:** Medium

---

## 8. `.env.example` and Setup Docs Sync

**Why needed:** README describes env vars but file is missing; onboarding friction.

**Complexity:** Low | **Priority:** Critical for DX

---

## 9. Automated Tests & CI

**Why needed:** Zero tests; regressions risk on live preaching tool.

**Complexity:** Medium | **Priority:** High

---

## 10. Auth (Optional Future)

**Why needed:** Shared church favorites/notes across devices.

**Not required for single-operator MVP.**

**Complexity:** High | **Priority:** Low (now)

---

## Related

- [Feature Enhancements](feature-enhancements.md)
- [Future Features](future-features.md)
- [Immediate Tasks](../tasks/immediate-tasks.md)
