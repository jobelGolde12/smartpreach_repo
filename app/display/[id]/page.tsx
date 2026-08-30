'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'

export default function DisplayPage() {
  const { id } = useParams() as { id: string }
  const [state, setState] = useState<{ reference?: string; text?: string; secondaryReference?: string; secondaryText?: string } | null>(null)
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    let lastRef = ''
    const poll = async () => {
      try {
        const res = await fetch(`/api/sync?id=${id}`, { cache: 'no-store' })
        const data = await res.json()
        if (data.state?.reference) {
          setState(data.state)
          setConnected(true)
          if (data.state.reference !== lastRef) {
            lastRef = data.state.reference
            // Announce to screen readers
            const el = document.getElementById('display-announcer')
            if (el) el.textContent = `${data.state.reference}: ${data.state.text}`
          }
        }
      } catch {
        setConnected(false)
      }
    }
    poll()
    const iv = setInterval(poll, 1500)
    return () => clearInterval(iv)
  }, [id])

  // keep awake
  useEffect(() => {
    // @ts-ignore
    if ('wakeLock' in navigator) { try { (navigator as unknown as { wakeLock: { request: (s: string) => Promise<unknown> } }).wakeLock.request('screen') } catch {} }
  }, [])

  if (!state?.reference) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white dark:bg-zinc-900 p-8 text-center">
      <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-zinc-800 flex items-center justify-center mb-6">
        <svg className="w-8 h-8 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
      </div>
      <p className="text-sm font-medium text-slate-700 dark:text-zinc-200 mb-1">Waiting for controller…</p>
      <p className="text-xs text-slate-400 dark:text-zinc-500">Session: {id}</p>
      <div className="mt-4 flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${connected ? 'bg-green-500' : 'bg-amber-400 animate-pulse'}`} />
        <span className="text-xs text-slate-400">{connected ? 'Connected' : 'Connecting…'}</span>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-900 flex flex-col items-center justify-center p-6 md:p-12 text-center" role="region" aria-label="Presentation display">
      <div aria-live="polite" aria-atomic="true" className="sr-only" id="display-announcer" />
      <div className="mb-8">
        <p className="text-xs tracking-[0.18em] uppercase text-slate-400 dark:text-zinc-500 mb-3">{state.reference}</p>
      </div>
      <blockquote className="font-serif text-2xl sm:text-3xl md:text-5xl lg:text-6xl leading-[1.3] text-slate-900 dark:text-white max-w-5xl">
        &ldquo;{state.text}&rdquo;
      </blockquote>
      {state.secondaryText && state.secondaryReference && (
        <div className="mt-10 pt-8 border-t border-slate-200 dark:border-zinc-800 w-full max-w-4xl">
          <p className="text-xs tracking-[0.18em] uppercase text-slate-400 dark:text-zinc-500 mb-2">{state.secondaryReference}</p>
          <blockquote className="font-serif text-xl md:text-2xl text-slate-600 dark:text-zinc-300 leading-relaxed">&ldquo;{state.secondaryText}&rdquo;</blockquote>
        </div>
      )}
      <div className="mt-8 flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${connected ? 'bg-green-500' : 'bg-amber-400 animate-pulse'}`} />
        <p className="text-xs text-slate-400 dark:text-zinc-500">Display &bull; Session {id}</p>
      </div>
    </div>
  )
}
