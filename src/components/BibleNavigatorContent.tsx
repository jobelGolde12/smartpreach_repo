'use client'

import { useState } from 'react'
import { BIBLE_BOOKS, BibleBook } from '@/lib/bibleData'
import { BibleVerse } from '@/lib/bibleApi'
import { BookOpen, ChevronRight, Loader2, Search } from 'lucide-react'

type ViewState = 'books' | 'chapters' | 'verses' | 'menu'

interface BibleNavigatorContentProps {
  onSelectVerse: (verse: BibleVerse) => void
  onViewStateChange?: (state: ViewState) => void
  isCollapsed?: boolean
}

export default function BibleNavigatorContent({
  onSelectVerse,
  onViewStateChange,
}: BibleNavigatorContentProps) {
  const [viewState, setViewState] = useState<ViewState>('books')
  const [selectedBook, setSelectedBook] = useState<BibleBook | null>(null)
  const [selectedChapter, setSelectedChapter] = useState<number | null>(null)
  const [verses, setVerses] = useState<BibleVerse[]>([])
  const [loadingVerses, setLoadingVerses] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTestament, setSelectedTestament] = useState<'Old' | 'New' | 'All'>('All')

  const filteredBooks = BIBLE_BOOKS.filter((book) => {
    const matchesSearch =
      book.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.testament.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesTestament = selectedTestament === 'All' || book.testament === selectedTestament
    return matchesSearch && matchesTestament
  })

  const groupedBooks = {
    Old: filteredBooks.filter((b) => b.testament === 'Old'),
    New: filteredBooks.filter((b) => b.testament === 'New'),
  }

  const handleBookSelect = (book: BibleBook) => {
    setSelectedBook(book)
    setSelectedChapter(null)
    setVerses([])
    setViewState('chapters')
  }

  const handleChapterSelect = async (chapter: number) => {
    setSelectedChapter(chapter)
    setLoadingVerses(true)
    setViewState('verses')
    try {
      const reference = `${selectedBook!.name} ${chapter}`
      const response = await fetch(`/api/verses?q=${encodeURIComponent(reference)}&type=auto`)
      const data = await response.json()
      setVerses(data.verses?.length ? data.verses : [])
    } catch {
      setVerses([])
    } finally {
      setLoadingVerses(false)
    }
  }

  const handleBack = () => {
    if (viewState === 'verses') {
      setViewState('chapters')
      setVerses([])
      onViewStateChange?.('chapters')
    } else if (viewState === 'chapters') {
      setViewState('books')
      setSelectedBook(null)
      setSelectedChapter(null)
      onViewStateChange?.('books')
     } else if (viewState === 'books') {
       onViewStateChange?.('menu')
     }
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="p-3 border-b border-slate-100 dark:border-zinc-800 space-y-3 shrink-0">
        {viewState !== 'books' && (
          <button
            onClick={handleBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5 rotate-180" />
            {viewState === 'verses' ? 'Back to chapters' : 'Back to books'}
          </button>
        )}

        {viewState === 'books' && (
          <>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search books..."
                className="w-full min-w-0 h-8 pl-8 pr-3 text-xs bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-lg outline-none placeholder:text-slate-400 focus:bg-white dark:focus:bg-zinc-900 focus:border-slate-300 dark:focus:border-zinc-600 transition-colors"
              />
            </div>

            <div className="flex gap-1.5">
              {(['All', 'Old', 'New'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setSelectedTestament(t)}
                  className={`flex-1 h-7 rounded-full text-xs font-medium transition-colors cursor-pointer ${selectedTestament === t ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900' : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-200 dark:hover:bg-zinc-700'}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-3">
        {viewState === 'books' && (
          <div className="space-y-5">
            {Object.entries(groupedBooks).map(([testament, books]) =>
              books.length > 0 ? (
                <div key={testament}>
                  <h3 className="text-[11px] font-semibold tracking-widest uppercase text-slate-500 dark:text-zinc-400 px-1 mb-2">
                    {testament} Testament
                  </h3>
                  <div className="space-y-1">
                    {books.map((book) => (
                      <button
                        key={book.name}
                        onClick={() => handleBookSelect(book)}
                        className="w-full flex items-center justify-between px-2.5 py-2.5 text-left rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-800 border border-transparent hover:border-slate-200 dark:hover:border-zinc-700 transition-colors group cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span className="w-7 h-7 rounded-md bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 flex items-center justify-center text-[11px] font-semibold text-slate-700 dark:text-zinc-200 shrink-0">
                            {book.name[0]}
                          </span>
                          <span className="text-[13px] font-medium text-slate-900 dark:text-zinc-100 truncate">{book.name}</span>
                        </span>
                        <span className="text-xs text-slate-500 dark:text-zinc-400 shrink-0 ml-2">{book.chapters} ch</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null
            )}
            {filteredBooks.length === 0 && (
              <div className="text-center py-12">
                <BookOpen className="w-8 h-8 text-slate-300 dark:text-zinc-600 mx-auto mb-2" />
                <p className="text-xs text-slate-500 dark:text-zinc-400">No books found</p>
              </div>
            )}
          </div>
        )}

        {viewState === 'chapters' && selectedBook && (
          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{selectedBook.name}</h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">{selectedBook.chapters} chapters — select one</p>
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {Array.from({ length: selectedBook.chapters }, (_, i) => i + 1).map((chapter) => (
                <button
                  key={chapter}
                  onClick={() => handleChapterSelect(chapter)}
                  className={`h-9 flex items-center justify-center rounded-lg text-xs font-medium transition-colors cursor-pointer ${selectedChapter === chapter ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900' : 'bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 border border-transparent'}`}
                >
                  {chapter}
                </button>
              ))}
            </div>
          </div>
        )}

        {viewState === 'verses' && (
          <div className="space-y-3">
            <div className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                {selectedBook!.name} {selectedChapter}
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400">{verses.length} verses</p>
            </div>

            {loadingVerses ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
              </div>
            ) : verses.length > 0 ? (
              <div className="space-y-1.5">
                {verses.map((verse) => (
                  <button
                    key={verse.verse}
                    onClick={() => onSelectVerse(verse)}
                    className="w-full text-left p-3 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 hover:border-slate-300 dark:hover:border-zinc-600 transition-colors group cursor-pointer"
                  >
                    <div className="flex items-start gap-2.5">
                      <span className="shrink-0 w-6 h-6 rounded-md bg-slate-900 dark:bg-white flex items-center justify-center text-white dark:text-slate-900 text-xs font-semibold">
                        {verse.verse}
                      </span>
                      <p className="text-[13px] leading-relaxed text-slate-600 dark:text-zinc-300 line-clamp-3 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                        {verse.text}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <BookOpen className="w-8 h-8 text-slate-300 dark:text-zinc-600 mx-auto mb-2" />
                <p className="text-xs text-slate-500 dark:text-zinc-400">No verses found</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
