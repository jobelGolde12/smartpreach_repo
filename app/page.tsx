'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import Link from 'next/link'
import SearchBar from '@/components/SearchBar'
import VerseDisplay from '@/components/VerseDisplay'
import VerseSidebar from '@/components/VerseSidebar'
import LeftSidebar from '@/components/LeftSidebar'
import MobileBottomNavigation from '@/components/MobileBottomNavigation'
import OfflineBanner from '@/components/OfflineBanner'
import ServiceWorkerRegister from '@/components/ServiceWorkerRegister'
import VoiceSearchButton from '@/components/VoiceSearchButton'
import TranslationSelector from '@/components/TranslationSelector'
import ShortcutHelpModal from '@/components/ShortcutHelpModal'
import { BibleVerse } from '@/lib/bibleApi'
import { BookOpen, Settings, Languages, Monitor } from 'lucide-react'
import { normalizeSpokenReference } from '@/lib/searchEngine'
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts'
import { useResizableSidebar } from '@/hooks/useResizableSidebar'

function NineDotsIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
      <circle cx="6" cy="5" r="1.5" />
      <circle cx="12" cy="5" r="1.5" />
      <circle cx="18" cy="5" r="1.5" />
      <circle cx="6" cy="12" r="1.5" />
      <circle cx="12" cy="12" r="1.5" />
      <circle cx="18" cy="12" r="1.5" />
      <circle cx="6" cy="19" r="1.5" />
      <circle cx="12" cy="19" r="1.5" />
      <circle cx="18" cy="19" r="1.5" />
    </svg>
  )
}

export default function Home() {
  const [searchedVerses, setSearchedVerses] = useState<BibleVerse[]>([])
  const [selectedVerse, setSelectedVerse] = useState<BibleVerse | null>(null)
  const [secondaryVerse, setSecondaryVerse] = useState<BibleVerse | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [leftSidebarOpen, setLeftSidebarOpen] = useState(false)
  const [rightSidebarOpen, setRightSidebarOpen] = useState(false)
  const [leftSidebarCollapsed, setLeftSidebarCollapsed] = useState(false)
  const [rightSidebarCollapsed, setRightSidebarCollapsed] = useState(false)

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) {
        setLeftSidebarOpen(true)
        setRightSidebarOpen(true)
      } else {
        setLeftSidebarOpen(false)
        setRightSidebarOpen(false)
      }
    }
    onResize()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  const [verseContext, setVerseContext] = useState<{ book: string; chapter: number; verse: number } | null>(null)
  const [moreOptionsOpen, setMoreOptionsOpen] = useState(false)
  const [languageDropdownOpen, setLanguageDropdownOpen] = useState(false)
  const [selectedLanguage, setSelectedLanguage] = useState('English')
  const [activeBottomTab, setActiveBottomTab] = useState<'home' | 'bible' | 'search' | 'related' | 'settings'>('home')
  const [leftForcedView, setLeftForcedView] = useState<'menu' | 'bible-navigator' | 'notes' | 'settings' | null>(null)
  const [translation, setTranslation] = useState('kjv')
  const [secondaryTranslation, setSecondaryTranslation] = useState('web')
  const [parallelMode, setParallelMode] = useState(false)
  const [showHelp, setShowHelp] = useState(false)
  const [syncId, setSyncId] = useState<string | null>(null)
  const [searchFilters, setSearchFilters] = useState<{ testament?: 'Old' | 'New'; book?: string }>({})
  const [searchError, setSearchError] = useState<string | null>(null)
  const [lastQuery, setLastQuery] = useState('')
  const [history, setHistory] = useState<BibleVerse[]>([])
  const [historyIdx, setHistoryIdx] = useState(-1)

  // --- Resizable sidebars (desktop only) ---
  const [isDesktop, setIsDesktop] = useState(false)
  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 1024)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  // Use refs to avoid circular hook dependency for opposite widths
  const leftWidthRef = useRef(320)
  const rightWidthRef = useRef(320)

  const leftSidebar = useResizableSidebar({
    defaultWidth: 320,
    minWidth: 220,
    maxWidth: 480,
    direction: 'left',
    storageKey: 'leftSidebarWidth',
    enabled: isDesktop && !leftSidebarCollapsed,
    mainContentMinWidth: 400,
    oppositeSidebarWidth: rightSidebarCollapsed ? 56 : rightWidthRef.current,
  })

  const rightSidebar = useResizableSidebar({
    defaultWidth: 320,
    minWidth: 260,
    maxWidth: 520,
    direction: 'right',
    storageKey: 'rightSidebarWidth',
    enabled: isDesktop && !rightSidebarCollapsed,
    mainContentMinWidth: 400,
    oppositeSidebarWidth: leftSidebarCollapsed ? 56 : leftWidthRef.current,
  })

  // Keep refs in sync with actual widths for next render's max calculation
  useEffect(() => { leftWidthRef.current = leftSidebar.width }, [leftSidebar.width])
  useEffect(() => { rightWidthRef.current = rightSidebar.width }, [rightSidebar.width])

  useEffect(() => {
    setTranslation(localStorage.getItem('translation') || 'kjv')
    setSecondaryTranslation(localStorage.getItem('secondaryTranslation') || 'web')
    setParallelMode(localStorage.getItem('parallelMode') === '1')
    setSyncId(localStorage.getItem('syncId'))
  }, [])
  useEffect(() => { localStorage.setItem('translation', translation) }, [translation])
  useEffect(() => { localStorage.setItem('secondaryTranslation', secondaryTranslation) }, [secondaryTranslation])
  useEffect(() => { localStorage.setItem('parallelMode', parallelMode ? '1' : '0') }, [parallelMode])

  const handleVerseSelect = useCallback(async (verse: BibleVerse, opts?: { skipHistory?: boolean }) => {
    setSelectedVerse(verse)
    setVerseContext({
      book: verse.book_name,
      chapter: verse.chapter,
      verse: verse.verse,
    })
    if (!opts?.skipHistory) {
      setHistory(prev => {
        const next = prev.slice(0, historyIdx + 1)
        if (next[next.length - 1]?.reference === verse.reference) return prev
        const updated = [...next, verse].slice(-50)
        setHistoryIdx(updated.length - 1)
        return updated
      })
    }
    // parallel fetch
    if (parallelMode) {
      try {
        const res = await fetch(`/api/verses?q=${encodeURIComponent(verse.reference)}&translation=${secondaryTranslation}`)
        const data = await res.json()
        setSecondaryVerse(data.verses?.[0] || null)
      } catch { setSecondaryVerse(null) }
    } else setSecondaryVerse(null)

    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setLeftSidebarOpen(false)
      setRightSidebarOpen(false)
      setActiveBottomTab('home')
    }
    // sync push
    if (syncId) {
      fetch('/api/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'update', id: syncId, state: { reference: verse.reference, text: verse.text } }) }).catch(() => {})
    }

    try {
      await fetch('/api/verses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reference: verse.reference,
          verses: [verse],
        }),
      })
    } catch (error) {
      console.error('Error saving verse:', error)
    }
  }, [parallelMode, secondaryTranslation, syncId, historyIdx])

  const handleSearch = useCallback(async (query: string) => {
    setIsLoading(true)
    setSearchError(null)
    setLastQuery(query)
    try {
      const normalized = normalizeSpokenReference(query)
      const params = new URLSearchParams({ q: normalized, translation })
      if (searchFilters.testament) params.set('testament', searchFilters.testament)
      if (searchFilters.book) params.set('book', searchFilters.book)
      const response = await fetch(`/api/verses?${params.toString()}`)
      const data = await response.json()
      if (!response.ok) {
        setSearchError(data.error || 'Search failed. Please try again.')
        setSearchedVerses([])
        return
      }
      if (data.verses && data.verses.length > 0) {
        setSearchedVerses(data.verses)
        // Fire-and-forget verse selection to improve perceived search speed
        handleVerseSelect(data.verses[0]).catch(() => {})
      } else {
        setSearchedVerses([])
        setSearchError(`No results for "${query}". Try a different keyword or reference like "John 3:16".`)
      }
    } catch (error) {
      console.error('Error searching verses:', error)
      setSearchedVerses([])
      setSearchError('Network error. Check your connection and try again.')
    } finally {
      setIsLoading(false)
    }
  }, [handleVerseSelect, translation, searchFilters])

  const handleVoice = useCallback((transcript: string) => {
    const normalized = normalizeSpokenReference(transcript)
    handleSearch(normalized)
  }, [handleSearch])

  const handleNextVerse = useCallback(async () => {
    if (verseContext) {
      const { book, chapter, verse } = verseContext
      const response = await fetch(`/api/verses?q=${encodeURIComponent(`${book} ${chapter}:${verse + 1}`)}&translation=${translation}`)
      const data = await response.json()
      if (data.verses?.length > 0) {
        await handleVerseSelect(data.verses[0])
      }
    }
  }, [verseContext, handleVerseSelect, translation])

  const handlePreviousVerse = useCallback(async () => {
    if (verseContext && verseContext.verse > 1) {
      const { book, chapter, verse } = verseContext
      const response = await fetch(`/api/verses?q=${encodeURIComponent(`${book} ${chapter}:${verse - 1}`)}&translation=${translation}`)
      const data = await response.json()
      if (data.verses?.length > 0) {
        await handleVerseSelect(data.verses[0])
      }
    }
  }, [verseContext, handleVerseSelect, translation])

  const canGoNext = verseContext !== null
  const canGoPrevious = verseContext !== null && verseContext.verse > 1
  const canHistoryBack = historyIdx > 0
  const canHistoryForward = historyIdx >= 0 && historyIdx < history.length - 1

  const handleHistoryBack = useCallback(() => {
    if (!canHistoryBack) return
    const nextIdx = historyIdx - 1
    setHistoryIdx(nextIdx)
    const v = history[nextIdx]
    if (v) handleVerseSelect(v, { skipHistory: true })
  }, [canHistoryBack, history, historyIdx, handleVerseSelect])
  const handleHistoryForward = useCallback(() => {
    if (!canHistoryForward) return
    const nextIdx = historyIdx + 1
    setHistoryIdx(nextIdx)
    const v = history[nextIdx]
    if (v) handleVerseSelect(v, { skipHistory: true })
  }, [canHistoryForward, history, historyIdx, handleVerseSelect])

  // Feature 07: Global keyboard shortcuts via hook
  useKeyboardShortcuts([
    { combo: '/', description: 'Focus search', action: () => document.getElementById('verse-search')?.focus() },
    { combo: 'ctrl+k', description: 'Focus search', action: () => document.getElementById('verse-search')?.focus() },
    { combo: '?', description: 'Toggle help', action: () => setShowHelp(v => !v) },
    { combo: 'escape', description: 'Close overlays', action: () => { setMoreOptionsOpen(false); setLanguageDropdownOpen(false); setShowHelp(false) } },
    { combo: ']', description: 'Next verse', action: () => { if (canGoNext) handleNextVerse() } },
    { combo: 'n', description: 'Next verse', action: () => { if (canGoNext) handleNextVerse() } },
    { combo: '[', description: 'Previous verse', action: () => { if (canGoPrevious) handlePreviousVerse() } },
    { combo: 'p', description: 'Previous verse', action: () => { if (canGoPrevious) handlePreviousVerse() } },
    { combo: 'j', description: 'Next verse', action: () => { if (canGoNext) handleNextVerse() } },
    { combo: 'k', description: 'Previous verse', action: () => { if (canGoPrevious) handlePreviousVerse() } },
    { combo: 'alt+ArrowLeft', description: 'Back in history', action: () => { if (canHistoryBack) handleHistoryBack() } },
    { combo: 'alt+ArrowRight', description: 'Forward in history', action: () => { if (canHistoryForward) handleHistoryForward() } },
  ])

  const handleBottomTab = (tab: typeof activeBottomTab) => {
    setActiveBottomTab(tab)
    if (tab === 'home') {
      setLeftSidebarOpen(false)
      setRightSidebarOpen(false)
      setLeftForcedView(null)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else if (tab === 'bible') {
      setLeftForcedView('bible-navigator')
      setLeftSidebarOpen(true)
      setRightSidebarOpen(false)
    } else if (tab === 'search') {
      setLeftSidebarOpen(false)
      setRightSidebarOpen(false)
      setTimeout(() => document.getElementById('verse-search')?.focus(), 50)
    } else if (tab === 'related') {
      setRightSidebarOpen(true)
      setLeftSidebarOpen(false)
    } else if (tab === 'settings') {
      setLeftForcedView('settings')
      setLeftSidebarOpen(true)
      setRightSidebarOpen(false)
      // On mobile, allow direct navigation if user prefers full page; inline panel is also shown
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        // Keep inline panel; uncomment next line to force navigation: window.location.href = '/settings'
      }
    }
  }

  const createSyncSession = async () => {
    const res = await fetch('/api/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'create' }) })
    const data = await res.json()
    if (data.id) { setSyncId(data.id); localStorage.setItem('syncId', data.id) }
  }

  return (
    <>
    <ServiceWorkerRegister />
    <div className="h-[100dvh] min-h-screen flex flex-col bg-[#f8fafc] dark:bg-[#0a0a0f] overflow-hidden">
      <OfflineBanner />
      <header role="banner" className="h-14 shrink-0 bg-white dark:bg-zinc-900 border-b border-slate-200 dark:border-zinc-800 px-4 sm:px-6 flex items-center justify-between gap-2 lg:gap-3 relative z-50">
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-900 dark:bg-white flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4 text-white dark:text-slate-900" />
            </div>
            <span className="text-sm font-semibold tracking-tight text-slate-900 dark:text-white hidden sm:inline">SmartPreach </span>
            <span className="text-sm font-semibold tracking-tight text-slate-900 dark:text-white sm:hidden">SP</span>
          </div>
        </div>

        <div className="flex-1 flex justify-center max-w-[320px] mx-auto px-2 items-center gap-1.5 lg:absolute lg:left-1/2 lg:-translate-x-1/2 lg:top-1/2 lg:-translate-y-1/2 lg:w-[300px] xl:w-[320px] lg:max-w-[320px] lg:mx-0 lg:flex-none">
          <div className="flex-1 min-w-0">
            <SearchBar onSearch={handleSearch} isLoading={isLoading} />
          </div>
          <VoiceSearchButton onTranscript={handleVoice} />
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <div className="hidden lg:flex items-center gap-1 mr-1">
            <TranslationSelector value={translation} onChange={setTranslation} />
            <label className="flex items-center gap-1 text-xs ml-1"><input type="checkbox" checked={parallelMode} onChange={e => setParallelMode(e.target.checked)} /> Parallel</label>
            {parallelMode && <TranslationSelector value={secondaryTranslation} onChange={setSecondaryTranslation} />}
          </div>
          <Link
            href="/analytics"
            className="hidden lg:inline-flex items-center justify-center w-9 h-9 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
            aria-label="Analytics"
          >
            <Monitor className="w-[18px] h-[18px]" />
          </Link>
          <Link
            href="/settings"
            className="hidden lg:inline-flex items-center justify-center w-9 h-9 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
            aria-label="Settings"
          >
            <Settings className="w-[18px] h-[18px]" />
          </Link>
          <div className="relative">
            <button
              onClick={() => setMoreOptionsOpen(prev => !prev)}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              aria-label="More options"
              aria-expanded={moreOptionsOpen}
            >
              <NineDotsIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>
      {moreOptionsOpen && (
        <>
          <div onClick={() => { setMoreOptionsOpen(false); setLanguageDropdownOpen(false) }} className="fixed inset-0 z-30" aria-hidden="true" />
          <div className="fixed right-3 top-[56px] w-64 bg-white dark:bg-zinc-900 rounded-xl shadow-lg border border-slate-200 dark:border-zinc-800 z-40 overflow-hidden">
            <div className="p-2 space-y-1">
              <div
                className="px-3 py-2.5 flex items-center justify-between gap-3 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer transition-colors"
                onMouseEnter={() => setLanguageDropdownOpen(true)}
                onClick={() => setLanguageDropdownOpen(!languageDropdownOpen)}
              >
                <span className="flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-zinc-200">
                  <Languages className="w-4 h-4 text-slate-500" />
                  Translate to
                </span>
                <span className="text-xs text-slate-500 dark:text-zinc-400">{selectedLanguage}</span>
              </div>
              {languageDropdownOpen && (
                <div className="mt-1 rounded-lg border border-slate-200 dark:border-zinc-800 overflow-hidden bg-slate-50 dark:bg-zinc-800/50">
                  {(['English', 'Tagalog'] as const).map(lang => (
                    <button
                      key={lang}
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedLanguage(lang)
                        setMoreOptionsOpen(false)
                        setLanguageDropdownOpen(false)
                      }}
                      className={`w-full px-3 py-2 text-left text-sm transition-colors cursor-pointer ${selectedLanguage === lang ? 'bg-white dark:bg-zinc-700 text-slate-900 dark:text-white font-medium' : 'text-slate-600 dark:text-zinc-300 hover:bg-white dark:hover:bg-zinc-700'}`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              )}
              <div className="lg:hidden border-t border-slate-100 dark:border-zinc-800 pt-2 space-y-1">
                <div className="px-2"><TranslationSelector value={translation} onChange={setTranslation} label="Primary" /></div>
                <label className="flex items-center gap-2 px-2 text-xs"><input type="checkbox" checked={parallelMode} onChange={e => setParallelMode(e.target.checked)} /> Parallel view</label>
                {parallelMode && <div className="px-2"><TranslationSelector value={secondaryTranslation} onChange={setSecondaryTranslation} label="Secondary" /></div>}
              </div>
              <div className="border-t border-slate-100 dark:border-zinc-800 pt-2 space-y-1">
                <button onClick={() => setShowHelp(true)} className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800 text-sm cursor-pointer">Keyboard shortcuts (?)</button>
                {!syncId ? (
                  <button onClick={createSyncSession} className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800 text-sm cursor-pointer">Start presentation session</button>
                ) : (
                  <div className="px-3 py-2 text-xs">
                    <p className="font-medium">Session {syncId}</p>
                    <a href={`/display/${syncId}`} target="_blank" className="text-blue-600 underline">Open display</a>
                    <button onClick={() => { setSyncId(null); localStorage.removeItem('syncId') }} className="ml-2 text-slate-500 cursor-pointer">End</button>
                  </div>
                )}
                <Link href="/analytics" className="block px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800 text-sm">Analytics</Link>
              </div>
              <div className="border-t border-slate-100 dark:border-zinc-800 pt-2">
                <div className="flex gap-1 px-2">
                  {(['All','Old','New'] as const).map(t => (
                    <button key={t} onClick={() => setSearchFilters(f => ({ ...f, testament: t === 'All' ? undefined : t }))} className={`flex-1 h-7 rounded-full text-xs font-medium cursor-pointer ${ (searchFilters.testament || 'All') === t ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900' : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400'}`}>{t}</button>
                  ))}
                </div>
                <p className="text-xs text-slate-400 px-3 mt-1">Filter search by testament</p>
              </div>
              <Link
                href="/settings"
                onClick={() => setMoreOptionsOpen(false)}
                className="mt-1 flex items-center gap-2.5 px-3 py-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800 text-sm font-medium text-slate-700 dark:text-zinc-200 transition-colors sm:hidden"
              >
                <Settings className="w-4 h-4 text-slate-500" />
                Settings
              </Link>
            </div>
          </div>
        </>
      )}

      <div className="flex-1 flex overflow-hidden min-w-0" suppressHydrationWarning>
        <LeftSidebar
          onSelectVerse={handleVerseSelect}
          isLoading={isLoading}
          isMobileOpen={leftSidebarOpen}
          onCloseMobile={() => {
            setLeftSidebarOpen(false)
            setActiveBottomTab('home')
          }}
          isCollapsed={leftSidebarCollapsed}
          onToggleCollapse={() => setLeftSidebarCollapsed(!leftSidebarCollapsed)}
          forcedView={leftForcedView}
          onViewChange={(v) => setLeftForcedView(v as typeof leftForcedView)}
          activeBottomTab={activeBottomTab}
          onBottomTabChange={handleBottomTab}
          desktopWidth={isDesktop && !leftSidebarCollapsed ? leftSidebar.width : undefined}
        />

        <main id="main-content" className="flex-1 flex flex-col overflow-hidden min-w-0 pb-[96px] lg:pb-0" tabIndex={-1}>
          {/* aria live region for screen readers */}
          <div aria-live="polite" aria-atomic="true" className="sr-only">{selectedVerse ? `${selectedVerse.reference}: ${selectedVerse.text}` : ''}</div>
          {searchError && (
            <div className="mx-4 mt-3 px-3 py-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 flex items-start justify-between gap-3 text-xs" role="alert">
              <span className="text-amber-800 dark:text-amber-200 leading-relaxed">{searchError}</span>
              <button onClick={() => lastQuery && handleSearch(lastQuery)} className="shrink-0 h-7 px-3 rounded-md bg-amber-600 hover:bg-amber-700 text-white font-medium transition-colors cursor-pointer">Retry</button>
            </div>
          )}
          {history.length > 1 && selectedVerse && (
            <div className="mx-4 mt-2 flex items-center gap-1.5 text-xs">
              <button onClick={handleHistoryBack} disabled={!canHistoryBack} className={`h-7 px-2.5 rounded-md border text-xs font-medium cursor-pointer ${canHistoryBack ? 'bg-white dark:bg-zinc-800 border-slate-200 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-700' : 'bg-slate-50 dark:bg-zinc-800/50 border-transparent text-slate-400 cursor-not-allowed'}`}>← Back</button>
              <span className="text-slate-400">{historyIdx + 1} / {history.length}</span>
              <button onClick={handleHistoryForward} disabled={!canHistoryForward} className={`h-7 px-2.5 rounded-md border text-xs font-medium cursor-pointer ${canHistoryForward ? 'bg-white dark:bg-zinc-800 border-slate-200 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-700' : 'bg-slate-50 dark:bg-zinc-800/50 border-transparent text-slate-400 cursor-not-allowed'}`}>Forward →</button>
              <span className="ml-2 text-slate-400 hidden sm:inline">{history.map(h => h.reference).slice(Math.max(0, historyIdx - 2), historyIdx + 3).join(' · ')}</span>
            </div>
          )}
          <VerseDisplay
            verse={selectedVerse}
            secondaryVerse={secondaryVerse}
            parallelMode={parallelMode}
            isLoading={isLoading}
            onNextVerse={handleNextVerse}
            onPreviousVerse={handlePreviousVerse}
            onSearch={handleSearch}
            canGoNext={canGoNext}
            canGoPrevious={canGoPrevious}
            selectedLanguage={selectedLanguage}
          />
        </main>

        <VerseSidebar
          currentVerse={selectedVerse ? { reference: selectedVerse.reference, text: selectedVerse.text } : null}
          searchedVerses={searchedVerses}
          onSelectVerse={handleVerseSelect}
          onSelectSuggestion={async (reference) => {
            const response = await fetch(`/api/verses?q=${encodeURIComponent(reference)}&translation=${translation}`)
            const data = await response.json()
            if (data.verses?.length > 0) {
              await handleVerseSelect(data.verses[0])
            }
          }}
          isMobileOpen={rightSidebarOpen}
          onCloseMobile={() => {
            setRightSidebarOpen(false)
            if (activeBottomTab === 'related') setActiveBottomTab('home')
          }}
          isCollapsed={rightSidebarCollapsed}
          onToggleCollapse={() => setRightSidebarCollapsed(!rightSidebarCollapsed)}
          desktopWidth={isDesktop && !rightSidebarCollapsed ? rightSidebar.width : undefined}
        />
      </div>
    </div>
    <ShortcutHelpModal open={showHelp} onClose={() => setShowHelp(false)} />
    <MobileBottomNavigation
      activeTab={activeBottomTab}
      onTabChange={handleBottomTab}
      onSearchFocus={() => document.getElementById('verse-search')?.focus()}
    />
    </>
  )
}
