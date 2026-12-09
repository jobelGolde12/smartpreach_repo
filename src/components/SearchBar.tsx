'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { Search, Loader2, X, Clock, Trash2 } from 'lucide-react'

interface SearchBarProps {
  onSearch: (query: string) => void
  isLoading?: boolean
  /** Error message from the last search — drives the animated warning border. */
  error?: string | null
  /** Called when the user clears the query (resets the warning state). */
  onClear?: () => void
}

const RECENT_KEY = 'smartpreach-recent-searches'
const MAX_RECENT = 8
const POPULAR_SHORTCUTS = ['John 3:16', 'Psalm 23', 'Romans 8:28', 'Philippians 4:13', 'love', 'grace', 'faith']

function loadRecent(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY)
    if (!raw) return []
    const arr = JSON.parse(raw)
    return Array.isArray(arr) ? arr.slice(0, MAX_RECENT) : []
  } catch { return [] }
}

function saveRecent(query: string) {
  try {
    const cur = loadRecent()
    const next = [query, ...cur.filter(q => q.toLowerCase() !== query.toLowerCase())].slice(0, MAX_RECENT)
    localStorage.setItem(RECENT_KEY, JSON.stringify(next))
  } catch {}
}

export default function SearchBar({ onSearch, isLoading, error, onClear }: SearchBarProps) {
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)
  const [recent, setRecent] = useState<string[]>([])
  const [highlight, setHighlight] = useState(-1)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const keepFocusRef = useRef(false)

  // Never let a background search steal focus from the input.
  // The input stays enabled while loading; we only restore focus if focus
  // was dropped entirely (e.g. mobile keyboard dismissal), never if the
  // user intentionally moved focus somewhere else.
  useEffect(() => {
    if (isLoading) {
      keepFocusRef.current = document.activeElement === inputRef.current
      return
    }
    const active = document.activeElement
    const focusLost = !active || active === document.body || active === document.documentElement
    if (keepFocusRef.current && focusLost) {
      inputRef.current?.focus()
    }
    keepFocusRef.current = false
  }, [isLoading])
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setFocused(false)
        setHighlight(-1)
      }
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  const triggerSearch = useCallback((q: string) => {
    const trimmed = q.trim()
    if (!trimmed) return
    saveRecent(trimmed)
    setRecent(loadRecent())
    onSearch(trimmed)
  }, [onSearch])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      if (debounceRef.current) clearTimeout(debounceRef.current)
      triggerSearch(query)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setQuery(value)
    setHighlight(-1)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (value.trim().length >= 2) {
      debounceRef.current = setTimeout(() => {
        triggerSearch(value)
      }, 300)
    }
  }

  const handleClear = () => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    setQuery('')
    setHighlight(-1)
    onClear?.()
    inputRef.current?.focus()
  }

  const selectSuggestion = (label: string) => {
    setQuery(label)
    setHighlight(-1)
    triggerSearch(label)
    // Keep the caret in the search field so the user can keep typing.
    requestAnimationFrame(() => inputRef.current?.focus())
  }

  // Keyboard navigation for the dropdown (recent + popular when empty)
  const dropdownItems = query.trim().length === 0
    ? [...recent.map(r => ({ label: r, type: 'recent' as const })), ...POPULAR_SHORTCUTS.filter(p => !recent.includes(p)).slice(0, 4).map(p => ({ label: p, type: 'popular' as const }))]
    : []

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!focused || dropdownItems.length === 0) {
      if (e.key === 'Escape') { (e.target as HTMLInputElement).blur(); setFocused(false) }
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlight(h => Math.min(h + 1, dropdownItems.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlight(h => Math.max(h - 1, 0))
    } else if (e.key === 'Enter' && highlight >= 0) {
      e.preventDefault()
      const item = dropdownItems[highlight]
      if (item) { selectSuggestion(item.label); setFocused(false) }
    } else if (e.key === 'Escape') {
      setFocused(false); setHighlight(-1); (e.target as HTMLInputElement).blur()
    }
  }

  const showDropdown = focused && dropdownItems.length > 0
  const hasError = Boolean(error)

  return (
    <div ref={containerRef} className="w-full min-w-0 relative">
      <form onSubmit={handleSubmit} className="w-full min-w-0" role="search" aria-label="Search Bible verses">
        <div className="relative flex items-center min-w-0">
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none shrink-0" />
            <input
              ref={inputRef}
              id="verse-search"
              type="text"
              role="combobox"
              value={query}
              onChange={handleChange}
              onFocus={() => { setFocused(true); setRecent(loadRecent()) }}
              onKeyDown={handleKeyDown}
              placeholder="John 3:16 or grace"
              className={`w-full h-9 pl-9 pr-8 text-[13px] sm:text-[13.5px] bg-white dark:bg-zinc-900 border rounded-lg outline-none placeholder:text-slate-400 dark:placeholder:text-zinc-500 transition-all ${
                hasError
                  ? 'search-warning-border border-amber-500 dark:border-amber-500'
                  : 'border-slate-200 dark:border-zinc-700 focus:border-slate-300 dark:focus:border-zinc-600 focus:ring-4 focus:ring-slate-100 dark:focus:ring-zinc-800'
              }`}
              aria-label="Search Bible verses"
              autoComplete="off"
              aria-expanded={showDropdown}
              aria-haspopup="listbox"
              aria-controls={showDropdown ? 'search-suggestions' : undefined}
              aria-activedescendant={highlight >= 0 ? `search-opt-${highlight}` : undefined}
              aria-invalid={hasError || undefined}
              aria-describedby={hasError ? 'verse-search-error' : undefined}
            />
            {hasError && (
              <p id="verse-search-error" role="alert" className="sr-only">
                {error}
              </p>
            )}
            {query ? (
              <button
                type="button"
                onClick={handleClear}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 inline-flex items-center justify-center rounded-md hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                aria-label="Clear search"
                tabIndex={-1}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <kbd className="hidden sm:inline-flex absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-[11px] font-medium text-slate-400 dark:text-zinc-500 border border-slate-200 dark:border-zinc-700 rounded px-1.5 py-0.5 bg-slate-50 dark:bg-zinc-800">/</kbd>
            )}
          </div>
          <button
            type="submit"
            disabled={isLoading || !query.trim()}
            aria-label="Search"
            title="Search"
            className="ml-1.5 h-9 w-9 inline-flex items-center justify-center rounded-lg bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-zinc-100 disabled:bg-slate-200 dark:disabled:bg-zinc-800 disabled:text-slate-400 dark:disabled:text-zinc-600 disabled:cursor-not-allowed text-white dark:text-slate-900 transition-colors cursor-pointer shrink-0"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          </button>
        </div>
      </form>

      {showDropdown && (
        <div
          id="search-suggestions"
          role="listbox"
          className="absolute left-0 right-10 sm:right-12 top-[calc(100%+6px)] bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-xl shadow-lg overflow-hidden z-50 max-h-[320px] overflow-y-auto"
        >
          {recent.length > 0 && (
            <>
              <div className="flex items-center justify-between px-3 pt-2.5 pb-1">
                <span className="text-[11px] font-semibold tracking-widest uppercase text-slate-400 flex items-center gap-1.5"><Clock className="w-3 h-3" /> Recent</span>
                <button
                  type="button"
                  onClick={() => { localStorage.removeItem(RECENT_KEY); setRecent([]); setHighlight(-1) }}
                  className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" /> Clear
                </button>
              </div>
              {recent.map((r, i) => (
                <button
                  key={`recent-${r}`}
                  id={`search-opt-${i}`}
                  role="option"
                  aria-selected={highlight === i}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => selectSuggestion(r)}
                  className={`w-full text-left px-3 py-2 text-[13px] flex items-center gap-2.5 transition-colors cursor-pointer ${highlight === i ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900' : 'hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300'}`}
                >
                  <Clock className={`w-3.5 h-3.5 shrink-0 ${highlight === i ? 'text-white/70 dark:text-slate-500' : 'text-slate-400'}`} />
                  <span className="truncate">{r}</span>
                </button>
              ))}
            </>
          )}
          <div className="px-3 pt-2 pb-1">
            <span className="text-[11px] font-semibold tracking-widest uppercase text-slate-400">Try</span>
          </div>
          {POPULAR_SHORTCUTS.filter(p => !recent.includes(p)).slice(0, 4).map((p, idx) => {
            const absIdx = recent.length + idx
            return (
              <button
                key={`pop-${p}`}
                id={`search-opt-${absIdx}`}
                role="option"
                aria-selected={highlight === absIdx}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => selectSuggestion(p)}
                className={`w-full text-left px-3 py-2 text-[13px] flex items-center gap-2.5 transition-colors cursor-pointer ${highlight === absIdx ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900' : 'hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-400'}`}
              >
                <Search className={`w-3.5 h-3.5 shrink-0 ${highlight === absIdx ? 'text-white/70 dark:text-slate-500' : 'text-slate-400'}`} />
                {p}
              </button>
            )
          })}
          <div className="px-3 py-2 border-t border-slate-100 dark:border-zinc-800 mt-1">
            <p className="text-[11px] text-slate-400">Press <kbd className="px-1 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-[10px]">↵</kbd> to search • <kbd className="px-1 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-[10px]">Esc</kbd> to close</p>
          </div>
        </div>
      )}
    </div>
  )
}
