'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function AnalyticsPage() {
  const [days, setDays] = useState(30)
  const [data, setData] = useState<{ topVerses: { reference: string; cnt: number; last: number }[]; topQueries: { query: string; cnt: number }[]; byBook: { book: string; cnt: number }[] } | null>(null)

  useEffect(() => {
    fetch(`/api/analytics?days=${days}`).then(r => r.json()).then(setData).catch(() => {})
  }, [days])

  const exportCsv = () => {
    if (!data) return
    const rows = [['reference','count'], ...data.topVerses.map(v => [v.reference, String(v.cnt)])]
    const csv = rows.map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `analytics-${days}d.csv`; a.click(); URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0a0a0f]">
      <header className="h-14 bg-white dark:bg-zinc-900 border-b border-slate-200 dark:border-zinc-800 px-4 flex items-center gap-3">
        <Link href="/" className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 flex items-center justify-center"><ArrowLeft className="w-4 h-4" /></Link>
        <h1 className="text-sm font-semibold text-slate-900 dark:text-white">Pastor Analytics</h1>
        <div className="ml-auto flex items-center gap-2">
          <select value={days} onChange={e => setDays(Number(e.target.value))} className="h-8 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-2 text-xs">
            <option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option>
          </select>
          <button onClick={exportCsv} className="h-8 px-3 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-medium cursor-pointer">Export CSV</button>
        </div>
      </header>
      <main className="max-w-5xl mx-auto p-4 sm:p-6 space-y-4">
        {!data && <p className="text-sm text-slate-500">Loading…</p>}
        {data && (
          <>
            {data.topVerses.length === 0 && data.topQueries.length === 0 && (
              <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 p-8 text-center">
                <p className="text-sm font-medium text-slate-700 dark:text-zinc-200">No data yet</p><p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">Display verses and search to see insights here.</p>
              </div>
            )}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 p-4"><p className="text-xs text-slate-500">Total displayed</p><p className="text-2xl font-semibold mt-1">{data.topVerses.reduce((a, b) => a + (b.cnt as number), 0)}</p></div>
              <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 p-4"><p className="text-xs text-slate-500">Unique verses</p><p className="text-2xl font-semibold mt-1">{data.topVerses.length}</p></div>
              <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 p-4"><p className="text-xs text-slate-500">Unique books</p><p className="text-2xl font-semibold mt-1">{data.byBook.length}</p></div>
              <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 p-4"><p className="text-xs text-slate-500">Top query</p><p className="text-sm font-semibold mt-1 truncate">{data.topQueries[0]?.query || '—'}</p></div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 p-4">
                <h3 className="text-xs font-semibold mb-3">Top Verses</h3>
                <div className="space-y-1">
                  {data.topVerses.map(v => (
                    <div key={v.reference} className="flex justify-between text-xs py-1.5 border-b border-slate-100 dark:border-zinc-800 last:border-0"><span className="font-medium">{v.reference}</span><span className="text-slate-500">{v.cnt}×</span></div>
                  ))}
                </div>
              </div>
              <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 p-4">
                <h3 className="text-xs font-semibold mb-3">Top Search Queries</h3>
                <div className="space-y-1">
                  {data.topQueries.length > 0 ? data.topQueries.map(q => (
                    <div key={q.query} className="flex justify-between text-xs py-1.5 border-b border-slate-100 dark:border-zinc-800 last:border-0"><span>{q.query}</span><span className="text-slate-500">{q.cnt}×</span></div>
                  )) : <p className="text-xs text-slate-400 py-2">No searches recorded yet</p>}
                </div>
              </div>
            </div>
            <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 p-4">
              <h3 className="text-xs font-semibold mb-3">Usage by Book</h3>
              <div className="space-y-1">
                {data.byBook.map(b => {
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
                })}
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
