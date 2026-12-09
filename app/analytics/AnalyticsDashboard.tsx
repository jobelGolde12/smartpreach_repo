'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { AlertCircle, ArrowLeft, Download, RefreshCw } from 'lucide-react'

export interface AnalyticsData {
  topVerses: { reference: string; cnt: number; last?: number }[]
  topQueries: { query: string; cnt: number; last?: number }[]
  byBook: { book: string; cnt: number }[]
}

function csvCell(value: string | number): string {
  return `"${String(value).replace(/"/g, '""')}"`
}

export default function AnalyticsDashboard({
  initialData,
  initialDays = 30,
}: {
  initialData: AnalyticsData
  initialDays?: number
}) {
  const [days, setDays] = useState(initialDays)
  // The server rendered the first payload, so there is no blank first paint.
  const [data, setData] = useState<AnalyticsData | null>(initialData)
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [updatedAt, setUpdatedAt] = useState<number | null>(null)
  const isFirstRender = useRef(true)

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true)
    else setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/analytics?days=${days}`, { cache: 'no-store' })
      if (!res.ok) throw new Error(`Request failed with status ${res.status}`)
      const json = (await res.json()) as AnalyticsData
      setData({
        topVerses: Array.isArray(json.topVerses) ? json.topVerses : [],
        topQueries: Array.isArray(json.topQueries) ? json.topQueries : [],
        byBook: Array.isArray(json.byBook) ? json.byBook : [],
      })
      setUpdatedAt(Date.now())
    } catch {
      setError('Could not load analytics. Check your connection and try again.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [days])

  useEffect(() => {
    // Skip the mount pass: initial data already came from the server.
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    load()
  }, [load])

  const exportCsv = () => {
    if (!data) return
    const rows: (string | number)[][] = [
      ['Section', 'Label', 'Count'],
      ['Summary', 'Total displayed', data.topVerses.reduce((a, b) => a + Number(b.cnt || 0), 0)],
      ['Summary', 'Unique verses', data.topVerses.length],
      ['Summary', 'Unique books', data.byBook.length],
      [],
      ['Top Verses', 'Reference', 'Count'],
      ...data.topVerses.map(v => ['Top Verses', v.reference, Number(v.cnt)]),
      [],
      ['Top Search Queries', 'Query', 'Count'],
      ...data.topQueries.map(q => ['Top Search Queries', q.query, Number(q.cnt)]),
      [],
      ['Usage by Book', 'Book', 'Count'],
      ...data.byBook.map(b => ['Usage by Book', b.book, Number(b.cnt)]),
    ]
    const csv = rows.map(r => r.map(csvCell).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `analytics-${days}d.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const isEmpty = data && data.topVerses.length === 0 && data.topQueries.length === 0

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0a0a0f]">
      <header className="h-14 bg-white dark:bg-zinc-900 border-b border-slate-200 dark:border-zinc-800 px-4 flex items-center gap-3">
        <Link href="/" className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 flex items-center justify-center" aria-label="Back to home">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h1 className="text-sm font-semibold text-slate-900 dark:text-white">Pastor Analytics</h1>
        {updatedAt && (
          <span className="hidden md:inline text-[11px] text-slate-400 dark:text-zinc-500">
            Updated {new Date(updatedAt).toLocaleTimeString()}
          </span>
        )}
        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={() => load(true)}
            disabled={refreshing || loading}
            className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-700 disabled:opacity-50 transition-colors cursor-pointer"
            aria-label="Refresh analytics"
            title="Refresh"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
          <label htmlFor="analytics-range" className="sr-only">Date range</label>
          <select
            id="analytics-range"
            value={days}
            onChange={e => setDays(Number(e.target.value))}
            className="h-8 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-2 text-xs"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
          <button
            onClick={exportCsv}
            disabled={!data || loading}
            className="h-8 px-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-medium cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            title="Export all analytics tables as CSV"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 sm:p-6 space-y-4">
        {error && data && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 px-4 py-3" role="alert">
            <span className="flex items-center gap-2 text-xs text-amber-800 dark:text-amber-200">
              <AlertCircle className="w-4 h-4 shrink-0" /> {error} Showing the last loaded data.
            </span>
            <button onClick={() => load(true)} className="shrink-0 h-7 px-3 rounded-md bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium cursor-pointer">
              Retry
            </button>
          </div>
        )}

        {loading && !data && (
          <div className="space-y-4" role="status" aria-live="polite" aria-label="Loading analytics">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[0, 1, 2, 3].map(i => (
                <div key={i} className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 p-4">
                  <div className="h-2.5 w-20 skeleton rounded-full" />
                  <div className="h-7 w-12 skeleton rounded mt-3" />
                </div>
              ))}
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {[0, 1].map(i => (
                <div key={i} className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 p-4 space-y-3">
                  <div className="h-2.5 w-24 skeleton rounded-full" />
                  {[0, 1, 2, 3].map(j => <div key={j} className="h-6 skeleton rounded" />)}
                </div>
              ))}
            </div>
            <span className="sr-only">Loading analytics…</span>
          </div>
        )}

        {error && !data && (
          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 p-8 text-center" role="alert">
            <div className="w-11 h-11 rounded-2xl bg-amber-50 dark:bg-amber-950/30 flex items-center justify-center mx-auto mb-3">
              <AlertCircle className="w-5 h-5 text-amber-500" />
            </div>
            <p className="text-sm font-medium text-slate-800 dark:text-zinc-100">Analytics unavailable</p>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 mb-4">{error}</p>
            <button onClick={() => load()} className="h-8 px-3 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-medium cursor-pointer">
              Try again
            </button>
          </div>
        )}

        {data && (
          <>
            {isEmpty && !error && (
              <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 p-8 text-center">
                <p className="text-sm font-medium text-slate-700 dark:text-zinc-200">No data yet</p>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">Display verses and search to see insights here.</p>
              </div>
            )}

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 p-4"><p className="text-xs text-slate-500">Total displayed</p><p className="text-2xl font-semibold mt-1">{data.topVerses.reduce((a, b) => a + Number(b.cnt || 0), 0)}</p></div>
              <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 p-4"><p className="text-xs text-slate-500">Unique verses</p><p className="text-2xl font-semibold mt-1">{data.topVerses.length}</p></div>
              <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 p-4"><p className="text-xs text-slate-500">Unique books</p><p className="text-2xl font-semibold mt-1">{data.byBook.length}</p></div>
              <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 p-4"><p className="text-xs text-slate-500">Top query</p><p className="text-sm font-semibold mt-1 truncate">{data.topQueries[0]?.query || '—'}</p></div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 p-4">
                <h2 className="text-xs font-semibold mb-3">Top Verses</h2>
                <div className="space-y-1">
                  {data.topVerses.length > 0 ? data.topVerses.map(v => (
                    <div key={v.reference} className="flex justify-between text-xs py-1.5 border-b border-slate-100 dark:border-zinc-800 last:border-0"><span className="font-medium">{v.reference}</span><span className="text-slate-500">{v.cnt}×</span></div>
                  )) : <p className="text-xs text-slate-400 py-2">No verses displayed yet</p>}
                </div>
              </div>
              <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 p-4">
                <h2 className="text-xs font-semibold mb-3">Top Search Queries</h2>
                <div className="space-y-1">
                  {data.topQueries.length > 0 ? data.topQueries.map(q => (
                    <div key={q.query} className="flex justify-between text-xs py-1.5 border-b border-slate-100 dark:border-zinc-800 last:border-0"><span>{q.query}</span><span className="text-slate-500">{q.cnt}×</span></div>
                  )) : <p className="text-xs text-slate-400 py-2">No searches recorded yet</p>}
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 p-4">
              <h2 className="text-xs font-semibold mb-3">Usage by Book</h2>
              <div className="space-y-1">
                {data.byBook.length > 0 ? data.byBook.map(b => {
                  const max = Math.max(...data.byBook.map(x => Number(x.cnt)), 1)
                  const w = (Number(b.cnt) / max) * 100
                  return (
                    <div key={b.book} className="flex items-center gap-2 text-xs">
                      <span className="w-28 truncate font-medium">{b.book}</span>
                      <div className="flex-1 h-2.5 bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                        <div className="h-full bg-slate-900 dark:bg-white rounded-full transition-all" style={{ width: `${w}%` }} />
                      </div>
                      <span className="w-8 text-right text-slate-500 font-medium">{b.cnt}</span>
                    </div>
                  )
                }) : <p className="text-xs text-slate-400 py-2">No book usage recorded yet</p>}
              </div>
              {data.byBook.length >= 3 && (
                <div className="mt-3 pt-3 border-t border-slate-100 dark:border-zinc-800">
                  <p className="text-[11px] text-slate-400 dark:text-zinc-500">💡 Insight: Your most-used book is <span className="font-medium text-slate-600 dark:text-zinc-300">{data.byBook[0]?.book}</span> with {data.byBook[0]?.cnt} displays.</p>
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  )
}
