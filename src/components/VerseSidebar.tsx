'use client'

import { useEffect, useState } from 'react'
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
} from 'lucide-react'

import { BibleVerse } from '@/lib/bibleApi'
import { getRecentVerses, getFavorites } from '@/lib/serverActions'
import CollectionsPanel from './CollectionsPanel'

interface AiSuggestion {
  reference: string
  reason: string
}

interface VerseSidebarProps {
  currentVerse?: { reference: string; text: string } | null
  onSelectSuggestion?: (reference: string) => void
  isMobileOpen?: boolean
  onCloseMobile?: () => void
  isCollapsed?: boolean
  onToggleCollapse?: () => void
  searchedVerses?: BibleVerse[]
  onSelectVerse?: (verse: BibleVerse) => void
  /** Desktop width in pixels (controlled by parent for resizing) */
  desktopWidth?: number
  /** Props for the resize handle element */
  resizeHandleProps?: {
    onMouseDown: (e: React.MouseEvent) => void
    onTouchStart: (e: React.TouchEvent) => void
    onDoubleClick: () => void
    style?: React.CSSProperties
    className?: string
  }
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
  desktopWidth,
  resizeHandleProps,
}: VerseSidebarProps) {
  const [suggestions, setSuggestions] = useState<AiSuggestion[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [recentVerses, setRecentVerses] = useState<BibleVerse[]>([])
  const [loadingRecent, setLoadingRecent] = useState(false)

  const [favorites, setFavorites] = useState<BibleVerse[]>([])
  const [loadingFavorites, setLoadingFavorites] = useState(false)

  useEffect(() => {
    if (currentVerse?.reference && currentVerse?.text) {
      fetchSuggestions()
    } else {
      setSuggestions([])
      setError(null)
    }
  }, [currentVerse?.reference, currentVerse?.text])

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

  const fetchSuggestions = async () => {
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
        className={`
          bg-white dark:bg-zinc-900
          border-l border-slate-200 dark:border-zinc-800

          flex flex-col
          min-w-0
          overflow-hidden

          transition-[width,transform,flex-basis]
          duration-200

          fixed inset-y-0 right-0 z-50
          h-full

          lg:static
          lg:z-40
          lg:h-full
          lg:translate-x-0

          ${
            isCollapsed
              ? `
                w-14
                shrink-0
                flex-none
              `
              : desktopWidth
                ? `
                  w-[88vw]
                  max-w-[420px]

                  lg:w-auto
                  lg:max-w-none
                  lg:shrink-0
                  lg:grow-0
                `
                : `
                  w-[88vw]
                  max-w-[420px]

                  lg:w-auto
                  lg:max-w-none
                  lg:basis-[20%]
                  lg:shrink-0
                  lg:grow-0
                  lg:min-w-[300px]
                `
          }

          ${
            isMobileOpen
              ? 'translate-x-0'
              : 'translate-x-full lg:translate-x-0'
          }

          pb-[88px]
          lg:pb-0
        `}
        style={desktopWidth && !isCollapsed ? { width: `${desktopWidth}px` } : undefined}
      >

        {/* Header */}
        <div
          className="
            h-12
            px-4
            shrink-0
            flex items-center justify-between
            border-b border-slate-200
            dark:border-zinc-800
          "
        >
          {!isCollapsed ? (
            <>
              <h2
                className="
                  flex items-center gap-2
                  text-[13px]
                  font-semibold
                  tracking-tight
                  text-slate-900
                  dark:text-white
                "
              >
                {searchedVerses.length > 0 ? (
                  <Search className="w-4 h-4 text-slate-500" />
                ) : (
                  <Network className="w-4 h-4 text-slate-500" />
                )}

                <span>
                  {searchedVerses.length > 0
                    ? 'Search Results'
                    : 'Related'}
                </span>
              </h2>

              <div className="flex items-center gap-1">
                {onToggleCollapse && (
                  <button
                    type="button"
                    onClick={onToggleCollapse}
                    className="
                      w-8 h-8
                      inline-flex items-center justify-center
                      rounded-lg

                      text-slate-500
                      dark:text-zinc-400

                      hover:bg-slate-100
                      hover:text-slate-900

                      dark:hover:bg-zinc-800
                      dark:hover:text-white

                      transition-colors
                      cursor-pointer
                    "
                    aria-label="Collapse related sidebar"
                    title="Collapse sidebar"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={onCloseMobile}
                  className="
                    lg:hidden
                    w-8 h-8
                    inline-flex items-center justify-center
                    rounded-lg

                    text-slate-500

                    hover:bg-slate-100
                    dark:hover:bg-zinc-800

                    transition-colors
                    cursor-pointer
                  "
                  aria-label="Close sidebar"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="
                mx-auto
                w-8 h-8
                inline-flex items-center justify-center
                rounded-lg

                text-slate-500
                dark:text-zinc-400

                hover:bg-slate-100
                dark:hover:bg-zinc-800

                transition-colors
                cursor-pointer
              "
              aria-label="Expand related sidebar"
              title="Expand sidebar"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
        </div>

        {!isCollapsed ? (
          <div
            className="
              flex-1
              min-h-0
              overflow-y-auto
              overflow-x-hidden
              custom-scrollbar
              p-4
            "
          >
            {/* Collections */}
            <CollectionsPanel
              currentReference={currentVerse?.reference || null}
              onSelectReference={(ref) =>
                onSelectSuggestion?.(ref)
              }
            />

            {/* Favorites */}
            {showFavorites && (
              <section className="mt-5">
                <div className="flex items-center gap-2 px-1 mb-2">
                  <Heart className="w-3.5 h-3.5 text-slate-400" />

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
                    Favorites
                  </p>
                </div>

                <ul className="space-y-1">
                  {favorites.map((verse) => (
                    <li key={verse.reference}>
                      <button
                        type="button"
                        onClick={() =>
                          onSelectVerse?.(verse)
                        }
                        className="
                          w-full
                          text-left
                          cursor-pointer

                          py-2
                          px-2.5
                          rounded-lg

                          hover:bg-slate-50
                          dark:hover:bg-zinc-800

                          transition-colors
                        "
                      >
                        <span
                          className="
                            block truncate
                            text-xs
                            font-medium
                            text-slate-700
                            dark:text-zinc-300
                          "
                        >
                          {verse.reference}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Recent verses */}
            {showRecent && (
              <section className="mt-5">
                <div className="flex items-center gap-2 px-1 mb-2">
                  <History className="w-3.5 h-3.5 text-slate-400" />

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
                    Recent Verses
                  </p>
                </div>

                <ul className="space-y-1">
                  {recentVerses.map((verse) => (
                    <li
                      key={`${verse.reference}-${verse.verse}`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          onSelectVerse?.(verse)
                        }
                        className="
                          w-full
                          text-left
                          cursor-pointer

                          py-2
                          px-2.5
                          rounded-lg

                          hover:bg-slate-50
                          dark:hover:bg-zinc-800

                          transition-colors
                        "
                      >
                        <span
                          className="
                            block truncate
                            text-xs
                            font-medium
                            text-slate-700
                            dark:text-zinc-300
                          "
                        >
                          {verse.reference}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Search results */}
            {searchedVerses.length > 0 && (
              <section className="space-y-2 mt-5">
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
                  <p className="max-w-[260px] text-xs leading-relaxed text-slate-500 dark:text-zinc-400">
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
        ) : (
          <div
            className="
              flex-1
              flex flex-col
              items-center justify-center
              gap-3
              py-6
            "
          >
            <div
              className="
                w-9 h-9
                rounded-xl

                bg-slate-100
                dark:bg-zinc-800

                flex items-center justify-center
              "
            >
              <Network
                className="
                  w-4 h-4
                  text-slate-400
                "
              />
            </div>

            <span
              className="
                text-[10px]
                font-semibold
                tracking-widest
                uppercase
                text-slate-400
                writing-vertical
              "
            >
              Related
            </span>
          </div>
        )}
      </aside>

      {/* Resize handle — left edge of right sidebar, desktop only */}
      {resizeHandleProps && !isCollapsed && (
        <div
          onMouseDown={resizeHandleProps.onMouseDown}
          onTouchStart={resizeHandleProps.onTouchStart}
          onDoubleClick={resizeHandleProps.onDoubleClick}
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize right sidebar. Double-click to reset."
          title="Drag to resize. Double-click to reset."
          className={`resize-handle-right ${resizeHandleProps.className || ''}`}
          style={{
            ...resizeHandleProps.style,
            width: '6px',
            flexShrink: 0,
            position: 'relative',
            zIndex: 41,
          }}
        />
      )}
    </>
  )
}