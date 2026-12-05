# 10 – Pastor Analytics Dashboard

## Title & Executive Summary

**Pastor Analytics Dashboard** surfaces insights from the data Smart Preach already collects (search logs, displayed verses, favorites) and from new lightweight events. Pastors can see which verses and topics they use most, how often they preach on certain themes, and prepare more intentionally over time. The dashboard is private, local-first where possible, and never shares data externally without explicit consent.

**Problem solved:** No visibility into usage patterns; pastors cannot easily review what they have taught or discover under-used areas of Scripture.

## User Story & Acceptance Criteria

**User Story**  
As a pastor, I want a private dashboard of my verse usage and search history so that I can reflect on my preaching patterns and discover gaps or frequently used themes.

**Acceptance Criteria**
- [ ] Dashboard shows top displayed verses (by count and recency).
- [ ] Search history is available with frequency and last-used date.
- [ ] Simple charts: verses per book/testament over time, most-used topics (from keyword searches).
- [ ] Date range filter (last 7 / 30 / 90 days, custom).
- [ ] “Most neglected books” or similar insight (optional, based on available data).
- [ ] Export of usage data as CSV.
- [ ] All data stays on the user’s Turso instance / local DB; no third-party analytics by default.
- [ ] Dashboard is reachable from Settings or a dedicated route and is mobile-responsive.
- [ ] Empty state for new users with guidance on how data accumulates.

## Technical Architecture & Strategy

### Target files / directories
- `app/analytics/page.tsx` (new) or section inside `app/settings/page.tsx`
- `src/lib/analytics.ts` (new) – aggregation queries
- `src/lib/serverActions.ts` – analytics actions
- `src/lib/turso.ts` – ensure indexes on `displayed_at`, `created_at`, `query`
- `src/components/analytics/` – chart components (simple SVG or lightweight library)
- Optional event table for richer tracking:
```sql
CREATE TABLE usage_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_type TEXT NOT NULL,   -- 'display', 'search', 'favorite', 'playlist_start'
  payload TEXT,               -- JSON
  created_at INTEGER
);
```

### Required APIs / schema / integrations
- Primarily read from existing `verses`, `search_logs`, `favorites` tables.
- Optional `usage_events` for future-proofing.
- Charts: pure CSS/SVG or a small dependency (e.g. recharts only if bundle impact is acceptable).
- No external analytics SDKs by default (privacy-first).

### Component breakdown
- **Frontend:** AnalyticsPage with summary cards, bar/line charts, tables, date filters.
- **Backend:** Server Actions that run aggregate SQL (GROUP BY book, date truncation, etc.).
- **State:** Date range and filters managed in the page.

## Step-by-Step Implementation Guide

1. Review existing schema and add indexes if missing (`displayed_at`, `search_logs.created_at`).
2. Implement aggregation helpers: `getTopVerses(limit, since)`, `getSearchFrequency(since)`, `getUsageByBook(since)`.
3. Create `/analytics` route (or Settings tab) protected only by the fact that it is the same local/personal instance.
4. Build summary cards (total displays, unique verses, searches this month).
5. Add simple bar chart for top books and a list of top references.
6. Implement date-range selector and wire it to the queries.
7. Add CSV export (client-side generation from the fetched data).
8. Optionally instrument key actions (`display`, `search`) into `usage_events` for richer future analysis.
9. Design empty/loading states and ensure the page does not block the main preaching UI.
10. Document that all analytics are private to the installed instance.

## Potential Risks & Mitigation

| Risk | Mitigation |
|------|------------|
| Privacy sensitivity | Keep everything local/Turso; no automatic external telemetry; clear copy. |
| Sparse data for new users | Show helpful empty state and tips; avoid meaningless charts. |
| Heavy queries on large history | Index properly; limit default range; paginate tables. |
| Chart library bloat | Prefer lightweight or custom SVG for the first version. |
| Over-interpretation of data | Present counts neutrally; avoid judgmental language (“you should preach more on X”). |
| Timezone issues in date grouping | Store and query in UTC; display in local time. |
