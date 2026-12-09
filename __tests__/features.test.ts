import { describe, it, expect, beforeAll } from 'vitest'
import { rankedSearch, normalizeSpokenReference } from '../src/lib/searchEngine'
import { BIBLE_BOOKS } from '../src/lib/bibleData'
import { TRANSLATIONS, getTranslation } from '../src/lib/translations'
import { sanitizeQuery, isValidVerseQuery, rateLimit } from '../src/lib/security'

// ── Feature 01: Offline Bible ──
describe('Feature 01: Offline Bible Cache & PWA', () => {
  it('bible-api endpoint module exists and exports correctly', async () => {
    // Verify the route file compiles
    const mod = await import('../app/api/bible-download/route')
    expect(typeof mod.GET).toBe('function')
  })

  it('BIBLE_BOOKS has all 66 books', () => {
    expect(BIBLE_BOOKS).toHaveLength(66)
    expect(BIBLE_BOOKS[0].name).toBe('Genesis')
    expect(BIBLE_BOOKS[65].name).toBe('Revelation')
  })

  it('offlineBible module exports key functions', async () => {
    const mod = await import('../src/lib/offlineBible')
    expect(typeof mod.hydrateOfflineBible).toBe('function')
    expect(typeof mod.getVerseOffline).toBe('function')
    expect(typeof mod.searchOffline).toBe('function')
    expect(typeof mod.getCacheMeta).toBe('function')
    expect(typeof mod.clearOfflineBible).toBe('function')
    expect(typeof mod.getCacheSizeEstimate).toBe('function')
  })

  it('service worker file exists', async () => {
    const fs = await import('fs')
    const path = await import('path')
    const swPath = path.join(process.cwd(), 'public', 'sw.js')
    expect(fs.existsSync(swPath)).toBe(true)
    const content = fs.readFileSync(swPath, 'utf8')
    expect(content).toContain('BIBLE_CACHE')
    expect(content).toContain('smartpreach-bible-v1')
    expect(content).toContain('CLEAR_BIBLE_CACHE')
  })

  it('manifest.json is valid PWA manifest', async () => {
    const fs = await import('fs')
    const path = await import('path')
    const manifest = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'public', 'manifest.json'), 'utf8'))
    expect(manifest.name).toBeDefined()
    expect(manifest.short_name).toBeDefined()
    expect(manifest.display).toBe('standalone')
    expect(manifest.start_url).toBe('/')
    expect(manifest.icons).toBeDefined()
    expect(manifest.icons.length).toBeGreaterThan(0)
  })
})

// ── Feature 02: Multi-Translation ──
describe('Feature 02: Multi-Translation Support', () => {
  it('has at least 4 translations registered', () => {
    expect(TRANSLATIONS.length).toBeGreaterThanOrEqual(4)
  })

  it('includes KJV as first/default', () => {
    expect(TRANSLATIONS[0].id).toBe('kjv')
    expect(TRANSLATIONS[0].abbr).toBe('KJV')
    expect(TRANSLATIONS[0].license).toBe('Public Domain')
  })

  it('includes WEB translation', () => {
    const web = TRANSLATIONS.find(t => t.id === 'web')
    expect(web).toBeDefined()
    expect(web!.license).toBe('Public Domain')
  })

  it('getTranslation returns correct info', () => {
    const kjv = getTranslation('kjv')
    expect(kjv.name).toBe('King James Version')
    const unknown = getTranslation('nonexistent')
    expect(unknown.id).toBe('kjv') // falls back to default
  })

  it('TranslationSelector component compiles', async () => {
    const mod = await import('../src/components/TranslationSelector')
    expect(typeof mod.default).toBe('function')
  })
})

// ── Feature 03: Sermon Outlines ──
describe('Feature 03: Sermon Outlines', () => {
  it('server actions exports sermon CRUD functions', async () => {
    const mod = await import('../src/lib/serverActions')
    expect(typeof mod.createSermon).toBe('function')
    expect(typeof mod.listSermons).toBe('function')
    expect(typeof mod.getSermonWithPoints).toBe('function')
    expect(typeof mod.upsertOutlinePoint).toBe('function')
    expect(typeof mod.deleteSermon).toBe('function')
    expect(typeof mod.deleteOutlinePoint).toBe('function')
  })

  it('SermonOutline component compiles', async () => {
    const mod = await import('../src/components/SermonOutline')
    expect(typeof mod.default).toBe('function')
  })
})

// ── Feature 04: Verse Playlists ──
describe('Feature 04: Verse Playlists', () => {
  it('server actions exports playlist CRUD functions', async () => {
    const mod = await import('../src/lib/serverActions')
    expect(typeof mod.createPlaylist).toBe('function')
    expect(typeof mod.listPlaylists).toBe('function')
    expect(typeof mod.getPlaylist).toBe('function')
    expect(typeof mod.addPlaylistItem).toBe('function')
    expect(typeof mod.removePlaylistItem).toBe('function')
    expect(typeof mod.deletePlaylist).toBe('function')
    expect(typeof mod.reorderPlaylistItems).toBe('function')
  })

  it('PlaylistPanel component compiles', async () => {
    const mod = await import('../src/components/PlaylistPanel')
    expect(typeof mod.default).toBe('function')
  })

  it('VerseDisplay has playlist add button import', async () => {
    const fs = await import('fs')
    const verseDisplay = fs.readFileSync('src/components/VerseDisplay.tsx', 'utf8')
    expect(verseDisplay).toContain('ListMusic')
    expect(verseDisplay).toContain('addPlaylistItem')
    expect(verseDisplay).toContain('listPlaylists')
  })
})

// ── Feature 05: Multi-Device Sync ──
describe('Feature 05: Multi-Device Presentation Sync', () => {
  it('sync API route compiles', async () => {
    const mod = await import('../app/api/sync/route')
    expect(typeof mod.POST).toBe('function')
    expect(typeof mod.GET).toBe('function')
  })

  it('server actions export sync functions', async () => {
    const mod = await import('../src/lib/serverActions')
    expect(typeof mod.createPresentationSession).toBe('function')
    expect(typeof mod.getSessionState).toBe('function')
    expect(typeof mod.updateSessionState).toBe('function')
  })

  it('display page compiles', async () => {
    const mod = await import('../app/display/[id]/page')
    expect(typeof mod.default).toBe('function')
  })

  it('display page has connection indicator and ARIA', async () => {
    const fs = await import('fs')
    const display = fs.readFileSync('app/display/[id]/page.tsx', 'utf8')
    expect(display).toContain('aria-label="Presentation display"')
    expect(display).toContain('aria-live="polite"')
    expect(display).toContain('display-announcer')
    expect(display).toContain('Connected')
    expect(display).toContain('wakeLock')
  })
})

// ── Feature 06: Advanced Search ──
describe('Feature 06: Advanced Full-Text Search', () => {
  it('rankedSearch is a function', () => {
    expect(typeof rankedSearch).toBe('function')
  })

  it('rankedSearch returns scored results for exact reference', () => {
    const corpus = [
      { reference: 'John 3:16', text: 'For God so loved the world', book: 'John', chapter: 3, verse: 16 },
      { reference: 'Romans 8:28', text: 'And we know that all things work together', book: 'Romans', chapter: 8, verse: 28 },
    ]
    const hits = rankedSearch(corpus, 'John 3:16')
    expect(hits.length).toBeGreaterThan(0)
    expect(hits[0].reference).toBe('John 3:16')
    expect(hits[0].score).toBeGreaterThanOrEqual(100) // exact ref match
  })

  it('rankedSearch handles phrase queries', () => {
    const corpus = [
      { reference: 'John 3:16', text: 'For God so loved the world', book: 'John', chapter: 3, verse: 16 },
      { reference: 'Psalm 23:1', text: 'The Lord is my shepherd', book: 'Psalms', chapter: 23, verse: 1 },
    ]
    const hits = rankedSearch(corpus, '"so loved"')
    expect(hits.length).toBe(1)
    expect(hits[0].reference).toBe('John 3:16')
  })

  it('rankedSearch handles prefix matching', () => {
    const corpus = [
      { reference: 'John 3:16', text: 'For God so loved the world', book: 'John', chapter: 3, verse: 16 },
      { reference: 'Psalm 23:1', text: 'The Lord is my shepherd', book: 'Psalms', chapter: 23, verse: 1 },
    ]
    const hits = rankedSearch(corpus, 'lov*')
    expect(hits.length).toBe(1)
    expect(hits[0].reference).toBe('John 3:16')
  })

  it('rankedSearch respects testament filter', () => {
    const corpus = [
      { reference: 'Genesis 1:1', text: 'In the beginning God created', book: 'Genesis', chapter: 1, verse: 1, testament: 'Old' as const },
      { reference: 'John 1:1', text: 'In the beginning was the Word', book: 'John', chapter: 1, verse: 1, testament: 'New' as const },
    ]
    const hits = rankedSearch(corpus, 'beginning', { testament: 'New' })
    expect(hits.length).toBe(1)
    expect(hits[0].reference).toBe('John 1:1')
  })

  it('rankedSearch respects book filter', () => {
    const corpus = [
      { reference: 'John 3:16', text: 'For God so loved the world', book: 'John', chapter: 3, verse: 16 },
      { reference: '1 John 4:8', text: 'He that loveth not knoweth God', book: '1 John', chapter: 4, verse: 8 },
    ]
    const hits = rankedSearch(corpus, 'love', { book: 'John' })
    expect(hits.length).toBe(1)
    expect(hits[0].book).toBe('John')
  })

  it('rankedSearch snippet includes context around match', () => {
    const longText = 'This is a very long verse text that contains the word grace in the middle of it for testing purposes only'
    const corpus = [
      { reference: 'Test 1:1', text: longText, book: 'Test', chapter: 1, verse: 1 },
    ]
    const hits = rankedSearch(corpus, 'grace')
    expect(hits.length).toBe(1)
    expect(hits[0].snippet).toContain('grace')
    expect(hits[0].snippet.length).toBeLessThan(longText.length)
  })

  it('normalizeSpokenReference converts spoken numbers', () => {
    expect(normalizeSpokenReference('John three sixteen')).toBe('John 3:16')
    expect(normalizeSpokenReference('psalm twenty three')).toBe('Psalm 23')
    expect(normalizeSpokenReference('John chapter 3 verse 16')).toBe('John 3:16')
    expect(normalizeSpokenReference('Genesis one one')).toBe('Genesis 1:1')
  })

  it('verses API route compiles', async () => {
    const mod = await import('../app/api/verses/route')
    expect(typeof mod.GET).toBe('function')
    expect(typeof mod.POST).toBe('function')
  })

  it('verses route imports rankedSearch', async () => {
    const fs = await import('fs')
    const route = fs.readFileSync('app/api/verses/route.ts', 'utf8')
    expect(route).toContain("from '@/lib/searchEngine'")
    expect(route).toContain('rankedSearch')
    expect(route).toContain('fromLocal')
  })
})

// ── Feature 07: Keyboard Shortcuts ──
describe('Feature 07: Keyboard Shortcuts & Accessibility', () => {
  it('useKeyboardShortcuts hook exists and is typed', async () => {
    const mod = await import('../src/hooks/useKeyboardShortcuts')
    expect(typeof mod.useKeyboardShortcuts).toBe('function')
  })

  it('page.tsx uses useKeyboardShortcuts hook', async () => {
    const fs = await import('fs')
    const page = fs.readFileSync('app/page.tsx', 'utf8')
    expect(page).toContain("useKeyboardShortcuts")
    expect(page).toContain("import { useKeyboardShortcuts }")
    // Check it defines shortcuts properly
    expect(page).toContain("combo: '/'")
    expect(page).toContain("combo: '?'")
    expect(page).toContain("combo: 'escape'")
  })

  it('ShortcutHelpModal component compiles', async () => {
    const mod = await import('../src/components/ShortcutHelpModal')
    expect(typeof mod.default).toBe('function')
  })

  it('layout has skip-to-content link', async () => {
    const fs = await import('fs')
    const layout = fs.readFileSync('app/layout.tsx', 'utf8')
    expect(layout).toContain('Skip to content')
    expect(layout).toContain('#main-content')
  })

  it('layout has aria-live announcer', async () => {
    const fs = await import('fs')
    const layout = fs.readFileSync('app/layout.tsx', 'utf8')
    expect(layout).toContain('a11y-announcer')
    expect(layout).toContain('aria-live="polite"')
  })

  it('globals.css has focus-visible styles', async () => {
    const fs = await import('fs')
    const css = fs.readFileSync('app/globals.css', 'utf8')
    expect(css).toContain(':focus-visible')
    expect(css).toContain('outline: 2px solid')
    expect(css).toContain('prefers-reduced-motion')
  })
})

// ── Feature 08: Collections & Tags ──
describe('Feature 08: Favorites Collections & Tags', () => {
  it('server actions exports collection functions', async () => {
    const mod = await import('../src/lib/serverActions')
    expect(typeof mod.createCollection).toBe('function')
    expect(typeof mod.listCollections).toBe('function')
    expect(typeof mod.deleteCollection).toBe('function')
    expect(typeof mod.addVerseToCollection).toBe('function')
    expect(typeof mod.removeVerseFromCollection).toBe('function')
    expect(typeof mod.getVersesByCollection).toBe('function')
  })

  it('server actions exports tag functions', async () => {
    const mod = await import('../src/lib/serverActions')
    expect(typeof mod.ensureTag).toBe('function')
    expect(typeof mod.tagVerse).toBe('function')
    expect(typeof mod.untagVerse).toBe('function')
    expect(typeof mod.getVerseTags).toBe('function')
    expect(typeof mod.getVersesByTag).toBe('function')
  })

  it('CollectionsPanel has play-as-playlist feature', async () => {
    const fs = await import('fs')
    const panel = fs.readFileSync('src/components/CollectionsPanel.tsx', 'utf8')
    expect(panel).toContain('Play as playlist')
    expect(panel).toContain('createPlaylist')
    expect(panel).toContain('addPlaylistItem')
    expect(panel).toContain('Play')
  })

  it('turso schema creates collections and tags tables', async () => {
    const fs = await import('fs')
    const turso = fs.readFileSync('src/lib/turso.ts', 'utf8')
    expect(turso).toContain('CREATE TABLE IF NOT EXISTS collections')
    expect(turso).toContain('CREATE TABLE IF NOT EXISTS collection_verses')
    expect(turso).toContain('CREATE TABLE IF NOT EXISTS tags')
    expect(turso).toContain('CREATE TABLE IF NOT EXISTS verse_tags')
  })
})

// ── Feature 09: Voice Search ──
describe('Feature 09: Voice Search & Hands-Free', () => {
  it('useSpeechRecognition hook compiles', async () => {
    const mod = await import('../src/hooks/useSpeechRecognition')
    expect(typeof mod.useSpeechRecognition).toBe('function')
  })

  it('VoiceSearchButton compiles', async () => {
    const mod = await import('../src/components/VoiceSearchButton')
    expect(typeof mod.default).toBe('function')
  })

  it('VoiceSearchButton uses speech recognition hook', async () => {
    const fs = await import('fs')
    const btn = fs.readFileSync('src/components/VoiceSearchButton.tsx', 'utf8')
    expect(btn).toContain('useSpeechRecognition')
    expect(btn).toContain('Mic')
    expect(btn).toContain('listening')
  })
})

// ── Feature 10: Analytics ──
describe('Feature 10: Pastor Analytics Dashboard', () => {
  it('analytics API route compiles', async () => {
    const mod = await import('../app/api/analytics/route')
    expect(typeof mod.GET).toBe('function')
  })

  it('server actions exports analytics functions', async () => {
    const mod = await import('../src/lib/serverActions')
    expect(typeof mod.getAnalytics).toBe('function')
    expect(typeof mod.logUsageEvent).toBe('function')
  })

  it('analytics page component compiles', async () => {
    const mod = await import('../app/analytics/page')
    expect(typeof mod.default).toBe('function')
  })

  it('analytics page has CSV export', async () => {
    // The dashboard UI lives in the client component; the page is now a Server Component.
    const fs = await import('fs')
    const dashboard = fs.readFileSync('app/analytics/AnalyticsDashboard.tsx', 'utf8')
    expect(dashboard).toContain('exportCsv')
    expect(dashboard).toContain('text/csv')
  })

  it('analytics page has date range filter', async () => {
    const fs = await import('fs')
    const dashboard = fs.readFileSync('app/analytics/AnalyticsDashboard.tsx', 'utf8')
    expect(dashboard).toContain('Last 7 days')
    expect(dashboard).toContain('Last 30 days')
    expect(dashboard).toContain('Last 90 days')
  })

  it('analytics page shows usage insight', async () => {
    const fs = await import('fs')
    const dashboard = fs.readFileSync('app/analytics/AnalyticsDashboard.tsx', 'utf8')
    expect(dashboard).toContain('Insight')
    expect(dashboard).toContain('most-used book')
  })

  it('analytics page fetches data on the server, not after mount', async () => {
    const fs = await import('fs')
    const page = fs.readFileSync('app/analytics/page.tsx', 'utf8')
    expect(page).toContain('getAnalytics')
    expect(page).toContain('initialData')
    expect(page).not.toContain("'use client'")
  })

  it('verses POST route logs usage events', async () => {
    const fs = await import('fs')
    const route = fs.readFileSync('app/api/verses/route.ts', 'utf8')
    expect(route).toContain("logUsageEvent('verse_displayed'")
    expect(route).toContain('logUsageEvent')
  })

  it('turso schema has usage_events and analytics tables', async () => {
    const fs = await import('fs')
    const turso = fs.readFileSync('src/lib/turso.ts', 'utf8')
    expect(turso).toContain('CREATE TABLE IF NOT EXISTS usage_events')
    expect(turso).toContain('CREATE TABLE IF NOT EXISTS presentation_sessions')
    expect(turso).toContain('CREATE TABLE IF NOT EXISTS offline_cache_meta')
    expect(turso).toContain('idx_usage_events_created')
    expect(turso).toContain('idx_search_logs_created')
  })
})

// ── Security tests ──
describe('Security', () => {
  it('sanitizeQuery strips control chars and limits length', () => {
    expect(sanitizeQuery('hello\x00world')).toBe('helloworld')
    expect(sanitizeQuery('a'.repeat(200), 50)).toBe('a'.repeat(50))
  })

  it('isValidVerseQuery accepts valid inputs', () => {
    expect(isValidVerseQuery('John 3:16')).toBe(true)
    expect(isValidVerseQuery('1 Corinthians 13:4')).toBe(true)
    expect(isValidVerseQuery('love')).toBe(true)
  })

  it('isValidVerseQuery rejects invalid inputs', () => {
    expect(isValidVerseQuery('')).toBe(false)
    expect(isValidVerseQuery('a')).toBe(false) // too short
    expect(isValidVerseQuery('<script>')).toBe(false)
  })

  it('rateLimit allows requests under limit', () => {
    const key = `test-${Date.now()}`
    const result = rateLimit(key, 5, 60_000)
    expect(result.ok).toBe(true)
    expect(result.remaining).toBe(4)
  })

  it('rateLimit blocks requests over limit', () => {
    const key = `test-exhaust-${Date.now()}`
    for (let i = 0; i < 3; i++) rateLimit(key, 3, 60_000)
    const result = rateLimit(key, 3, 60_000)
    expect(result.ok).toBe(false)
    expect(result.remaining).toBe(0)
  })
})

// ── Cross-feature integration ──
describe('Cross-feature Integration', () => {
  it('turso has all required tables', async () => {
    const fs = await import('fs')
    const turso = fs.readFileSync('src/lib/turso.ts', 'utf8')
    // Feature 01
    expect(turso).toContain('offline_cache_meta')
    // Feature 03
    expect(turso).toContain('sermons')
    expect(turso).toContain('outline_points')
    // Feature 04
    expect(turso).toContain('playlists')
    expect(turso).toContain('playlist_items')
    // Feature 05
    expect(turso).toContain('presentation_sessions')
    // Feature 08
    expect(turso).toContain('collections')
    expect(turso).toContain('collection_verses')
    expect(turso).toContain('tags')
    expect(turso).toContain('verse_tags')
    // Feature 10
    expect(turso).toContain('usage_events')
  })

  it('page.tsx imports all feature components', async () => {
    const fs = await import('fs')
    const page = fs.readFileSync('app/page.tsx', 'utf8')
    // Feature 01
    expect(page).toContain('OfflineBanner')
    expect(page).toContain('ServiceWorkerRegister')
    // Feature 02
    expect(page).toContain('TranslationSelector')
    // Feature 04 (PlaylistPanel is inside LeftSidebar, not imported directly in page.tsx)
    // Feature 05
    expect(page).toContain('syncId')
    // Feature 07
    expect(page).toContain('ShortcutHelpModal')
    expect(page).toContain('useKeyboardShortcuts')
    // Feature 09
    expect(page).toContain('VoiceSearchButton')
  })

  it('left sidebar includes sermons and playlists navigation', async () => {
    const fs = await import('fs')
    const sidebar = fs.readFileSync('src/components/LeftSidebar.tsx', 'utf8')
    expect(sidebar).toContain('SermonOutline')
    expect(sidebar).toContain('PlaylistPanel')
    expect(sidebar).toContain('sermons')
    expect(sidebar).toContain('playlists')
  })

  it('right sidebar includes collections panel', async () => {
    const fs = await import('fs')
    const sidebar = fs.readFileSync('src/components/VerseSidebar.tsx', 'utf8')
    expect(sidebar).toContain('CollectionsPanel')
  })
})

// ── Search input focus retention ──
describe('SearchBar: keeps focus in the search input while typing', () => {
  it('does not disable the search input while a search is loading', async () => {
    const fs = await import('fs')
    const bar = fs.readFileSync('src/components/SearchBar.tsx', 'utf8')
    // Disabling the input drops focus and closes the mobile keyboard.
    expect(bar).not.toMatch(/disabled=\{isLoading\}/)
    expect(bar).not.toMatch(/readOnly=\{isLoading\}/)
  })

  it('restores focus to the input when it was lost during a search', async () => {
    const fs = await import('fs')
    const bar = fs.readFileSync('src/components/SearchBar.tsx', 'utf8')
    expect(bar).toContain('keepFocusRef')
    expect(bar).toContain('inputRef.current?.focus()')
  })

  it('keeps the suggestions dropdown open while loading', async () => {
    const fs = await import('fs')
    const bar = fs.readFileSync('src/components/SearchBar.tsx', 'utf8')
    expect(bar).toContain('const showDropdown = focused && dropdownItems.length > 0')
  })

  it('prevents suggestion buttons from stealing focus on click', async () => {
    const fs = await import('fs')
    const bar = fs.readFileSync('src/components/SearchBar.tsx', 'utf8')
    expect(bar).toContain('onMouseDown={(e) => e.preventDefault()}')
    expect(bar).toContain('selectSuggestion')
  })
})
