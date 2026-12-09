'use client'
import { useEffect, useState } from 'react'
import { Download, Trash2, Check, Loader2, HardDrive } from 'lucide-react'
import { getCacheMeta, clearOfflineBible, hydrateOfflineBible, getCacheSizeEstimate } from '@/lib/offlineBible'
import { useToast } from './Toast'

export default function OfflineDownloadPanel() {
  const { toast } = useToast()
  const [meta, setMeta] = useState<{ lastUpdated: number | null; count: number } | null>(null)
  const [size, setSize] = useState<string>('')
  const [downloading, setDownloading] = useState(false)
  const [progress, setProgress] = useState<{ done: number; total: number; verses: number } | null>(null)
  const [error, setError] = useState<string | null>(null)

  const refresh = async () => {
    try {
      const m = await getCacheMeta()
      setMeta(m)
      setSize(await getCacheSizeEstimate())
    } catch { /* ignore */ }
  }
  useEffect(() => { refresh() }, [])

  const handleDownload = async () => {
    setDownloading(true)
    setError(null)
    setProgress({ done: 0, total: 66, verses: 0 })
    let start = 0
    let totalVerses = 0
    let failedChapters = 0
    const allVerses: { reference: string; book: string; chapter: number; verse: number; text: string }[] = []
    try {
      while (start < 66) {
        const res = await fetch(`/api/bible-download?start=${start}&chunk=10`)
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = await res.json()
        if (data.error) throw new Error(data.error)
        if (data.verses?.length) {
          allVerses.push(...data.verses)
          totalVerses += data.verses.length
        }
        if (data.errors?.length) {
          failedChapters += data.errors.length
          console.warn('Bible download warnings:', data.errors)
        }
        if (!data.verses?.length && failedChapters > 0) {
          throw new Error('The Bible text service did not respond. Check your connection and try again.')
        }
        start = data.nextStart ?? 66
        setProgress({ done: Math.min(start, 66), total: 66, verses: totalVerses })
      }
      if (totalVerses === 0) {
        throw new Error('No verses could be downloaded. Please try again later.')
      }
      await hydrateOfflineBible(allVerses)
      toast(
        failedChapters > 0
          ? `Downloaded ${totalVerses} verses, ${failedChapters} chapters could not be fetched`
          : `Downloaded ${totalVerses} verses for offline use`,
        failedChapters > 0 ? 'info' : 'success',
      )
      await refresh()
    } catch (e) {
      setError((e as Error).message || 'Download failed')
      toast((e as Error).message || 'Download failed', 'error')
    } finally {
      setDownloading(false)
    }
  }

  const handleClear = async () => {
    await clearOfflineBible()
    // also clear SW bible cache
    try {
      if ('caches' in window) {
        const keys = await caches.keys()
        for (const k of keys) if (k.includes('bible')) await caches.delete(k)
      }
      if (navigator.serviceWorker?.controller) navigator.serviceWorker.controller.postMessage({ type: 'CLEAR_BIBLE_CACHE' })
    } catch {}
    toast('Offline cache cleared', 'info')
    await refresh()
  }

  const isReady = meta && meta.count > 100

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 p-4 space-y-3">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-zinc-800 flex items-center justify-center">
          <HardDrive className="w-4 h-4 text-slate-500" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-slate-900 dark:text-white">Offline Bible Cache</p>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            {meta ? `${meta.count} verses • ${size}` : 'Loading…'} {isReady && '• Ready for offline'}
          </p>
        </div>
        {isReady && <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-1 rounded-full"><Check className="w-3 h-3" /> Cached</span>}
      </div>

      {meta?.lastUpdated && (
        <p className="text-xs text-slate-400">Last updated {new Date(meta.lastUpdated).toLocaleString()}</p>
      )}

      {downloading && progress && (
        <div className="space-y-1.5">
          <div className="h-2 bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
            <div className="h-full bg-slate-900 dark:bg-white transition-all duration-300" style={{ width: `${(progress.done / progress.total) * 100}%` }} />
          </div>
          <p className="text-xs text-slate-500">Downloading… {progress.done}/{progress.total} books • {progress.verses} verses</p>
        </div>
      )}

      {error && <p className="text-xs text-red-600 dark:text-red-400" role="alert">{error}</p>}

      <div className="flex flex-wrap gap-2">
        <button
          onClick={handleDownload}
          disabled={downloading}
          className="min-w-[9rem] flex-1 h-9 inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-medium disabled:opacity-50 transition-colors cursor-pointer"
        >
          {downloading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
          {downloading ? 'Downloading…' : isReady ? 'Re-download' : 'Download for offline'}
        </button>
        <button
          onClick={handleClear}
          disabled={downloading || !isReady}
          className="h-9 px-3 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs font-medium disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" /> Clear
        </button>
      </div>
      <p className="text-[11px] text-slate-400 leading-relaxed">Downloads KJV text for offline search via IndexedDB. Stored locally on this device only.</p>
    </div>
  )
}
