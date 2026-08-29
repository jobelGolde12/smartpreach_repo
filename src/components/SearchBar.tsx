'use client'

import { useState } from 'react'
import { Search, Loader2 } from 'lucide-react'

interface SearchBarProps {
  onSearch: (query: string) => void
  isLoading?: boolean
}

export default function SearchBar({ onSearch, isLoading }: SearchBarProps) {
  const [query, setQuery] = useState('')
  const [debounceTimer, setDebounceTimer] = useState<NodeJS.Timeout | null>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      onSearch(query)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setQuery(value)
    if (debounceTimer) clearTimeout(debounceTimer)
    const timer = setTimeout(() => {
      if (value.trim()) {
        onSearch(value)
      }
    }, 300)
    setDebounceTimer(timer)
  }

  return (
    <form onSubmit={handleSubmit} className="w-full min-w-0">
      <div className="relative flex items-center gap-1.5 sm:gap-2 min-w-0">
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none shrink-0" />
          <input
            id="verse-search"
            type="text"
            value={query}
            onChange={handleChange}
            placeholder="Search — John 3:16 or grace"
            className="w-full h-9 pl-9 pr-8 text-[13px] sm:text-[13.5px] bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-lg outline-none placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:border-slate-300 dark:focus:border-zinc-600 focus:ring-4 focus:ring-slate-100 dark:focus:ring-zinc-800 transition-all"
            disabled={isLoading}
            aria-label="Search Bible verses"
          />
          <kbd className="hidden sm:inline-flex absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-[11px] font-medium text-slate-400 dark:text-zinc-500 border border-slate-200 dark:border-zinc-700 rounded px-1.5 py-0.5 bg-slate-50 dark:bg-zinc-800">/</kbd>
        </div>
        <button
          type="submit"
          disabled={isLoading || !query.trim()}
          aria-label="Search"
          className="h-9 w-9 sm:w-auto sm:px-4 inline-flex items-center justify-center rounded-lg bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-zinc-100 disabled:bg-slate-300 dark:disabled:bg-zinc-700 disabled:text-white dark:disabled:text-zinc-500 disabled:cursor-not-allowed text-white dark:text-slate-900 text-[13px] font-medium transition-colors cursor-pointer shrink-0"
        >
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><span className="hidden sm:inline">Search</span><Search className="w-4 h-4 sm:hidden" /></>}
        </button>
      </div>
    </form>
  )
}
