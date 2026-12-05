# 02 – Multi-Translation Support + Parallel View

## Title & Executive Summary

**Multi-Translation Support with Parallel View** expands Smart Preach beyond the current KJV-centric model (plus ad-hoc Tagalog translation). Pastors and congregations often prefer modern translations (ESV, NIV, NLT, etc.) or want to show two translations side-by-side for clarity. This feature adds selectable primary/secondary translations, a clean parallel display mode, and proper licensing-aware data sources while preserving the existing Tagalog convenience path.

**Problem solved:** Limited to KJV + machine Tagalog; no side-by-side comparison; no user preference for preferred translation.

## User Story & Acceptance Criteria

**User Story**  
As a pastor, I want to choose my preferred Bible translation and optionally display a second translation in parallel so that the congregation can follow in the version they use most.

**Acceptance Criteria**
- [ ] User can select a primary translation from a curated list (KJV, WEB, and at least two additional public-domain or properly licensed sources).
- [ ] Selected translation persists across sessions (localStorage + optional Turso user prefs).
- [ ] Parallel mode shows two translations of the same reference side-by-side (or stacked on mobile).
- [ ] Verse navigation (next/prev, Bible navigator) stays in sync across both translations.
- [ ] Search results indicate which translation they belong to; switching translation re-fetches or re-maps the current reference.
- [ ] Settings page exposes translation preferences and parallel-mode toggle.
- [ ] Fallback to KJV (or offline cache) when a translation is unavailable.
- [ ] Clear attribution / license notice for each translation source.
- [ ] Existing Tagalog translation path continues to work as an overlay or secondary language option.

## Technical Architecture & Strategy

### Target files / directories
- `src/lib/bibleApi.ts` – multi-translation fetch layer
- `src/lib/translations.ts` (new) – registry of available translations, endpoints, licenses
- `src/components/VerseDisplay.tsx` – parallel layout
- `src/components/TranslationSelector.tsx` (new)
- `app/settings/page.tsx` – preference UI
- `app/api/verses/route.ts` – accept `translation` query param
- `src/lib/turso.ts` / `serverActions.ts` – store preferred translation per device/session
- Schema: add `translation` already present; optionally `user_preferences` table

### Required APIs / schema / integrations
- bible-api.com already supports multiple translations via `?translation=` (verify coverage).
- Additional public-domain sources (World English Bible, etc.) or licensed APIs with keys.
- Keep MyMemory path for Tagalog (or expand language list carefully).
- DB: `verses.translation` already exists; ensure unique constraint is `(reference, translation)`.

### Component breakdown
- **Frontend:** TranslationSelector dropdown, ParallelVerseLayout inside VerseDisplay.
- **Backend:** `/api/verses` accepts `translation` & `parallel`; server actions save preference.
- **State:** `selectedTranslation`, `secondaryTranslation`, `parallelMode` lifted to page or context.
- **Data:** Translation registry with metadata (abbr, name, license, apiPath).

## Step-by-Step Implementation Guide

1. Create `src/lib/translations.ts` with a typed registry (id, name, abbreviation, license, fetchStrategy).
2. Extend `bibleApi.ts` functions (`getVerse`, `searchByKeyword`, etc.) to accept `translation` parameter and route correctly.
3. Update `/api/verses/route.ts` to parse and forward `translation` (and optional `secondary`).
4. Adjust Turso schema / unique index so the same reference can exist under multiple translations.
5. Build `TranslationSelector` component; wire into header and Settings.
6. Modify `VerseDisplay` to support parallel mode: two columns on `lg+`, stacked on mobile, shared reference header.
7. Persist preferences via localStorage and optional `saveUserPreference` server action.
8. Ensure next/previous verse and Bible navigator re-fetch both translations when parallel is active.
9. Add license footer / tooltip for non-KJV sources.
10. Write tests for missing translation fallback and for offline + multi-translation interaction (with Feature 01).

## Potential Risks & Mitigation

| Risk | Mitigation |
|------|------------|
| Licensing / copyright of modern translations | Prefer public-domain (KJV, WEB, ASV) first; gated licensed APIs behind env keys and ToS compliance. |
| API rate limits when fetching two translations | Cache aggressively; debounce; prefer offline corpus where available. |
| Layout complexity on small screens | Stack vertically; allow user to hide secondary translation. |
| Inconsistent verse numbering across translations | Document known differences; show warning when verse counts diverge. |
| Migration of existing favorites | Keep original translation; offer “re-save in preferred translation” helper. |
