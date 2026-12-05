'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { AlertCircle, ArrowLeft, Copy, Check, Maximize2, Minimize2, Minus, Plus, RefreshCw } from 'lucide-react'

interface SyncState {
  reference?: string
  text?: string
  secondaryReference?: string
  secondaryText?: string
}

export default function DisplayPage() {
  const { id } = useParams() as { id: string }
  const [state, setState] = useState<SyncState | null>(null)
  const [connected, setConnected] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [fontSize, setFontSize] = useState(72)
  const [copied, setCopied] = useState(false)
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null)
  const lastRef = useRef('')

  const poll = useCallback(async () => {
    try {
      const res = await fetch(`/api/sync?id=${encodeURIComponent(id)}`, { cache: 'no-store' })
      if (res.status === 404) {
        setConnected(false)
        setError('This presentation session was not found. Start a new session from SmartPreach.')
        return
      }
      if (!res.ok) throw new Error(`Request failed (${res.status})`)
      const data = await res.json()
      setConnected(true)
      setError(null)
      if (data.state?.reference) {
        setState(data.state)
        if (data.state.reference !== lastRef.current) {
          lastRef.current = data.state.reference
          const el = document.getElementById('display-announcer')
          if (el) el.textContent = `${data.state.reference}: ${data.state.text}`
        }
      }
    } catch {
      setConnected(false)
      setError('Connection lost. Retrying automatically…')
    }
  }, [id])

  useEffect(() => {
    poll()
    const iv = setInterval(poll, 1500)
    return () => clearInterval(iv)
  }, [poll])

  const requestWakeLock = useCallback(async () => {
    const nav = navigator as Navigator & { wakeLock?: { request: (type: string) => Promise<{ release: () => Promise<void> }> } }
    if (!nav.wakeLock) return
    try {
      wakeLockRef.current = await nav.wakeLock.request('screen')
    } catch {
      // Wake lock is optional and may be denied by the browser.
    }
  }, [])

  useEffect(() => {
    requestWakeLock()
    const onVisible = () => {
      if (document.visibilityState === 'visible') requestWakeLock()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      wakeLockRef.current?.release().catch(() => {})
      wakeLockRef.current = null
    }
  }, [requestWakeLock])

  useEffect(() => {
    const onFullscreenChange = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange)
  }, [])

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      // Fullscreen can be blocked by the browser; keep the presentation visible.
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.tagName === 'INPUT') return
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault()
        toggleFullscreen()
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault()
        setFontSize(size => Math.min(size + 6, 120))
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault()
        setFontSize(size => Math.max(size - 6, 32))
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault()
        poll()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [poll, toggleFullscreen])

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard access may be unavailable; the URL is still visible in the address bar.
    }
  }

  if (!state?.reference) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white dark:bg-zinc-900 p-8 text-center">
        <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-zinc-800 flex items-center justify-center mb-6">
          <svg className="w-8 h-8 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
        </div>
        <p className="text-sm font-medium text-slate-700 dark:text-zinc-200 mb-1">
          {error ? 'Presentation unavailable' : 'Waiting for controller…'}
        </p>
        <p className="text-xs text-slate-400 dark:text-zinc-500">Session: {id}</p>
        <div className="mt-4 flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${connected ? 'bg-green-500' : 'bg-amber-400 animate-pulse'}`} />
          <span className="text-xs text-slate-400">{connected ? 'Connected' : error ? 'Disconnected' : 'Connecting…'}</span>
        </div>
        {error && (
          <div className="mt-4 max-w-sm flex items-start gap-2 text-left text-xs text-amber-700 dark:text-amber-300" role="alert">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <button onClick={() => poll()} className="h-8 px-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-medium cursor-pointer">
            <RefreshCw className="w-3.5 h-3.5" /> Retry now
          </button>
          <button onClick={toggleFullscreen} className="h-8 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 text-xs font-medium cursor-pointer">
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />} Fullscreen
          </button>
          <button onClick={copyLink} className="h-8 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 text-xs font-medium cursor-pointer">
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />} {copied ? 'Copied' : 'Copy link'}
          </button>
          <Link href="/" className="h-8 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 text-xs font-medium">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to SmartPreach
          </Link>
        </div>
        <p className="mt-4 text-[11px] text-slate-400 dark:text-zinc-500">Press F for fullscreen, + / − to resize text, R to retry.</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-900 flex flex-col items-center justify-center p-6 md:p-12 text-center relative" role="region" aria-label="Presentation display">
      <div aria-live="polite" aria-atomic="true" className="sr-only" id="display-announcer" />

      <div className="absolute top-4 right-4 flex items-center gap-1.5">
        <button onClick={() => setFontSize(size => Math.max(size - 6, 32))} disabled={fontSize <= 32} className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-zinc-700 bg-white/90 dark:bg-zinc-800/90 text-slate-600 dark:text-zinc-300 disabled:opacity-40 cursor-pointer" aria-label="Decrease text size" title="Decrease text size (-)">
          <Minus className="w-4 h-4" />
        </button>
        <button onClick={() => setFontSize(size => Math.min(size + 6, 120))} disabled={fontSize >= 120} className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-zinc-700 bg-white/90 dark:bg-zinc-800/90 text-slate-600 dark:text-zinc-300 disabled:opacity-40 cursor-pointer" aria-label="Increase text size" title="Increase text size (+)">
          <Plus className="w-4 h-4" />
        </button>
        <button onClick={copyLink} className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-zinc-700 bg-white/90 dark:bg-zinc-800/90 text-slate-600 dark:text-zinc-300 cursor-pointer" aria-label="Copy display link" title="Copy display link">
          {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
        </button>
        <button onClick={toggleFullscreen} className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-zinc-700 bg-white/90 dark:bg-zinc-800/90 text-slate-600 dark:text-zinc-300 cursor-pointer" aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'} title="Fullscreen (F)">
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>

      <div className="mb-8">
        <p className="text-xs tracking-[0.18em] uppercase text-slate-400 dark:text-zinc-500 mb-3">{state.reference}</p>
      </div>
      <blockquote className="font-serif leading-[1.3] text-slate-900 dark:text-white max-w-5xl" style={{ fontSize: `clamp(1.5rem, 4.5vw, ${fontSize}px)` }}>
        &ldquo;{state.text}&rdquo;
      </blockquote>
      {state.secondaryText && state.secondaryReference && (
        <div className="mt-10 pt-8 border-t border-slate-200 dark:border-zinc-800 w-full max-w-4xl">
          <p className="text-xs tracking-[0.18em] uppercase text-slate-400 dark:text-zinc-500 mb-2">{state.secondaryReference}</p>
          <blockquote className="font-serif text-slate-600 dark:text-zinc-300 leading-relaxed" style={{ fontSize: `clamp(1rem, 2.5vw, ${Math.max(24, Math.round(fontSize * 0.5))}px)` }}>&ldquo;{state.secondaryText}&rdquo;</blockquote>
        </div>
      )}

      {error && (
        <div className="mt-6 flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400" role="status">
          <AlertCircle className="w-4 h-4" /> {error}
          <button onClick={() => poll()} className="underline underline-offset-2 cursor-pointer">Retry</button>
        </div>
      )}

      <div className="mt-8 flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${connected ? 'bg-green-500' : 'bg-amber-400 animate-pulse'}`} />
        <p className="text-xs text-slate-400 dark:text-zinc-500">Display &bull; Session {id}</p>
      </div>
    </div>
  )
}
