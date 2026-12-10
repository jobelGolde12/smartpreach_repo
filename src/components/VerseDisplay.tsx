'use client'

import { BibleVerse } from '@/lib/bibleApi'
import { useState, useEffect, useRef } from 'react'
import { BookOpen, Maximize2, Minimize2, ChevronLeft, ChevronRight, Loader2, Heart, ListMusic, Copy, Share2, Check } from 'lucide-react'
import { addToFavorites, removeFromFavorites, getFavorites, findVerseIdByReference, listPlaylists, addPlaylistItem, saveVerse } from '@/lib/serverActions'
import { usePreferences } from './PreferencesProvider'
import { useToast } from './Toast'
import { getFontFamilyClass, getFontScale } from '@/lib/typography'

interface VerseDisplayProps {
  verse: BibleVerse | null
  secondaryVerse?: BibleVerse | null
  parallelMode?: boolean
  isLoading?: boolean
  onNextVerse?: () => void
  onPreviousVerse?: () => void
  onSearch?: (query: string) => void
  canGoNext?: boolean
  canGoPrevious?: boolean
  selectedLanguage?: string
}

export default function VerseDisplay({
  verse,
  secondaryVerse,
  parallelMode,
  isLoading,
  onNextVerse,
  onPreviousVerse,
  canGoNext = false,
  canGoPrevious = false,
  onSearch,
  selectedLanguage = 'English',
}: VerseDisplayProps) {
  const { preferences } = usePreferences()
  const { toast } = useToast()
  const [isModal, setIsModal] = useState(false)
  const [isNavigating, setIsNavigating] = useState(false)
  const [translatedText, setTranslatedText] = useState<string>('')
  const [isTranslating, setIsTranslating] = useState(false)
  const [textVisible, setTextVisible] = useState(true)
  const [isFavorited, setIsFavorited] = useState(false)
  const [favoriteLoading, setFavoriteLoading] = useState(false)
  const [showPlaylistMenu, setShowPlaylistMenu] = useState(false)
  const [playlistList, setPlaylistList] = useState<{ id: number; title: string }[]>([])
  const [addingToPlaylist, setAddingToPlaylist] = useState<number | null>(null)
  const [copied, setCopied] = useState(false)

  const translateText = async (text: string, targetLanguage: string) => {
    if (targetLanguage === 'English') return text
    try {
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, targetLanguage }),
      })
      const data = await response.json()
      return data.translatedText || text
    } catch {
      return text
    }
  }

  const handleLanguageChange = async (language: string) => {
    if (!verse) return
    setTextVisible(false)
    await new Promise((r) => setTimeout(r, 180))
    if (language !== 'English') {
      setIsTranslating(true)
      const translated = await translateText(verse.text, language)
      setTranslatedText(translated)
      setIsTranslating(false)
    } else {
      setTranslatedText('')
    }
    await new Promise((r) => setTimeout(r, 80))
    setTextVisible(true)
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (verse) handleLanguageChange(selectedLanguage)
  }, [selectedLanguage, verse])

  const displayText = translatedText || verse?.text || ''
  const isLongText = displayText.length > 520

  const fontMod = getFontScale(preferences.fontSize)
  const verseFontClass = getFontFamilyClass(preferences.fontFamily)
  // Use inline style for dynamic sizing (Tailwind cannot purge dynamic arbitrary values)
  const getVerseStyle = (): React.CSSProperties => {
    const len = displayText.length
    let base = 20
    if (len > 800) base = 15
    else if (len > 550) base = 16
    else if (len > 350) base = 18
    else if (len > 200) base = 20
    else base = 22
    // scale and clamp for mobile-friendly
    const size = Math.round(base * fontMod)
    return { fontSize: `${size}px`, lineHeight: len > 350 ? '1.6' : '1.45' }
  }
  const getVerseClass = () => {
    const len = displayText.length
    if (len > 350) return 'leading-relaxed'
    return 'leading-[1.45]'
  }

  const getModalVerseStyle = (): React.CSSProperties => {
    const len = displayText.length
    let base = 40
    if (len > 800) base = 22
    else if (len > 550) base = 26
    else if (len > 350) base = 30
    const size = Math.round(base * fontMod)
    return {
      fontSize: `clamp(1.05rem, 3.2vw, ${size}px)`,
      lineHeight: len > 350 ? 1.55 : 1.4,
    }
  }

  // Cache the last checked favorite reference to avoid redundant DB calls
  const lastCheckedRef = useRef<string | null>(null)

  useEffect(() => {
    const checkFavorite = async () => {
      if (!verse) {
        setIsFavorited(false)
        lastCheckedRef.current = null
        return
      }
      if (lastCheckedRef.current === verse.reference) return
      lastCheckedRef.current = verse.reference
      try {
        const favorites = await getFavorites()
        setIsFavorited(favorites.some((f) => f.reference === verse.reference))
      } catch {
        setIsFavorited(false)
      }
    }
    checkFavorite()
  }, [verse])

  const toggleModal = () => setIsModal((prev) => !prev)

  const toggleFavorite = async () => {
    if (!verse) return
    setFavoriteLoading(true)
    try {
      const favorites = await getFavorites()
      const isFav = favorites.some((f) => f.reference === verse.reference)
      let verseId = await findVerseIdByReference(verse.reference)
      if (!verseId) {
        // The display-save request may still be in flight; ensure the verse exists
        // before creating the favorite instead of failing the interaction.
        await saveVerse({
          book: verse.book_name,
          chapter: verse.chapter,
          verse: verse.verse,
          text: verse.text,
          translation: 'kjv',
          reference: verse.reference,
        })
        verseId = await findVerseIdByReference(verse.reference)
      }
      if (!verseId) {
        toast('Could not save this verse. Please try again.', 'error')
        return
      }
      if (isFav) {
        await removeFromFavorites(verseId)
        setIsFavorited(false)
        toast('Removed from favorites', 'info')
      } else {
        await addToFavorites(verseId)
        setIsFavorited(true)
        toast('Added to favorites')
      }
    } catch (e) {
      console.error('Favorite toggle failed:', e)
      toast('Failed to update favorite', 'error')
    } finally {
      setFavoriteLoading(false)
    }
  }

  const handleCopy = async () => {
    if (!verse) return
    const text = `${verse.reference} — "${displayText}"`
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      toast('Copied to clipboard')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback for older browsers
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
      setCopied(true)
      toast('Copied to clipboard')
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleShare = async () => {
    if (!verse) return
    const text = `${verse.reference} — "${displayText}"`
    if (navigator.share) {
      try { await navigator.share({ title: verse.reference, text }) } catch {}
    } else {
      await handleCopy()
    }
  }

  const handlePreviousVerse = () => {
    if (canGoPrevious && onPreviousVerse) {
      setIsNavigating(true)
      onPreviousVerse()
      setTimeout(() => setIsNavigating(false), 500)
    }
  }
  const handleNextVerse = () => {
    if (canGoNext && onNextVerse) {
      setIsNavigating(true)
      onNextVerse()
      setTimeout(() => setIsNavigating(false), 500)
    }
  }

  useEffect(() => {
    const isTyping = () => {
      const el = document.activeElement as HTMLElement | null
      if (!el) return false
      const tag = el.tagName
      return tag === 'INPUT' || tag === 'TEXTAREA' || el.isContentEditable
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (isTyping()) return
      // A sidebar handle already consumed this key (resize, collapse, cancel).
      if (e.defaultPrevented) return
      // Arrow keys on a sidebar resize handle must not change the verse.
      if ((e.target as Element | null)?.closest?.('[role="separator"]')) return
      if (e.key === 'Escape' && isModal) {
        e.preventDefault()
        setIsModal(false)
        return
      }
      if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && verse) {
        e.preventDefault()
        setIsModal((prev) => !prev)
        return
      }
      if (e.key === 'ArrowLeft' && canGoPrevious && onPreviousVerse && !isNavigating) {
        e.preventDefault()
        setIsNavigating(true)
        onPreviousVerse()
        setTimeout(() => setIsNavigating(false), 500)
        return
      }
      if (e.key === 'ArrowRight' && canGoNext && onNextVerse && !isNavigating) {
        e.preventDefault()
        setIsNavigating(true)
        onNextVerse()
        setTimeout(() => setIsNavigating(false), 500)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isModal, verse, canGoPrevious, canGoNext, onPreviousVerse, onNextVerse, isNavigating])

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-white dark:bg-zinc-900 p-8 md:p-12" role="status" aria-live="polite" aria-label="Loading verse">
        <div className="text-center w-full max-w-sm">
          <Loader2 className="w-8 h-8 animate-spin text-slate-400 mx-auto mb-4" aria-hidden="true" />
          <p className="text-sm font-medium text-slate-500 dark:text-zinc-400">Loading verse…</p>
          <div className="mt-6 space-y-3">
            <div className="h-3 skeleton rounded-full w-24 mx-auto" />
            <div className="h-6 skeleton rounded w-full" />
            <div className="h-6 skeleton rounded w-5/6 mx-auto" />
          </div>
        </div>
      </div>
    )
  }

  if (!verse) {
    return (
      <div className="flex-1 flex items-center justify-center bg-white dark:bg-zinc-900 p-6 md:p-12">
        <div className="text-center max-w-md w-full">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-zinc-800 flex items-center justify-center mx-auto mb-5">
            <BookOpen className="w-8 h-8 text-slate-400 dark:text-zinc-500" />
          </div>
          <h2 className="text-[15px] font-semibold tracking-tight text-slate-900 dark:text-white mb-2">
            Welcome to SmartPreach
          </h2>
          <p className="text-sm leading-relaxed text-slate-500 dark:text-zinc-400 mb-6">
            Search for a verse by reference — <span className="font-medium text-slate-700 dark:text-zinc-300">John 3:16</span> — or by keyword like <span className="font-medium text-slate-700 dark:text-zinc-300">grace</span> to display it for your congregation.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
            {['John 3:16', 'love', 'Psalm 23', 'faith'].map((s) => (
              <button
                key={s}
                onClick={() => onSearch?.(s)}
                className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-zinc-700 hover:bg-slate-200 dark:hover:bg-zinc-700 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  const navBar = (
    <div className="flex items-center justify-between gap-1 @md:gap-3 pt-4 border-t border-slate-100 dark:border-zinc-800 mt-8">
      <button
        onClick={handlePreviousVerse}
        disabled={!canGoPrevious || isNavigating}
        className={`shrink-0 inline-flex items-center gap-1.5 h-8 px-2 @md:px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
          canGoPrevious && !isNavigating
            ? 'bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-700'
            : 'bg-slate-50 dark:bg-zinc-800/50 text-slate-400 dark:text-zinc-500 cursor-not-allowed border border-transparent'
        }`}
        aria-label="Previous verse"
        title="Previous verse (←)"
      >
        <ChevronLeft className="w-3.5 h-3.5" />
        <span className="hidden @md:inline">Previous</span>
      </button>

      <div className="min-w-0 flex flex-wrap items-center justify-center gap-1.5 text-xs">
        <button
          onClick={handleCopy}
          className="inline-flex items-center justify-center w-7 h-7 rounded-full border bg-slate-50 dark:bg-zinc-800 border-slate-200 dark:border-zinc-700 text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white transition-colors cursor-pointer"
          aria-label="Copy verse"
          title="Copy verse"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
        </button>
        <button
          onClick={handleShare}
          className="inline-flex items-center justify-center w-7 h-7 rounded-full border bg-slate-50 dark:bg-zinc-800 border-slate-200 dark:border-zinc-700 text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white transition-colors cursor-pointer"
          aria-label="Share verse"
          title="Share verse"
        >
          <Share2 className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={toggleFavorite}
          disabled={favoriteLoading || !verse}
          className={`inline-flex items-center justify-center w-7 h-7 rounded-full border transition-colors cursor-pointer ${isFavorited ? 'bg-rose-50 dark:bg-rose-900/30 border-rose-200 dark:border-rose-800 text-rose-500' : 'bg-slate-50 dark:bg-zinc-800 border-slate-200 dark:border-zinc-700 text-slate-400 hover:text-rose-400 dark:text-zinc-400 dark:hover:text-rose-400'}`}
          aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
          title={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Heart className={`w-3.5 h-3.5 ${isFavorited ? 'fill-rose-500' : ''}`} />
        </button>
        <div className="relative">
          <button
            onClick={async () => {
              if (!verse) return
              if (showPlaylistMenu) { setShowPlaylistMenu(false); return }
              const rows = await listPlaylists()
              const playlists = rows.map((r: Record<string, unknown>) => ({ id: Number(r.id), title: String(r.title || '') }))
              setPlaylistList(playlists)
              setShowPlaylistMenu(true)
            }}
            className="inline-flex items-center justify-center w-7 h-7 rounded-full border bg-slate-50 dark:bg-zinc-800 border-slate-200 dark:border-zinc-700 text-slate-400 hover:text-blue-500 dark:text-zinc-400 dark:hover:text-blue-400 transition-colors cursor-pointer"
            aria-label="Add to playlist"
            title="Add to playlist"
          >
            <ListMusic className="w-3.5 h-3.5" />
          </button>
          {showPlaylistMenu && verse && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowPlaylistMenu(false)} />
              <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-48 bg-white dark:bg-zinc-900 rounded-lg border border-slate-200 dark:border-zinc-700 shadow-lg z-50 overflow-hidden">
                <p className="px-3 py-2 text-[11px] font-semibold text-slate-500 dark:text-zinc-400 border-b border-slate-100 dark:border-zinc-800">Add to playlist</p>
                {playlistList.length === 0 && <p className="px-3 py-2 text-xs text-slate-400">No playlists yet</p>}
                {playlistList.map(p => (
                  <button
                    key={p.id}
                    disabled={addingToPlaylist === p.id}
                    onClick={async () => {
                      setAddingToPlaylist(p.id)
                      await addPlaylistItem(p.id, verse.reference, verse.book_name, verse.chapter, verse.verse, verse.text)
                      setAddingToPlaylist(null)
                      setShowPlaylistMenu(false)
                      toast(`Added to "${p.title}"`)
                    }}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-slate-50 dark:hover:bg-zinc-800 disabled:opacity-50 cursor-pointer"
                  >
                    {addingToPlaylist === p.id ? 'Adding…' : p.title}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300">
          {isTranslating ? (
            <>
              <Loader2 className="w-3 h-3 animate-spin" />
              Translating
            </>
          ) : (
            selectedLanguage
          )}
        </span>
        <span className="hidden @md:inline text-slate-400 dark:text-zinc-500">•</span>
        <span className="hidden @md:inline text-slate-500 dark:text-zinc-400">
          {verse.reference}
        </span>
      </div>

      <button
        onClick={handleNextVerse}
        disabled={!canGoNext || isNavigating}
        className={`shrink-0 inline-flex items-center gap-1.5 h-8 px-2 @md:px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
          canGoNext && !isNavigating
            ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-zinc-100'
            : 'bg-slate-100 dark:bg-zinc-800 text-slate-400 dark:text-zinc-500 cursor-not-allowed'
        }`}
        aria-label="Next verse"
        title="Next verse (→)"
      >
        <span className="hidden @md:inline">Next</span>
        <ChevronRight className="w-3.5 h-3.5" />
      </button>
    </div>
  )

  return (
    <>
      {isModal && (
        <div className="fixed inset-0 z-50 bg-white dark:bg-zinc-900 flex flex-col">
          <button
            onClick={toggleModal}
            className="absolute top-4 right-4 inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
            aria-label="Exit fullscreen"
            title="Exit fullscreen (Esc / F)"
          >
            <Minimize2 className="w-4 h-4 text-slate-700 dark:text-zinc-300" />
          </button>
          <div className="flex-1 min-h-0 p-6 md:p-12 lg:p-16 flex flex-col items-center justify-center text-center max-w-5xl mx-auto w-full">
            <div className="mb-6">
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-slate-500 dark:text-zinc-400 mb-2">{verse.book_name}</p>
              <p className="text-2xl md:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
                {verse.chapter}:{verse.verse}
              </p>
            </div>
            <div className="relative w-full">
              <blockquote
                style={getModalVerseStyle()}
                className={`${verseFontClass} text-slate-900 dark:text-zinc-100 max-w-4xl mx-auto transition-all duration-300 break-words [overflow-wrap:anywhere] ${textVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1'}`}
              >
                &ldquo;{displayText}&rdquo;
              </blockquote>
              {isTranslating && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/60 dark:bg-zinc-900/60 backdrop-blur-sm">
                  <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
                </div>
              )}
            </div>
            {parallelMode && secondaryVerse && (
              <div className="mt-8 pt-6 border-t border-slate-200 dark:border-zinc-800 w-full max-w-4xl">
                <p className="text-xs uppercase tracking-widest text-slate-400 mb-2">{secondaryVerse.reference} (parallel)</p>
                <blockquote className={`${verseFontClass} text-lg md:text-xl text-slate-700 dark:text-zinc-300 leading-relaxed`}>&ldquo;{secondaryVerse.text}&rdquo;</blockquote>
              </div>
            )}
          </div>
          <div className="shrink-0 p-4 md:p-6 flex items-center justify-between gap-2 border-t border-slate-100 dark:border-zinc-800 max-w-5xl mx-auto w-full">
            <button
              onClick={handlePreviousVerse}
              disabled={!canGoPrevious || isNavigating}
              className={`inline-flex items-center gap-1.5 h-9 px-4 rounded-lg text-sm font-medium transition-colors cursor-pointer ${canGoPrevious && !isNavigating ? 'border border-slate-200 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-200' : 'bg-slate-100 dark:bg-zinc-800 text-slate-400 cursor-not-allowed'}`}
              title="Previous verse (←)"
              aria-label="Previous verse"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>
            <span className="text-sm text-slate-500 dark:text-zinc-400">{selectedLanguage}</span>
            <button
              onClick={handleNextVerse}
              disabled={!canGoNext || isNavigating}
              className={`inline-flex items-center gap-1.5 h-9 px-4 rounded-lg text-sm font-medium cursor-pointer ${canGoNext && !isNavigating ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800' : 'bg-slate-100 dark:bg-zinc-800 text-slate-400 cursor-not-allowed'}`}
              title="Next verse (→)"
              aria-label="Next verse"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <div className="@container flex-1 bg-white dark:bg-zinc-900 flex flex-col relative overflow-hidden" role="region" aria-label="Verse display" aria-live="polite">
        <button
          onClick={toggleModal}
          className="absolute top-3 right-3 @md:top-4 @md:right-4 z-10 inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700 text-slate-600 dark:text-zinc-300 transition-colors cursor-pointer"
          aria-label="Enter fullscreen"
          title="Fullscreen (F)"
        >
          <Maximize2 className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* Padding and type follow the centre's own width, not the viewport's. */}
        <div className="flex-1 min-h-0 flex flex-col p-4 @md:p-6 @lg:p-8 @3xl:p-10">
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center text-center max-w-3xl mx-auto w-full py-6">
            <div className="mb-5">
              <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-slate-500 dark:text-zinc-400 mb-2">
                {verse.book_name}
              </p>
              <h1 className="text-xl @md:text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
                Chapter {verse.chapter} : {verse.verse}
              </h1>
            </div>

            {parallelMode && secondaryVerse ? (
              <div className="w-full min-h-0 overflow-y-auto custom-scrollbar grid @xl:grid-cols-2 gap-6 text-left">
                <div className="relative">
                  <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-400 mb-2">Primary</p>
                  <blockquote style={getVerseStyle()} className={`${verseFontClass} text-slate-900 dark:text-zinc-100 transition-all duration-300 break-words [overflow-wrap:anywhere] ${getVerseClass()} ${textVisible ? 'opacity-100' : 'opacity-0'}`}>“{displayText}”</blockquote>
                </div>
                <div className="relative border-t @xl:border-t-0 @xl:border-l border-slate-200 dark:border-zinc-700 pt-4 @xl:pt-0 @xl:pl-6">
                  <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-400 mb-2">Parallel – {secondaryVerse.reference}</p>
                  <blockquote className={`${verseFontClass} text-slate-700 dark:text-zinc-300 text-[16px] md:text-[18px] leading-relaxed break-words [overflow-wrap:anywhere]`}>“{secondaryVerse.text}”</blockquote>
                </div>
              </div>
            ) : (
              <div className="relative w-full">
                <blockquote
                  style={getVerseStyle()}
                  className={`${verseFontClass} text-slate-900 dark:text-zinc-100 transition-all duration-300 break-words [overflow-wrap:anywhere] ${getVerseClass()} ${textVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1'} ${isLongText ? 'max-h-[42vh] overflow-y-auto custom-scrollbar pr-1 text-left @md:text-center' : ''}`}
                >
                  <span className="text-slate-300 dark:text-zinc-600 mr-1">“</span>
                  {displayText}
                  <span className="text-slate-300 dark:text-zinc-600 ml-1">”</span>
                </blockquote>
                {isTranslating && (
                  <div className="absolute inset-0 flex items-center justify-center bg-white/70 dark:bg-zinc-900/70">
                    <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
                  </div>
                )}
              </div>
            )}
          </div>

          {navBar}
        </div>
      </div>
    </>
  )
}
