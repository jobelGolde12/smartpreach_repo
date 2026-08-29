'use client'

import { useState, useCallback, useEffect } from 'react'
import Link from 'next/link'
import SearchBar from '@/components/SearchBar'
import VerseDisplay from '@/components/VerseDisplay'
import VerseSidebar from '@/components/VerseSidebar'
import LeftSidebar from '@/components/LeftSidebar'
import MobileBottomNavigation from '@/components/MobileBottomNavigation'
import { BibleVerse } from '@/lib/bibleApi'
import { BookOpen, Settings, Languages } from 'lucide-react'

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

  const handleVerseSelect = useCallback(async (verse: BibleVerse) => {
    setSelectedVerse(verse)
    setVerseContext({
      book: verse.book_name,
      chapter: verse.chapter,
      verse: verse.verse,
    })
    // On mobile/tablet, close drawers and return to Home tab after selection (lg is desktop)
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setLeftSidebarOpen(false)
      setRightSidebarOpen(false)
      setActiveBottomTab('home')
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
  }, [])

  const handleSearch = useCallback(async (query: string) => {
    console.log('handleSearch called with:', query)
    setIsLoading(true)
    try {
      const response = await fetch(`/api/verses?q=${encodeURIComponent(query)}&type=auto`)
      const data = await response.json()

      console.log('API response:', data)

      if (data.verses && data.verses.length > 0) {
        console.log('Setting searched verses and selecting first verse:', data.verses[0])
        setSearchedVerses(data.verses)
        await handleVerseSelect(data.verses[0])
      } else {
        console.log('No verses found, checking local database')
        setSearchedVerses([])
      }
    } catch (error) {
      console.error('Error searching verses:', error)
      setSearchedVerses([])
    } finally {
      setIsLoading(false)
    }
  }, [handleVerseSelect])

  const handleNextVerse = useCallback(async () => {
    if (verseContext) {
      const { book, chapter, verse } = verseContext
      const response = await fetch(`/api/verses?q=${encodeURIComponent(`${book} ${chapter}:${verse + 1}`)}&type=auto`)
      const data = await response.json()
      if (data.verses?.length > 0) {
        await handleVerseSelect(data.verses[0])
      }
    }
  }, [verseContext, handleVerseSelect])

  const handlePreviousVerse = useCallback(async () => {
    if (verseContext && verseContext.verse > 1) {
      const { book, chapter, verse } = verseContext
      const response = await fetch(`/api/verses?q=${encodeURIComponent(`${book} ${chapter}:${verse - 1}`)}&type=auto`)
      const data = await response.json()
      if (data.verses?.length > 0) {
        await handleVerseSelect(data.verses[0])
      }
    }
  }, [verseContext, handleVerseSelect])

  const canGoNext = verseContext !== null
  const canGoPrevious = verseContext !== null && verseContext.verse > 1

  // Global shortcut: "/" or Cmd/Ctrl+K to focus search, Esc to close dropdowns
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const el = document.activeElement as HTMLElement | null
      const isTyping = el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)

      if ((e.key === '/' && !isTyping) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault()
        document.getElementById('verse-search')?.focus()
      }
      if (e.key === 'Escape') {
        setMoreOptionsOpen(false)
        setLanguageDropdownOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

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
    }
  }

  return (
    <>
    <div className="h-[100dvh] min-h-screen flex flex-col bg-[#f8fafc] dark:bg-[#0a0a0f] overflow-hidden">
      <header role="banner" className="h-14 shrink-0 bg-white dark:bg-zinc-900 border-b border-slate-200 dark:border-zinc-800 px-4 sm:px-6 flex items-center justify-between gap-2 lg:gap-3 relative z-40">
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-900 dark:bg-white flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4 text-white dark:text-slate-900" />
            </div>
            <span className="text-sm font-semibold tracking-tight text-slate-900 dark:text-white hidden sm:inline">SmartPreach</span>
            <span className="text-sm font-semibold tracking-tight text-slate-900 dark:text-white sm:hidden">SP</span>
          </div>
        </div>

        <div className="flex-1 flex justify-center max-w-[560px] mx-auto px-2 md:px-4">
          <SearchBar onSearch={handleSearch} isLoading={isLoading} />
        </div>

        <div className="flex items-center gap-1 shrink-0">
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
          <div className="fixed right-3 top-[56px] w-56 bg-white dark:bg-zinc-900 rounded-xl shadow-lg border border-slate-200 dark:border-zinc-800 z-40 overflow-hidden">
            <div className="p-1">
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

      <div className="flex-1 flex overflow-hidden min-w-0">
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
        />

        <main id="main-content" className="flex-1 flex flex-col overflow-hidden min-w-0 pb-[96px] lg:pb-0" tabIndex={-1}>
          <VerseDisplay
            verse={selectedVerse}
            isLoading={isLoading}
            onNextVerse={handleNextVerse}
            onPreviousVerse={handlePreviousVerse}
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
            const response = await fetch(`/api/verses?q=${encodeURIComponent(reference)}&type=auto`)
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
        />
      </div>
    </div>
    <MobileBottomNavigation
      activeTab={activeBottomTab}
      onTabChange={handleBottomTab}
      onSearchFocus={() => document.getElementById('verse-search')?.focus()}
    />
    </>
  )
}
