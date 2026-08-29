'use client'

import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Sparkles, Loader2, X } from 'lucide-react'
import { BibleVerse } from '@/lib/bibleApi'
import { getRecentVerses, getFavorites } from '@/lib/serverActions'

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
const [errorRecent, setErrorRecent] = useState<string | null>(null)
const [favorites, setFavorites] = useState<BibleVerse[]>([])
const [loadingFavorites, setLoadingFavorites] = useState(false)
const [errorFavorites, setErrorFavorites] = useState<string | null>(null)

  useEffect(() => {
    if (currentVerse?.reference && currentVerse?.text) fetchSuggestions()
    else setSuggestions([])
  }, [currentVerse?.reference, currentVerse?.text])
useEffect(() => {
  const fetchRecent = async () => {
    setLoadingRecent(true)
    setErrorRecent(null)
    try {
      const data = await getRecentVerses()
      setRecentVerses(data.map((v) => ({
        book_name: v.book,
        book_id: v.book,
        chapter: v.chapter,
        verse: v.verse,
        text: v.text,
        reference: v.reference,
      })))
    } catch (err) {
      setErrorRecent('Failed to load recent verses')
    } finally {
      setLoadingRecent(false)
    }
  }
  fetchRecent()
  }, [])

  useEffect(() => {
    const fetchFavorites = async () => {
      setLoadingFavorites(true)
      setErrorFavorites(null)
      try {
        const data = await getFavorites()
        setFavorites(data.map((v) => ({
          book_name: v.book,
          book_id: v.book,
          chapter: v.chapter,
          verse: v.verse,
          text: v.text,
          reference: v.reference,
        })))
      } catch (err) {
        setErrorFavorites('Failed to load favorites')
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
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reference: currentVerse.reference, text: currentVerse.text }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to get suggestions')
      setSuggestions(data.suggestions || [])
    } catch {
      setError('Failed to load suggestions')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      {isMobileOpen && <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-[1px] z-30 lg:hidden" onClick={onCloseMobile} aria-hidden="true" />}

      <aside
        className={`
          ${isCollapsed ? 'w-14' : 'w-[85vw] max-w-[340px] lg:w-[340px]'}
          bg-white dark:bg-zinc-900 border-l border-slate-200 dark:border-zinc-800
          flex flex-col shrink-0
          transition-all duration-200
          lg:translate-x-0 fixed inset-y-0 right-0 z-50 lg:z-40 lg:static
          ${isMobileOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
          h-full pb-[88px] lg:pb-0
        `}
      >
        <div className="h-12 px-3 flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 shrink-0">
          {!isCollapsed ? (
            <>
              <h2 className="text-[13px] font-semibold tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-slate-500" />
                {searchedVerses.length > 0 ? 'Search Results' : 'Related'}
              </h2>
              <div className="flex items-center gap-1">
                {onToggleCollapse && (
                  <button
                    onClick={onToggleCollapse}
                    className="w-7 h-7 inline-flex items-center justify-center rounded-md hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-500 hover:text-slate-700 dark:text-zinc-400 transition-colors cursor-pointer"
                    aria-label="Collapse"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={onCloseMobile}
                  className="lg:hidden w-7 h-7 inline-flex items-center justify-center rounded-md hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <button
              onClick={onToggleCollapse}
              className="mx-auto w-7 h-7 inline-flex items-center justify-center rounded-md hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-500 transition-colors cursor-pointer"
              aria-label="Expand"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
        </div>

        {!isCollapsed ? (
          <div className="flex-1 overflow-y-auto custom-scrollbar p-3">
            {/* Favorites Section */}
            <div className="space-y-2 mt-4">
              <p className="text-[11px] font-semibold tracking-widest uppercase text-slate-500 dark:text-zinc-400 px-1 mb-1">Favorites</p>
              {loadingFavorites && (
                <div className="flex items-center justify-center py-2">
                  <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                </div>
              )}
              {!loadingFavorites && errorFavorites && (
                <p className="text-xs text-red-500 px-1">{errorFavorites}</p>
              )}
              {!loadingFavorites && !errorFavorites && favorites.length === 0 && (
                <p className="text-xs text-slate-400 px-1">No favorites yet</p>
              )}
              {!loadingFavorites && favorites.length > 0 && (
                <ul className="space-y-1">
                  {favorites.map((verse) => (
                    <li
                      key={verse.reference}
                      onClick={() => onSelectVerse?.(verse)}
                      className="cursor-pointer py-1 hover:bg-slate-50 dark:hover:bg-zinc-800 rounded px-1"
                    >
                      <span className="block truncate text-xs text-slate-700 dark:text-zinc-300">{verse.reference}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Recent Verses Section */}
            <div className="space-y-2">
              <p className="text-[11px] font-semibold tracking-widest uppercase text-slate-500 dark:text-zinc-400 px-1 mb-1">Recent Verses</p>
              <ul className="space-y-1">
                {recentVerses.map((verse) => (
                  <li
                    key={verse.verse}
                    onClick={() => onSelectVerse?.(verse)}
                    className="cursor-pointer py-1 hover:bg-slate-100 dark:hover:bg-zinc-800"
                  >
                    <span className="block truncate">{verse.reference}</span>
                  </li>
                ))}
              </ul>
            </div>
            {searchedVerses.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] font-semibold tracking-widest uppercase text-slate-500 dark:text-zinc-400 px-1 mb-1">
                  Found {searchedVerses.length}
                </p>
                {searchedVerses.map((verse, idx) => (
                  <button
                    key={`${verse.reference}-${idx}`}
                    onClick={() => onSelectVerse?.(verse)}
                    className="w-full text-left p-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700 transition-colors group cursor-pointer"
                  >
                    <p className="text-[13px] font-semibold text-slate-900 dark:text-white leading-none mb-1.5">{verse.reference}</p>
                    <p className="text-[13px] leading-relaxed text-slate-600 dark:text-zinc-400 line-clamp-2">{verse.text}</p>
                  </button>
                ))}
              </div>
            )}

            {searchedVerses.length === 0 && isLoading && (
              <div className="flex flex-col items-center justify-center py-16 gap-3">
                <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
                <p className="text-xs text-slate-500 dark:text-zinc-400">Generating suggestions…</p>
              </div>
            )}

            {searchedVerses.length === 0 && !isLoading && error && (
              <div className="text-center py-12">
                <p className="text-sm text-red-600 dark:text-red-400 mb-3">{error}</p>
                <button onClick={fetchSuggestions} className="text-xs font-medium text-slate-900 dark:text-white underline underline-offset-4 cursor-pointer">
                  Try again
                </button>
              </div>
            )}

            {searchedVerses.length === 0 && !isLoading && !error && suggestions.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] font-semibold tracking-widest uppercase text-slate-500 dark:text-zinc-400 px-1 mb-1">AI Suggestions</p>
                {suggestions.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => onSelectSuggestion?.(s.reference)}
                    className="w-full text-left p-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700 transition-colors cursor-pointer"
                  >
                    <p className="text-[13px] font-semibold text-slate-900 dark:text-white mb-1">{s.reference}</p>
                    <p className="text-xs leading-relaxed text-slate-500 dark:text-zinc-400">{s.reason}</p>
                  </button>
                ))}
              </div>
            )}

            {searchedVerses.length === 0 && !isLoading && !error && suggestions.length === 0 && currentVerse && (
              <div className="text-center py-16">
                <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-zinc-800 flex items-center justify-center mx-auto mb-3">
                  <Sparkles className="w-5 h-5 text-slate-400" />
                </div>
                <p className="text-xs text-slate-500 dark:text-zinc-400">No suggestions available</p>
              </div>
            )}

            {searchedVerses.length === 0 && !isLoading && !error && suggestions.length === 0 && !currentVerse && (
              <div className="text-center py-16">
                <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-zinc-800 flex items-center justify-center mx-auto mb-3">
                  <Sparkles className="w-5 h-5 text-slate-400" />
                </div>
                <p className="text-sm font-medium text-slate-700 dark:text-zinc-200 mb-1">No verse selected</p>
                <p className="text-xs leading-relaxed text-slate-500 dark:text-zinc-400 max-w-[220px] mx-auto">Select a verse to see related scriptures and AI suggestions.</p>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center gap-2 py-6">
            <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-zinc-800 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-slate-400" />
            </div>
            <span className="text-[10px] font-semibold tracking-widest uppercase text-slate-400 writing-vertical">Related</span>
          </div>
        )}
      </aside>
    </>
  )
}
