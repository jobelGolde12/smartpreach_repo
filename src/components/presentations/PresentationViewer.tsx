'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Keyboard,
  List,
  Loader2,
  Maximize,
  Minimize,
  Moon,
  Play,
  StickyNote,
  X,
} from 'lucide-react'
import type { RenderedPresentation } from '@meshesha/pptxjs'
import { getPresentation, updatePresentation, type PresentationRecord } from '@/lib/presentations/storage'
import PresenterNotes from './PresenterNotes'
import ThumbnailStrip from './ThumbnailStrip'
import type { SlideCanvasHandle } from './SlideCanvas'

const SlideCanvas = dynamic(() => import('./SlideCanvas'), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 flex items-center justify-center gap-2 text-xs text-slate-400">
      <Loader2 className="w-4 h-4 animate-spin" />
      Preparing slides…
    </div>
  ),
})

interface PresentationViewerProps {
  presentationId: string
}

const IGNORED_FONT_FAMILIES = new Set([
  '',
  'sans-serif',
  'serif',
  'monospace',
  'system-ui',
  'ui-sans-serif',
  'ui-serif',
  'ui-monospace',
  'cursive',
  'fantasy',
  'inherit',
  'initial',
  'unset',
])

export default function PresentationViewer({ presentationId }: PresentationViewerProps) {
  const shellRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<SlideCanvasHandle>(null)

  const [record, setRecord] = useState<PresentationRecord | null>(null)
  const [presentation, setPresentation] = useState<RenderedPresentation | null>(null)
  const [index, setIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [hasLoaded, setHasLoaded] = useState(false)
  const [showThumbs, setShowThumbs] = useState(false)
  const [showNotes, setShowNotes] = useState(false)
  const [showHelp, setShowHelp] = useState(false)
  const [isPresenting, setIsPresenting] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isBlack, setIsBlack] = useState(false)
  const [jumpValue, setJumpValue] = useState('1')
  const [missingFonts, setMissingFonts] = useState<string[]>([])
  const [startInPresentMode, setStartInPresentMode] = useState(false)

  useEffect(() => {
    let cancelled = false
    getPresentation(presentationId)
      .then((stored) => {
        if (cancelled) return
        if (!stored) {
          setLoadError('This presentation is not available on this device. It may have been deleted.')
        } else {
          setRecord(stored)
          setIndex(Math.min(Math.max(stored.lastSlide, 0), Math.max(stored.slideCount - 1, 0)))
        }
      })
      .catch(() => {
        if (!cancelled) setLoadError('Could not open presentation storage in this browser.')
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [presentationId])

  useEffect(() => {
    const query = new URLSearchParams(window.location.search)
    if (query.get('present') === '1') {
      setStartInPresentMode(true)
      setIsPresenting(true)
    }
  }, [])

  const slideCount = presentation?.slides.length ?? record?.slideCount ?? 0

  const goTo = useCallback((next: number) => {
    const handle = canvasRef.current
    if (!handle) return
    handle.goTo(next)
  }, [])

  const move = useCallback(
    (direction: 'next' | 'prev') => {
      const handle = canvasRef.current
      if (!handle) return
      if (direction === 'next') handle.next()
      else handle.prev()
    },
    [],
  )

  const goToFirst = useCallback(() => canvasRef.current?.first(), [])
  const goToLast = useCallback(() => canvasRef.current?.last(), [])

  const handleLoad = useCallback(
    (loaded: RenderedPresentation) => {
      setPresentation(loaded)
      setHasLoaded(true)
      const initial = Math.min(Math.max(index, 0), Math.max(loaded.slides.length - 1, 0))
      if (initial > 0) canvasRef.current?.goTo(initial)
    },
    [index],
  )

  const handleSlideChange = useCallback((next: number) => {
    setIndex(next)
  }, [])

  const getSlideElement = useCallback(
    (i: number) => canvasRef.current?.getSlideElement(i) ?? null,
    [],
  )

  useEffect(() => {
    setJumpValue(String(index + 1))
  }, [index])

  // Persist the preaching position so "Continue" resumes after a reload.
  useEffect(() => {
    if (!record || !hasLoaded) return
    const timer = setTimeout(() => {
      updatePresentation(record.id, { lastSlide: index }).catch(() => {})
    }, 600)
    return () => clearTimeout(timer)
  }, [index, hasLoaded, record])

  // Warn once when the deck names fonts this device does not have.
  useEffect(() => {
    if (!hasLoaded) return
    const timer = setTimeout(() => {
      const element = canvasRef.current?.getSlideElement(0)
      if (!element) return
      const families = new Set<string>()
      element.querySelectorAll<HTMLElement>('*').forEach((node) => {
        const family = window.getComputedStyle(node).fontFamily.split(',')[0].replace(/["']/g, '').trim()
        if (family && !IGNORED_FONT_FAMILIES.has(family.toLowerCase())) families.add(family)
      })
      const missing = [...families].filter((family) => {
        try {
          return !document.fonts.check(`16px "${family}"`)
        } catch {
          return false
        }
      })
      if (missing.length > 0) setMissingFonts(missing.slice(0, 3))
    }, 250)
    return () => clearTimeout(timer)
  }, [hasLoaded])

  const toggleFullscreen = useCallback(async () => {
    const element = shellRef.current
    if (!element) return
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
      } else {
        await element.requestFullscreen()
      }
    } catch {
      // Fullscreen can be blocked by the browser; presentation mode still works.
    }
  }, [])

  useEffect(() => {
    const onChange = () => {
      const active = Boolean(document.fullscreenElement)
      setIsFullscreen(active)
      if (!active) setIsPresenting(false)
    }
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  const enterPresentation = useCallback(async () => {
    setIsPresenting(true)
    setShowThumbs(false)
    await toggleFullscreen()
  }, [toggleFullscreen])

  const exitPresentation = useCallback(() => {
    setIsPresenting(false)
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
  }, [])

  const commitJump = useCallback(() => {
    const value = Number.parseInt(jumpValue, 10)
    if (!Number.isFinite(value)) {
      setJumpValue(String(index + 1))
      return
    }
    goTo(Math.min(Math.max(value - 1, 0), Math.max(slideCount - 1, 0)))
  }, [goTo, index, jumpValue, slideCount])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        if (event.key === 'Escape') target.blur()
        return
      }
      if (event.key === 'Escape') {
        if (isBlack) {
          setIsBlack(false)
          return
        }
        if (isPresenting && !isFullscreen) {
          exitPresentation()
          return
        }
        if (showHelp) setShowHelp(false)
        return
      }
      switch (event.key) {
        case 'ArrowRight':
        case 'ArrowDown':
        case 'PageDown':
        case ' ':
          event.preventDefault()
          move('next')
          break
        case 'ArrowLeft':
        case 'ArrowUp':
        case 'PageUp':
        case 'Backspace':
          event.preventDefault()
          move('prev')
          break
        case 'Home':
          event.preventDefault()
          goToFirst()
          break
        case 'End':
          event.preventDefault()
          goToLast()
          break
        case 'f':
        case 'F':
          event.preventDefault()
          void toggleFullscreen()
          break
        case 'b':
        case 'B':
          event.preventDefault()
          setIsBlack((previous) => !previous)
          break
        case 'n':
        case 'N':
          event.preventDefault()
          setShowNotes((previous) => !previous)
          break
        case 't':
        case 'T':
          event.preventDefault()
          setShowThumbs((previous) => !previous)
          break
        default:
          break
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [
    exitPresentation,
    goToFirst,
    goToLast,
    isBlack,
    isFullscreen,
    isPresenting,
    move,
    showHelp,
    toggleFullscreen,
  ])

  const notes = useMemo(() => presentation?.slides[index]?.notes ?? '', [index, presentation])

  if (isLoading) {
    return (
      <div className="h-screen bg-slate-950 flex items-center justify-center gap-2 text-sm text-slate-400">
        <Loader2 className="w-4 h-4 animate-spin" />
        Opening presentation…
      </div>
    )
  }

  if (loadError || !record) {
    return (
      <div className="h-screen bg-[#f8fafc] dark:bg-[#0a0a0f] flex flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-sm font-medium text-slate-900 dark:text-white">
          {loadError ?? 'Presentation not found'}
        </p>
        <Link
          href="/presentations"
          className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to presentations
        </Link>
      </div>
    )
  }

  const controlsHidden = isPresenting

  return (
    <div
      ref={shellRef}
      className={`flex flex-col bg-slate-950 ${isFullscreen ? 'fixed inset-0 z-[80]' : 'h-screen'}`}
    >
      {!controlsHidden && (
        <header className="h-14 shrink-0 bg-white dark:bg-zinc-900 border-b border-slate-200 dark:border-zinc-800 px-3 sm:px-5 flex items-center gap-3">
          <Link
            href="/presentations"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-400 transition-colors cursor-pointer shrink-0"
            aria-label="Back to presentations"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="text-sm font-semibold tracking-tight text-slate-900 dark:text-white truncate">
              {record.title}
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-zinc-400">
              {slideCount} {slideCount === 1 ? 'slide' : 'slides'} · {record.originalFileName}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowHelp(true)}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-500 dark:text-zinc-400 transition-colors cursor-pointer"
            aria-label="Keyboard shortcuts and compatibility"
            title="Shortcuts & compatibility"
          >
            <Keyboard className="w-4 h-4" />
          </button>
        </header>
      )}

      <div className="flex-1 flex min-h-0">
        <div className="flex-1 flex flex-col min-w-0 min-h-0 group relative">
          <div className="presentation-stage relative flex-1 min-h-0 bg-black">
            <SlideCanvas
              ref={canvasRef}
              file={record.file}
              onLoad={handleLoad}
              onSlideChange={handleSlideChange}
              onError={(message) => setLoadError(message)}
            />

            <div className="sr-only" aria-live="polite" aria-atomic="true">
              {slideCount > 0 ? `Slide ${index + 1} of ${slideCount}` : ''}
            </div>

            {missingFonts.length > 0 && (
              <div className="absolute top-3 left-1/2 -translate-x-1/2 max-w-[92%] flex items-start gap-2 rounded-lg bg-amber-500/95 text-slate-950 px-3 py-2 text-[11px] leading-relaxed shadow-lg">
                <span>
                  Some fonts in this deck are not installed ({missingFonts.join(', ')}). Text may look slightly different
                  from PowerPoint.
                </span>
                <button
                  type="button"
                  onClick={() => setMissingFonts([])}
                  className="shrink-0 w-5 h-5 rounded inline-flex items-center justify-center hover:bg-amber-600/40 cursor-pointer"
                  aria-label="Dismiss font warning"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}

            {isBlack && (
              <div className="absolute inset-0 bg-black z-20 flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => setIsBlack(false)}
                  className="text-xs text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
                >
                  Screen hidden · click or press B to return
                </button>
              </div>
            )}

            {isPresenting && (
              <>
                <button
                  type="button"
                  onClick={exitPresentation}
                  className="absolute top-4 left-4 z-30 h-9 px-3 rounded-lg bg-slate-900/70 hover:bg-slate-900 text-white text-xs font-medium inline-flex items-center gap-1.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100 transition-opacity cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  Exit
                </button>
                <div className="absolute top-4 right-4 z-30 h-8 px-2.5 rounded-md bg-slate-900/60 text-white/80 text-[11px] inline-flex items-center tabular-nums">
                  {index + 1} / {slideCount}
                </div>
              </>
            )}
          </div>

          {showThumbs && !isBlack && (
            <div className={isPresenting ? 'absolute bottom-0 inset-x-0 z-30 bg-slate-900/90' : ''}>
              <ThumbnailStrip
                count={slideCount}
                width={record.width}
                height={record.height}
                current={index}
                getSlideElement={getSlideElement}
                onSelect={(next) => goTo(next)}
                onClose={() => setShowThumbs(false)}
              />
            </div>
          )}

          <div
            className={
              isPresenting
                ? 'absolute bottom-4 left-1/2 -translate-x-1/2 z-30 max-w-[calc(100vw-16px)] opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity'
                : 'shrink-0 border-t border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900'
            }
          >
            <div
              className={
                isPresenting
                  ? 'flex flex-wrap items-center justify-center gap-1 rounded-xl bg-slate-900/85 backdrop-blur px-2 py-1.5 text-white shadow-xl'
                  : 'flex flex-wrap items-center justify-center gap-1 px-2 py-2'
              }
            >
              <button
                type="button"
                onClick={goToFirst}
                className={
                  isPresenting
                    ? 'w-8 h-8 inline-flex items-center justify-center rounded-md hover:bg-white/10 cursor-pointer'
                    : 'w-8 h-8 inline-flex items-center justify-center rounded-md text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer'
                }
                aria-label="First slide"
                title="First slide (Home)"
              >
                <ChevronsLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => move('prev')}
                className={
                  isPresenting
                    ? 'w-8 h-8 inline-flex items-center justify-center rounded-md hover:bg-white/10 cursor-pointer'
                    : 'w-8 h-8 inline-flex items-center justify-center rounded-md text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer'
                }
                aria-label="Previous slide"
                title="Previous slide (←)"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-1 px-1">
                <label htmlFor="slide-jump" className="sr-only">
                  Slide number
                </label>
                <input
                  id="slide-jump"
                  inputMode="numeric"
                  value={jumpValue}
                  onChange={(event) => setJumpValue(event.target.value.replace(/[^0-9]/g, '').slice(0, 4))}
                  onBlur={commitJump}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault()
                      commitJump()
                      event.currentTarget.blur()
                    }
                  }}
                  className={
                    isPresenting
                      ? 'w-10 h-7 text-center rounded bg-white/10 text-xs tabular-nums text-white focus:outline-none focus:ring-2 focus:ring-blue-400/60'
                      : 'w-10 h-7 text-center rounded-md border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs tabular-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40'
                  }
                  aria-label="Go to slide"
                />
                <span className={isPresenting ? 'text-xs text-white/70 tabular-nums' : 'text-xs text-slate-500 dark:text-zinc-400 tabular-nums'}>
                  / {slideCount}
                </span>
              </div>

              <button
                type="button"
                onClick={() => move('next')}
                className={
                  isPresenting
                    ? 'w-8 h-8 inline-flex items-center justify-center rounded-md hover:bg-white/10 cursor-pointer'
                    : 'w-8 h-8 inline-flex items-center justify-center rounded-md text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer'
                }
                aria-label="Next slide"
                title="Next slide (→)"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goToLast}
                className={
                  isPresenting
                    ? 'w-8 h-8 inline-flex items-center justify-center rounded-md hover:bg-white/10 cursor-pointer'
                    : 'w-8 h-8 inline-flex items-center justify-center rounded-md text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer'
                }
                aria-label="Last slide"
                title="Last slide (End)"
              >
                <ChevronsRight className="w-4 h-4" />
              </button>

              <span className={isPresenting ? 'w-px h-5 bg-white/20 mx-1' : 'w-px h-5 bg-slate-200 dark:bg-zinc-700 mx-1'} aria-hidden="true" />

              <button
                type="button"
                onClick={() => setShowThumbs((previous) => !previous)}
                aria-pressed={showThumbs}
                className={
                  isPresenting
                    ? 'w-8 h-8 inline-flex items-center justify-center rounded-md hover:bg-white/10 cursor-pointer'
                    : `w-8 h-8 inline-flex items-center justify-center rounded-md hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer ${showThumbs ? 'text-blue-600 dark:text-blue-400' : 'text-slate-600 dark:text-zinc-400'}`
                }
                aria-label="Toggle slide thumbnails"
                title="Thumbnails (T)"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setShowNotes((previous) => !previous)}
                aria-pressed={showNotes}
                className={
                  isPresenting
                    ? 'w-8 h-8 inline-flex items-center justify-center rounded-md hover:bg-white/10 cursor-pointer'
                    : `w-8 h-8 inline-flex items-center justify-center rounded-md hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer ${showNotes ? 'text-blue-600 dark:text-blue-400' : 'text-slate-600 dark:text-zinc-400'}`
                }
                aria-label="Toggle speaker notes"
                title="Speaker notes (N)"
              >
                <StickyNote className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsBlack((previous) => !previous)}
                aria-pressed={isBlack}
                className={
                  isPresenting
                    ? 'w-8 h-8 inline-flex items-center justify-center rounded-md hover:bg-white/10 cursor-pointer'
                    : `w-8 h-8 inline-flex items-center justify-center rounded-md hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer ${isBlack ? 'text-blue-600 dark:text-blue-400' : 'text-slate-600 dark:text-zinc-400'}`
                }
                aria-label="Black screen"
                title="Black screen (B)"
              >
                <Moon className="w-4 h-4" />
              </button>

              <span className={isPresenting ? 'w-px h-5 bg-white/20 mx-1' : 'w-px h-5 bg-slate-200 dark:bg-zinc-700 mx-1'} aria-hidden="true" />

              <button
                type="button"
                onClick={() => (isPresenting ? exitPresentation() : void enterPresentation())}
                className={
                  isPresenting
                    ? 'h-8 px-3 rounded-md hover:bg-white/10 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer'
                    : 'h-8 px-3 rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-medium inline-flex items-center gap-1.5 hover:bg-slate-800 dark:hover:bg-zinc-100 cursor-pointer'
                }
              >
                <Play className="w-3.5 h-3.5" />
                {isPresenting ? 'Exit present' : 'Present'}
              </button>
              <button
                type="button"
                onClick={() => void toggleFullscreen()}
                className={
                  isPresenting
                    ? 'w-8 h-8 inline-flex items-center justify-center rounded-md hover:bg-white/10 cursor-pointer'
                    : 'w-8 h-8 inline-flex items-center justify-center rounded-md text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer'
                }
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                title="Fullscreen (F)"
              >
                {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {showNotes && (
          <>
            <button
              type="button"
              onClick={() => setShowNotes(false)}
              className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden cursor-default"
              aria-label="Close speaker notes"
            />
            <div className="fixed inset-y-0 right-0 z-40 lg:static lg:z-auto">
              <PresenterNotes
                notes={notes}
                current={index}
                nextIndex={index + 1 < slideCount ? index + 1 : null}
                width={record.width}
                height={record.height}
                getSlideElement={getSlideElement}
                onClose={() => setShowNotes(false)}
              />
            </div>
          </>
        )}
      </div>

      {isPresenting && startInPresentMode && !isFullscreen && (
        <button
          type="button"
          onClick={() => void toggleFullscreen()}
          className="absolute top-4 left-1/2 -translate-x-1/2 z-30 h-8 px-3 rounded-lg bg-slate-900/80 text-white text-[11px] font-medium inline-flex items-center gap-1.5 hover:bg-slate-900"
        >
          <Maximize className="w-3 h-3" />
          Enter fullscreen
        </button>
      )}

      {showHelp && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="viewer-help-title">
          <div className="absolute inset-0 bg-slate-950/60" onClick={() => setShowHelp(false)} aria-hidden="true" />
          <div className="relative bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 w-full max-w-md p-5 shadow-xl">
            <div className="flex items-start justify-between gap-3 mb-3">
              <h2 id="viewer-help-title" className="text-sm font-semibold text-slate-900 dark:text-white">
                Presenting controls
              </h2>
              <button
                type="button"
                onClick={() => setShowHelp(false)}
                className="w-7 h-7 rounded-md hover:bg-slate-100 dark:hover:bg-zinc-800 flex items-center justify-center cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-xs text-slate-600 dark:text-zinc-400">
              <dt className="font-mono text-slate-900 dark:text-white">→ Space</dt><dd>Next slide</dd>
              <dt className="font-mono text-slate-900 dark:text-white">← ⌫</dt><dd>Previous slide</dd>
              <dt className="font-mono text-slate-900 dark:text-white">Home / End</dt><dd>First / last slide</dd>
              <dt className="font-mono text-slate-900 dark:text-white">F</dt><dd>Fullscreen</dd>
              <dt className="font-mono text-slate-900 dark:text-white">B</dt><dd>Black screen</dd>
              <dt className="font-mono text-slate-900 dark:text-white">T / N</dt><dd>Thumbnails / speaker notes</dd>
              <dt className="font-mono text-slate-900 dark:text-white">Esc</dt><dd>Leave presentation mode</dd>
            </dl>
            <p className="mt-4 text-[11px] leading-relaxed text-slate-500 dark:text-zinc-500">
              The deck keeps its own fonts, colors, and layout. Animations and transitions inside slides are flattened;
              legacy .ppt, password-protected files, and EMF/WMF artwork are not supported.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
