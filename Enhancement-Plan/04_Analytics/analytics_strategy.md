# Analytics Strategy

## Current State
- `usage_events` table logs event types (display, etc.)
- `search_logs` table logs queries
- Analytics page shows top verses, queries, and by-book usage
- Client-side events: only `logUsageEvent('display', ...)` in POST /api/verses
- No tracking of: search failures, navigation actions, feature usage (playlist, sermon, sync)

## Event Taxonomy
```
verse_displayed
search_performed
search_failed
favorite_toggled
favorite_added
favorite_removed
collection_created
collection_deleted
playlist_created
playlist_item_added
sync_session_created
sync_session_updated
feature_viewed
settings_changed
offline_download_started
offline_download_completed
```

## Privacy Strategy
- Only collect verse references (public data), search queries (user input), and event categories
- No personal data, no user identification, no tracking across sites
- Server-side analytics only (no third-party trackers)
- CSV export allows user to access their own data
