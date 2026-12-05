# 06 – Advanced Full-Text Search & Concordance

## Title & Executive Summary

**Advanced Full-Text Search & Concordance** upgrades the current keyword map + bible-api.com lookup into a fast, ranked, local-first search experience. Pastors can type partial phrases, find every occurrence of a word or expression, filter by testament or book, and see relevance-ranked results with surrounding context. This dramatically improves discovery during both preparation and live service.

**Problem solved:** Search is limited to a small hard-coded keyword map and remote API; no true concordance, ranking, or offline phrase search.

## User Story & Acceptance Criteria

**User Story**  
As a pastor, I want powerful, fast search across the whole Bible (including phrase and partial matches) so that I can quickly locate relevant verses even when I only remember a few words.

**Acceptance Criteria**
- [ ] Search supports whole-word, phrase (quoted), and prefix matching.
- [ ] Results are ranked by relevance (exact reference first, then phrase matches, then keyword frequency).
- [ ] User can filter results by Old/New Testament or specific book.
- [ ] Each result shows the reference plus a short context snippet with the matched term highlighted.
- [ ] Search remains responsive (< 150 ms for typical queries once offline index is ready).
- [ ] Works offline when Feature 01 cache is present.
- [ ] Search history continues to be logged; popular queries can be suggested.
- [ ] Clear “no results” state with spelling suggestions where feasible.
- [ ] Existing reference parsing (e.g. “Jn 3:16”) continues to short-circuit to direct lookup.

## Technical Architecture & Strategy

### Target files / directories
- `src/lib/search/` (new) – indexing and query engine
- `src/lib/bibleApi.ts` – integrate ranked search
- `src/lib/offlineBible.ts` (from Feature 01) – feed the index
- `src/components/SearchBar.tsx` – richer results UI
- `src/components/SearchResults.tsx` (new or extend VerseSidebar)
- `app/api/verses/route.ts` – optional server-side FTS endpoint
- Turso: leverage SQLite FTS5 if storing full text server-side

### Required APIs / schema / integrations
- Client-side: FlexSearch, MiniSearch, or Orama for in-browser full-text index over the offline Bible JSON.
- Server-side (optional): Turso / SQLite FTS5 virtual table on `verses` or a dedicated `bible_fts` table.
- Keep bible-api.com as a secondary source for translations not yet offline.

### Component breakdown
- **Frontend:** Enhanced SearchBar with filters, highlighted snippets, result virtualization.
- **Lib:** Index builder (run once after offline hydrate), query function returning ranked `SearchHit[]`.
- **State:** Search filters (testament, book) in component or URL search params.

## Step-by-Step Implementation Guide

1. Choose client search library (MiniSearch or Orama recommended for size + features).
2. After offline Bible hydration, build an in-memory index of all verses (id, reference, text, book, testament).
3. Persist the index in IndexedDB so it does not need rebuilding every session.
4. Replace or wrap `searchByKeyword` with a function that:
   - Detects pure references → direct get.
   - Otherwise runs local FTS → returns ranked hits.
   - Optionally merges remote API results when online.
5. Update SearchBar / results list to show highlighted matches and filters.
6. Add testament/book filter chips.
7. Log successful searches via existing `search_logs` for future “popular” suggestions.
8. Measure and tune index size vs. query latency; consider book-level lazy indexing if needed.
9. Document how the index is versioned when the underlying Bible text updates.
10. Add basic typo tolerance (fuzzy) only if performance remains acceptable.

## Potential Risks & Mitigation

| Risk | Mitigation |
|------|------------|
| Large memory footprint of full index | Use compact library; optional “lite” index (NT only); lazy load OT. |
| Slow first-index build | Show progress; build in Web Worker. |
| Inconsistent results between online API and local index | Prefer local when available; label source of each hit. |
| False positives on common words | Support stop-word list and exact-phrase mode. |
| Complexity of ranking | Start with simple TF + exact-match boost; iterate based on pastor feedback. |
