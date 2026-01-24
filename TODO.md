TODO: Offline & Backup Mode

Goal: Ensure Smart Preach works reliably during live services even without internet, with automatic sync when connectivity returns.

1. Define Offline Scope & Behavior
☐ Identify offline-capable features

Verse search (cached verses only)

Displaying favorites and recent verses

Presentations (pre-downloaded)

Notes (read & write)

Live verse display (local-only session)

☐ Define offline limitations

No live Bible API calls

No AI suggestions

No live remote controller (unless LAN-only)

Display clear “Offline Mode” indicator

2. Add Offline Storage Layer
☐ Choose client-side storage

Use IndexedDB for structured data

Use Cache Storage API for API responses and assets

☐ Create local storage schema

Store the following locally:

Verses

reference

book

chapter

verse

text

translation

last_used_at

Presentations

id

title

ordered verse references

created_at

updated_at

Notes

id

title

content

linked verse references

updated_at

sync_status (pending / synced)

3. Implement Service Worker
☐ Register Service Worker

Register on app load

Ensure compatibility with Next.js App Router

☐ Cache static assets

CSS

JS bundles

Fonts

Icons

☐ Cache API responses

/api/verses

/api/presentations

/api/notes

☐ Offline fallback logic

Serve cached responses when network fails

Return meaningful errors when data is unavailable

4. Pre-Download Content for Offline Use
☐ Add “Download for Offline” button

Available for:

Presentations

Favorite verses

Sermon notes

☐ Pre-fetch required data

All verses used in a presentation

Notes content

Metadata (font size, slide order)

☐ Save pre-fetched data locally

Store in IndexedDB

Mark as offline_ready = true

5. Offline Verse Search Logic
☐ Detect offline state

Use navigator.onLine

Listen for online / offline events

☐ Modify search behavior

Online → normal API search

Offline → local IndexedDB search only

☐ UI indicators

Show “Offline Results” label

Disable voice search when offline

6. Offline Editing & Queue System
☐ Allow offline note editing

Create / edit notes while offline

Save locally with sync_status = pending

☐ Track pending changes

Maintain a local queue:

New notes

Updated notes

Deleted notes

Favorite changes

☐ Conflict strategy

Use updated_at timestamps

Last-write-wins with warning banner if conflict detected

7. Auto-Sync When Online
☐ Detect reconnection

Listen to online event

☐ Sync pending data to Turso

Push queued changes via Server Actions

Update sync status on success

☐ Pull latest server updates

Refresh:

Favorites

Notes

Presentations

☐ Handle sync failures

Retry with exponential backoff

Display sync error indicator

8. Offline Live Session Fallback
☐ Enable local-only live session

Disable QR remote access

Local navigation only

☐ Store live session state locally

Current verse reference

Slide index

Font size

Blackout state

☐ Restore session on reload

Recover last verse and slide

Maintain preaching continuity

9. UI & UX Enhancements
☐ Offline status indicator

Persistent banner or icon

Clear messaging (“Offline Mode Active”)

☐ Sync status feedback

Syncing…

Synced

Sync failed

☐ Manual sync button

Force re-sync if automatic sync fails

10. Security & Data Integrity
☐ Encrypt local sensitive data (optional)

Notes content

Session tokens

☐ Validate data before sync

Prevent malformed or duplicated records

11. Testing & Edge Cases
☐ Test scenarios

App load without internet

Sudden disconnect during preaching

Multiple offline edits before reconnect

Partial sync failure

☐ Performance checks

IndexedDB size limits

Cache cleanup strategy

Old data eviction policy

12. Documentation & Settings
☐ Add Offline Mode section to Settings

Enable/disable offline caching

Clear offline data

☐ Update README

Offline capabilities

Limitations

Best practices for live services

🎯 Completion Criteria

Offline Mode is considered done when:

A pastor can preach using cached content with zero internet

Notes can be edited offline and safely synced later

Presentations load instantly in offline mode

The app clearly communicates offline and sync states