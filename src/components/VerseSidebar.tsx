'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Loader2,
  X,
  BookOpen,
  Network,
  Heart,
  History,
  Search,
  Layers,
} from 'lucide-react'

import { BibleVerse } from '@/lib/bibleApi'
import { getRecentVerses, getFavorites } from '@/lib/serverActions'
import CollectionsPanel from './CollectionsPanel'
import { useSidebarToggleFocus } from '@/hooks/useSidebarState'

interface AiSuggestion {
  reference: string
  reason: string
}

const LIBRARY_TABS = [
  { id: 'related' as const, label: 'Related', icon: Sparkles },
  { id: 'collections' as const, label: 'Collections', icon: Layers },
  { id: 'saved' as const, label: 'Saved', icon: Heart },
]

interface VerseSidebarProps {
  currentVerse?: { reference: string; text: string } | null
  onSelectSuggestion?: (reference: string) => void
  isMobileOpen?: boolean
  onCloseMobile?: () => void
  isCollapsed?: boolean
  onToggleCollapse?: () => void
  searchedVerses?: BibleVerse[]
  onSelectVerse?: (verse: BibleVerse) => void
}

export default function VerseSidebar({
  currentVerse,
  onSelectSuggestion,
  isMobileOpen = false,
  onCloseMobile,
  isCollapsed = false,
  onToggleCollapse,
  searchedVerses = [],
  onSelectVerse,
}: VerseSidebarProps) {
  const [suggestions, setSuggestions] = useState<AiSuggestion[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [recentVerses, setRecentVerses] = useState<BibleVerse[]>([])
  const [loadingRecent, setLoadingRecent] = useState(false)

  const [favorites, setFavorites] = useState<BibleVerse[]>([])
  const [loadingFavorites, setLoadingFavorites] = useState(false)

  const [activeTab, setActiveTab] = useState<'related' | 'collections' | 'saved'>('related')

  const fetchSuggestions = useCallback(async () => {
    if (!currentVerse?.reference || !currentVerse?.text) return

    setIsLoading(true)
    setError(null)
    setSuggestions([])

    try {
      const res = await fetch('/api/ai-suggestions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reference: currentVerse.reference,
          text: currentVerse.text,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(
          data.error || 'Failed to get suggestions'
        )
      }

      setSuggestions(data.suggestions || [])
    } catch {
      setError('Failed to load suggestions')
    } finally {
      setIsLoading(false)
    }
  }, [currentVerse?.reference, currentVerse?.text])

  // Auto-switch to related when search results appear
  useEffect(() => {
    if (searchedVerses.length > 0) setActiveTab('related')
  }, [searchedVerses.length])

  useEffect(() => {
    if (currentVerse?.reference && currentVerse?.text) {
      void fetchSuggestions()
    } else {
      setSuggestions([])
      setError(null)
    }
  }, [currentVerse?.reference, currentVerse?.text, fetchSuggestions])

  useEffect(() => {
    const fetchRecent = async () => {
      setLoadingRecent(true)

      try {
        const data = await getRecentVerses()

        setRecentVerses(
          data.map((v) => ({
            book_name: v.book,
            book_id: v.book,
            chapter: v.chapter,
            verse: v.verse,
            text: v.text,
            reference: v.reference,
          }))
        )
      } catch {
        // Silently fail — section will not render.
      } finally {
        setLoadingRecent(false)
      }
    }

    fetchRecent()
  }, [])

  useEffect(() => {
    const fetchFavorites = async () => {
      setLoadingFavorites(true)

      try {
        const data = await getFavorites()

        setFavorites(
          data.map((v) => ({
            book_name: v.book,
            book_id: v.book,
            chapter: v.chapter,
            verse: v.verse,
            text: v.text,
            reference: v.reference,
          }))
        )
      } catch {
        // Silently fail — section will not render.
      } finally {
        setLoadingFavorites(false)
      }
    }

    fetchFavorites()
  }, [])

  const { collapseButtonRef, expandButtonRef, rememberFocus } = useSidebarToggleFocus(isCollapsed)
  const handleToggle = (element: Element) => {
    rememberFocus(element)
    onToggleCollapse?.()
  }

  const showFavorites =
    !loadingFavorites && favorites.length > 0

  const showRecent =
    !loadingRecent && recentVerses.length > 0

  return (
    <>
      {/* Mobile overlay */}
      {isMobileOpen && (
        <div
          className="
            fixed inset-0 z-30
            bg-slate-950/20
            backdrop-blur-[1px]
            lg:hidden
          "
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        id="library-sidebar"
        suppressHydrationWarning
        className={`
          smartpreach-sidebar-panel smartpreach-right-sidebar
          ${isCollapsed ? 'sidebar-panel-collapsed' : ''}

          bg-white dark:bg-zinc-900
          border-l border-slate-200 dark:border-zinc-800

          flex flex-col
          min-w-0
          overflow-hidden
          shrink-0

          transition-[width,transform,flex-basis]
          duration-200

          fixed inset-y-0 right-0 z-50
          h-full

          lg:static
          lg:z-40
          lg:h-full
          lg:translate-x-0

          w-[88vw]
          max-w-[420px]
          lg:w-[var(--right-sidebar-width)]
          lg:max-w-none
          lg:grow-0

          ${
            isMobileOpen
              ? 'translate-x-0'
              : 'translate-x-full lg:translate-x-0'
          }

          pb-[88px]
          lg:pb-0
        `}
      >

        {/* Header + Tabs */}
        <div className="shrink-0 border-b border-slate-200 dark:border-zinc-800">
          <div className={`h-12 flex items-center justify-between ${isCollapsed ? 'px-1' : 'px-4'}`}>
            {!isCollapsed ? (
              <>
                <h2 className="flex items-center gap-2 text-[13px] font-semibold tracking-tight text-slate-900 dark:text-white">
                  <Network className="w-4 h-4 text-slate-500" />
                  <span>Library</span>
                </h2>
                <div className="flex items-center gap-1">
                  {onToggleCollapse && (
                    <button
                      ref={collapseButtonRef}
                      type="button"
                      onClick={(event) => handleToggle(event.currentTarget)}
                      className="hidden lg:inline-flex w-8 h-8 items-center justify-center rounded-lg text-slate-500 dark:text-zinc-400 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-zinc-800 dark:hover:text-white transition-colors cursor-pointer"
                      aria-label="Collapse library sidebar"
                      title="Collapse library sidebar"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onCloseMobile}
                    className="lg:hidden w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                    aria-label="Close sidebar"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <button
                ref={expandButtonRef}
                type="button"
                onClick={(event) => handleToggle(event.currentTarget)}
                className="mx-auto w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                aria-label="Expand library sidebar"
                title="Expand library sidebar"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}
          </div>

          {!isCollapsed && (
            <div role="tablist" aria-label="Right sidebar tabs" className="flex items-stretch gap-0 px-2 pb-0">
              {LIBRARY_TABS.map((tab) => {
                const isActive = activeTab === tab.id
                const Icon = tab.icon
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    aria-selected={isActive}
                    aria-label={tab.label}
                    title={tab.label}
                    aria-controls={`panel-${tab.id}`}
                    id={`tab-${tab.id}`}
                    onClick={() => setActiveTab(tab.id)}
                    className={`sidebar-library-tab flex-1 flex items-center justify-center gap-1.5 h-9 px-2 text-xs font-medium rounded-t-lg border-b-2 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-white focus-visible:ring-offset-1 ${
                      isActive
                        ? 'border-slate-900 dark:border-white text-slate-900 dark:text-white bg-slate-50 dark:bg-zinc-800'
                        : 'border-transparent text-slate-500 dark:text-zinc-400 hover:text-slate-700 dark:hover:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800/50'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-slate-900 dark:text-white' : 'text-slate-400'}`} />
                    <span className="sidebar-tab-label truncate">{tab.label}</span>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Stays mounted while collapsed so the selected collection is not lost. */}
          <div className={`sidebar-library-content flex-1 min-h-0 overflow-y-auto overflow-x-hidden custom-scrollbar p-4 ${isCollapsed ? 'hidden' : ''}`}>
            {activeTab === 'collections' && (
              <div id="panel-collections" role="tabpanel" aria-labelledby="tab-collections">
                <CollectionsPanel
                  currentReference={currentVerse?.reference || null}
                  onSelectReference={(ref) => onSelectSuggestion?.(ref)}
                />
              </div>
            )}

            {activeTab === 'saved' && (
              <div id="panel-saved" role="tabpanel" aria-labelledby="tab-saved" className="space-y-5">
                {showFavorites && (
                  <section>
                    <div className="flex items-center gap-2 px-1 mb-2">
                      <Heart className="w-3.5 h-3.5 text-slate-400" />
                      <p className="text-[11px] font-semibold tracking-widest uppercase text-slate-500 dark:text-zinc-400">Favorites</p>
                    </div>
                    <ul className="space-y-1">
                      {favorites.map((verse) => (
                        <li key={verse.reference}>
                          <button
                            type="button"
                            onClick={() => onSelectVerse?.(verse)}
                            className="w-full text-left cursor-pointer py-2 px-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors"
                          >
                            <span className="block truncate text-xs font-medium text-slate-700 dark:text-zinc-300">{verse.reference}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                {showRecent && (
                  <section>
                    <div className="flex items-center gap-2 px-1 mb-2">
                      <History className="w-3.5 h-3.5 text-slate-400" />
                      <p className="text-[11px] font-semibold tracking-widest uppercase text-slate-500 dark:text-zinc-400">Recent Verses</p>
                    </div>
                    <ul className="space-y-1">
                      {recentVerses.map((verse) => (
                        <li key={`${verse.reference}-${verse.verse}`}>
                          <button
                            type="button"
                            onClick={() => onSelectVerse?.(verse)}
                            className="w-full text-left cursor-pointer py-2 px-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors"
                          >
                            <span className="block truncate text-xs font-medium text-slate-700 dark:text-zinc-300">{verse.reference}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                {!showFavorites && !showRecent && (
                  <div className="text-center py-12">
                    <div className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-zinc-800 flex items-center justify-center mx-auto mb-3">
                      <Heart className="w-5 h-5 text-slate-400" />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-zinc-400">No saved verses yet</p>
                    <p className="text-xs text-slate-400 mt-1">Favorite verses to see them here</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'related' && (
              <div id="panel-related" role="tabpanel" aria-labelledby="tab-related" className="space-y-2">
            {/* Search results */}
            {searchedVerses.length > 0 && (
              <section className="space-y-2">
                <div className="flex items-center gap-2 px-1 mb-2">
                  <Search className="w-3.5 h-3.5 text-slate-400" />

                  <p
                    className="
                      text-[11px]
                      font-semibold
                      tracking-widest
                      uppercase
                      text-slate-500
                      dark:text-zinc-400
                    "
                  >
                    Found {searchedVerses.length}
                  </p>
                </div>

                {searchedVerses.map((verse, idx) => (
                  <button
                    type="button"
                    key={`${verse.reference}-${idx}`}
                    onClick={() =>
                      onSelectVerse?.(verse)
                    }
                    className="
                      w-full
                      min-w-0
                      text-left
                      cursor-pointer

                      p-3
                      rounded-xl

                      border
                      border-slate-200
                      dark:border-zinc-800

                      bg-white
                      dark:bg-zinc-900

                      hover:bg-slate-50
                      dark:hover:bg-zinc-800

                      hover:border-slate-300
                      dark:hover:border-zinc-700

                      transition-colors
                    "
                  >
                    <p
                      className="
                        text-[13px]
                        font-semibold
                        leading-none
                        mb-1.5

                        text-slate-900
                        dark:text-white
                      "
                    >
                      {verse.reference}
                    </p>

                    <p
                      className="
                        text-[13px]
                        leading-relaxed
                        line-clamp-2

                        text-slate-600
                        dark:text-zinc-400
                      "
                    >
                      {verse.text}
                    </p>
                  </button>
                ))}
              </section>
            )}

            {/* No search results */}
            {searchedVerses.length === 0 &&
              !isLoading &&
              !error &&
              !currentVerse &&
              recentVerses.length === 0 &&
              favorites.length === 0 && (
                <div className="min-h-[320px] flex flex-col items-center justify-center text-center px-5 py-16">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-zinc-800 flex items-center justify-center mb-4">
                    <Search className="w-6 h-6 text-slate-400 dark:text-zinc-500" />
                  </div>
                  <p className="text-sm font-semibold text-slate-800 dark:text-zinc-100 mb-1.5">
                    Search for a verse
                  </p>
                  <p className="sidebar-narrow-copy max-w-[260px] text-xs leading-relaxed text-slate-500 dark:text-zinc-400">
                    Type a reference like <span className="font-medium text-slate-700 dark:text-zinc-300">John 3:16</span> or a keyword like <span className="font-medium text-slate-700 dark:text-zinc-300">grace</span> in the search bar above.
                  </p>
                </div>
              )}

            {/* Loading AI suggestions */}
            {searchedVerses.length === 0 &&
              isLoading && (
                <div
                  className="
                    flex flex-col
                    items-center justify-center
                    py-16
                    gap-3
                  "
                >
                  <Loader2
                    className="
                      w-6 h-6
                      animate-spin
                      text-slate-400
                    "
                  />

                  <p
                    className="
                      text-xs
                      text-slate-500
                      dark:text-zinc-400
                    "
                  >
                    Generating suggestions…
                  </p>
                </div>
              )}

            {/* Error */}
            {searchedVerses.length === 0 &&
              !isLoading &&
              error &&
              currentVerse && (
                <div className="text-center py-12">
                  <p
                    className="
                      text-sm
                      text-red-600
                      dark:text-red-400
                      mb-3
                    "
                  >
                    {error}
                  </p>

                  <button
                    type="button"
                    onClick={fetchSuggestions}
                    className="
                      text-xs
                      font-medium
                      text-slate-900
                      dark:text-white

                      underline
                      underline-offset-4

                      cursor-pointer
                    "
                  >
                    Try again
                  </button>
                </div>
              )}

            {/* AI Suggestions */}
            {searchedVerses.length === 0 &&
              !isLoading &&
              !error &&
              suggestions.length > 0 && (
                <section className="space-y-2 mt-5">
                  <div className="flex items-center gap-2 px-1 mb-2">
                    <Sparkles className="w-3.5 h-3.5 text-slate-400" />

                    <p
                      className="
                        text-[11px]
                        font-semibold
                        tracking-widest
                        uppercase

                        text-slate-500
                        dark:text-zinc-400
                      "
                    >
                      AI Suggestions
                    </p>
                  </div>

                  {suggestions.map((suggestion, index) => (
                    <button
                      type="button"
                      key={`${suggestion.reference}-${index}`}
                      onClick={() =>
                        onSelectSuggestion?.(
                          suggestion.reference
                        )
                      }
                      className="
                        w-full
                        min-w-0
                        text-left
                        cursor-pointer

                        p-3
                        rounded-xl

                        border
                        border-slate-200
                        dark:border-zinc-800

                        bg-white
                        dark:bg-zinc-900

                        hover:bg-slate-50
                        dark:hover:bg-zinc-800

                        hover:border-slate-300
                        dark:hover:border-zinc-700

                        transition-colors
                      "
                    >
                      <p
                        className="
                          text-[13px]
                          font-semibold
                          text-slate-900
                          dark:text-white
                          mb-1
                        "
                      >
                        {suggestion.reference}
                      </p>

                      <p
                        className="
                          text-xs
                          leading-relaxed
                          text-slate-500
                          dark:text-zinc-400
                        "
                      >
                        {suggestion.reason}
                      </p>
                    </button>
                  ))}
                </section>
              )}

            {/* No suggestions */}
            {searchedVerses.length === 0 &&
              !isLoading &&
              !error &&
              suggestions.length === 0 &&
              currentVerse && (
                <div
                  className="
                    flex flex-col
                    items-center
                    justify-center
                    text-center
                    py-16
                  "
                >
                  <div
                    className="
                      w-11 h-11
                      rounded-2xl

                      bg-slate-100
                      dark:bg-zinc-800

                      flex items-center justify-center
                      mb-3
                    "
                  >
                    <Sparkles
                      className="
                        w-5 h-5
                        text-slate-400
                        dark:text-zinc-500
                      "
                    />
                  </div>

                  <p
                    className="
                      text-xs
                      text-slate-500
                      dark:text-zinc-400
                    "
                  >
                    No suggestions available
                  </p>
                </div>
              )}

            {/* Empty state */}
            {searchedVerses.length === 0 &&
              !isLoading &&
              !error &&
              suggestions.length === 0 &&
              !currentVerse && (
                <div
                  className="
                    min-h-[320px]
                    flex flex-col
                    items-center justify-center
                    text-center
                    px-5
                    py-16
                  "
                >
                  <div
                    className="
                      w-12 h-12
                      rounded-2xl

                      bg-slate-100
                      dark:bg-zinc-800

                      flex items-center justify-center
                      mb-4
                    "
                  >
                    <BookOpen
                      className="
                        w-6 h-6
                        text-slate-400
                        dark:text-zinc-500
                      "
                    />
                  </div>

                  <p
                    className="
                      text-sm
                      font-semibold
                      text-slate-800
                      dark:text-zinc-100
                      mb-1.5
                    "
                  >
                    No verse selected
                  </p>

                  <p
                    className="
                      sidebar-narrow-copy
                      max-w-[260px]
                      text-xs
                      leading-relaxed
                      text-slate-500
                      dark:text-zinc-400
                    "
                  >
                    Select a verse to see related scriptures,
                    collections, and AI suggestions.
                  </p>
                </div>
              )}
              </div>
            )}
          </div>
        {isCollapsed && (
          <div className="flex-1 flex flex-col items-center gap-2 py-4">
            {LIBRARY_TABS.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={(event) => {
                    setActiveTab(tab.id)
                    handleToggle(event.currentTarget)
                  }}
                  className={`w-9 h-9 inline-flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                      : 'text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  aria-label={tab.label}
                  aria-pressed={isActive}
                  title={tab.label}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </button>
              )
            })}
          </div>
        )}
      </aside>


    </>
  )
}