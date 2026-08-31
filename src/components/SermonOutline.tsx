'use client'
import { useEffect, useState } from 'react'
import { createSermon, listSermons, getSermonWithPoints, upsertOutlinePoint, deleteSermon, deleteOutlinePoint } from '@/lib/serverActions'
import { Plus, Trash2, Play } from 'lucide-react'
import ConfirmDialog from './ConfirmDialog'

export default function SermonOutline({ onSelectVerse }: { onSelectVerse: (ref: string) => void }) {
  const [sermons, setSermons] = useState<unknown[]>([])
  const [activeId, setActiveId] = useState<number | null>(null)
  const [points, setPoints] = useState<unknown[]>([])
  const [title, setTitle] = useState('')
  const [presentIdx, setPresentIdx] = useState(0)
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; title: string } | null>(null)

  const refresh = async () => setSermons(await listSermons())
  useEffect(() => { refresh() }, [])
  useEffect(() => {
    if (activeId) getSermonWithPoints(activeId).then(d => { if (d) setPoints(d.points as unknown[]) })
    else setPoints([])
  }, [activeId])

  const handleCreate = async () => {
    if (!title.trim()) return
    const r = await createSermon(title.trim())
    if ((r as { id?: number }).id) { setTitle(''); refresh(); setActiveId((r as { id: number }).id) }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-3 border-b border-slate-100 dark:border-zinc-800 space-y-2">
        <div className="flex gap-2">
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="New sermon title" className="flex-1 h-8 px-2 text-xs border border-slate-200 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800" />
          <button onClick={handleCreate} className="h-8 px-3 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-medium cursor-pointer"><Plus className="w-3 h-3 inline mr-1" />Create</button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {sermons.length === 0 && <p className="text-xs text-slate-500 dark:text-zinc-400 text-center py-8">No outlines yet. Create your first sermon above.</p>}
        <div className="space-y-1">
          {(sermons as { id: number; title: string }[]).map(s => (
            <div key={s.id} className={`flex items-center justify-between px-2.5 py-2 rounded-lg border cursor-pointer ${activeId === s.id ? 'bg-slate-900 dark:bg-white border-slate-900 dark:border-white text-white dark:text-slate-900' : 'bg-white dark:bg-zinc-800 border-slate-200 dark:border-zinc-700'}`} onClick={() => setActiveId(s.id)}>
              <span className="text-xs font-medium truncate">{s.title}</span>
              <button onClick={e => { e.stopPropagation(); setDeleteTarget({ id: s.id, title: s.title }) }} className="ml-2 text-slate-400 hover:text-red-500 cursor-pointer"><Trash2 className="w-3 h-3" /></button>
            </div>
          ))}
        </div>
        {activeId && (
          <div className="border border-slate-200 dark:border-zinc-700 rounded-xl p-3 bg-slate-50 dark:bg-zinc-800/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold">Outline Points</span>
              <button onClick={async () => { await upsertOutlinePoint({ sermon_id: activeId, title: 'New point', position: points.length }); const d = await getSermonWithPoints(activeId); if (d) setPoints(d.points as unknown[]) }} className="text-xs bg-white dark:bg-zinc-700 border border-slate-200 dark:border-zinc-600 px-2 py-1 rounded-md cursor-pointer">+ Add</button>
            </div>
            <div className="space-y-2">
              {(points as { id: number; title: string; verse_reference: string | null; position: number }[]).map((p, idx) => (
                <div key={p.id} className={`p-2 rounded-lg border text-xs ${presentIdx === idx ? 'bg-white dark:bg-zinc-700 border-slate-300 dark:border-zinc-600' : 'bg-white/60 dark:bg-zinc-900 border-slate-200 dark:border-zinc-700'}`}>
                  <input defaultValue={p.title || ''} onBlur={e => upsertOutlinePoint({ id: p.id, sermon_id: activeId, title: e.target.value, position: p.position })} className="w-full bg-transparent outline-none font-medium" placeholder="Point title" />
                  <div className="flex gap-1 mt-1">
                    <input defaultValue={p.verse_reference || ''} onBlur={e => upsertOutlinePoint({ id: p.id, sermon_id: activeId, verse_reference: e.target.value, position: p.position })} placeholder="Verse ref e.g. John 3:16" className="flex-1 h-6 px-2 text-xs border border-slate-200 dark:border-zinc-600 rounded bg-white dark:bg-zinc-800" />
                    {p.verse_reference && <button onClick={() => onSelectVerse(p.verse_reference!)} className="h-6 px-2 rounded bg-slate-900 dark:bg-white text-white dark:text-slate-900 cursor-pointer"><Play className="w-3 h-3" /></button>}
                    <button onClick={async () => { await deleteOutlinePoint(p.id); const d = await getSermonWithPoints(activeId); if (d) setPoints(d.points as unknown[]) }} className="h-6 px-1 text-slate-400 hover:text-red-500 cursor-pointer"><Trash2 className="w-3 h-3" /></button>
                  </div>
                </div>
              ))}
            </div>
            {points.length > 0 && (
              <div className="flex gap-2 mt-3">
                <button onClick={() => setPresentIdx(Math.max(0, presentIdx - 1))} className="flex-1 h-7 rounded bg-white dark:bg-zinc-700 border border-slate-200 dark:border-zinc-600 text-xs cursor-pointer">Prev</button>
                <button onClick={() => { const pt = (points as { verse_reference: string | null }[])[presentIdx]; if (pt?.verse_reference) onSelectVerse(pt.verse_reference) }} className="flex-1 h-7 rounded bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs cursor-pointer">Show verse</button>
                <button onClick={() => setPresentIdx(Math.min(points.length - 1, presentIdx + 1))} className="flex-1 h-7 rounded bg-white dark:bg-zinc-700 border border-slate-200 dark:border-zinc-600 text-xs cursor-pointer">Next</button>
              </div>
            )}
            <button onClick={() => { const text = (points as { title: string; verse_reference: string | null }[]).map(p => `- ${p.title}${p.verse_reference ? ` (${p.verse_reference})` : ''}`).join('\n'); const blob = new Blob([text], { type: 'text/markdown' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'sermon-outline.md'; a.click(); URL.revokeObjectURL(url) }} className="w-full mt-3 h-7 rounded border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs cursor-pointer">Export Markdown</button>
          </div>
        )}
      </div>
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete sermon outline"
        message={`Delete "${deleteTarget?.title || ''}"? This cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={async () => { if (deleteTarget) { await deleteSermon(deleteTarget.id); setDeleteTarget(null); refresh() } }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
