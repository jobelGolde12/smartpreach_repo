'use client'
import { useEffect, useState } from 'react'
import { createSermon, listSermons, getSermonWithPoints, upsertOutlinePoint, deleteSermon, deleteOutlinePoint } from '@/lib/serverActions'
import { Plus, Trash2, Play } from 'lucide-react'
import ConfirmDialog from './ConfirmDialog'
import { useToast } from './Toast'

type Point = { id: number; title: string | null; verse_reference: string | null; position: number }

export default function SermonOutline({ onSelectVerse }: { onSelectVerse: (ref: string) => void }) {
  const { toast } = useToast()
  const [sermons, setSermons] = useState<{ id: number; title: string }[]>([])
  const [activeId, setActiveId] = useState<number | null>(null)
  const [points, setPoints] = useState<Point[]>([])
  const [title, setTitle] = useState('')
  const [presentIdx, setPresentIdx] = useState(0)
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; title: string } | null>(null)
  const [creating, setCreating] = useState(false)

  const refresh = async () => {
    const rows = await listSermons() as unknown as { id: number; title: string }[]
    setSermons(rows)
  }
  useEffect(() => {
    let cancelled = false
    void listSermons().then((rows) => {
      if (!cancelled) setSermons(rows as unknown as { id: number; title: string }[])
    })
    return () => { cancelled = true }
  }, [])
  useEffect(() => {
    if (!activeId) return
    let cancelled = false
    void getSermonWithPoints(activeId).then((sermon) => {
      if (cancelled || !sermon) return
      setPoints(sermon.points as unknown as Point[])
      setPresentIdx(0)
    })
    return () => { cancelled = true }
  }, [activeId])

  const handleCreate = async () => {
    const t = title.trim()
    if (!t) { toast('Title is required', 'error'); return }
    if (t.length > 80) { toast('Title too long (max 80)', 'error'); return }
    setCreating(true)
    const r = await createSermon(t)
    setCreating(false)
    if ((r as { id?: number }).id) {
      setTitle('')
      await refresh()
      setActiveId((r as { id: number }).id)
      toast('Sermon created')
    } else {
      toast('Failed to create sermon', 'error')
    }
  }

  const savePoint = async (p: Point, patch: Partial<Point>) => {
    const updated = { ...p, ...patch }
    // optimistic update
    setPoints(prev => prev.map(x => x.id === p.id ? updated as Point : x))
    await upsertOutlinePoint({ id: p.id, sermon_id: activeId!, title: updated.title || undefined, verse_reference: updated.verse_reference || undefined, position: updated.position })
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-3 border-b border-slate-100 dark:border-zinc-800 space-y-2">
        <div className="flex gap-2">
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleCreate() }}
            placeholder="New sermon title"
            maxLength={80}
            className="flex-1 min-w-0 h-8 px-2 text-xs border border-slate-200 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 outline-none focus:border-slate-300 dark:focus:border-zinc-600"
            aria-label="New sermon title"
          />
          <button onClick={handleCreate} disabled={creating || !title.trim()} className="h-8 px-3 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-medium disabled:opacity-50 flex items-center gap-1 shrink-0 cursor-pointer">
            <Plus className="w-3 h-3" />Create
          </button>
        </div>
        <p className="text-[11px] text-slate-400">{title.length}/80</p>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {sermons.length === 0 && <p className="text-xs text-slate-500 dark:text-zinc-400 text-center py-8">No outlines yet. Create your first sermon above.</p>}
        <div className="space-y-1">
          {sermons.map(s => (
            <div key={s.id} className={`flex items-center justify-between px-2.5 py-2 rounded-lg border cursor-pointer transition-colors ${activeId === s.id ? 'bg-slate-900 dark:bg-white border-slate-900 dark:border-white text-white dark:text-slate-900' : 'bg-white dark:bg-zinc-800 border-slate-200 dark:border-zinc-700 hover:border-slate-300'}`} onClick={() => { setPoints([]); setPresentIdx(0); setActiveId(s.id) }}>
              <span className="flex-1 min-w-0 text-xs font-medium truncate">{s.title}</span>
              <button onClick={e => { e.stopPropagation(); setDeleteTarget({ id: s.id, title: s.title }) }} className="ml-2 shrink-0 text-slate-400 hover:text-red-500 cursor-pointer" aria-label={`Delete ${s.title}`}><Trash2 className="w-3 h-3" /></button>
            </div>
          ))}
        </div>
        {activeId && (
          <div className="border border-slate-200 dark:border-zinc-700 rounded-xl p-3 bg-slate-50 dark:bg-zinc-800/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold">Outline Points ({points.length})</span>
              <button onClick={async () => {
                await upsertOutlinePoint({ sermon_id: activeId, title: 'New point', position: points.length })
                const d = await getSermonWithPoints(activeId)
                if (d) setPoints(d.points as unknown as Point[])
                toast('Point added')
              }} className="text-xs bg-white dark:bg-zinc-700 border border-slate-200 dark:border-zinc-600 px-2 py-1 rounded-md hover:bg-slate-50 cursor-pointer">+ Add</button>
            </div>
            <div className="space-y-2">
              {points.map((p, idx) => (
                <div key={p.id} className={`p-2 rounded-lg border text-xs transition-colors ${presentIdx === idx ? 'bg-white dark:bg-zinc-700 border-slate-300 dark:border-zinc-600' : 'bg-white/60 dark:bg-zinc-900 border-slate-200 dark:border-zinc-700'}`}>
                  <input
                    value={p.title || ''}
                    onChange={e => savePoint(p, { title: e.target.value })}
                    className="w-full bg-transparent outline-none font-medium placeholder:text-slate-400"
                    placeholder="Point title"
                    maxLength={120}
                    aria-label={`Point ${idx + 1} title`}
                  />
                  <div className="flex gap-1 mt-1">
                    <input
                      value={p.verse_reference || ''}
                      onChange={e => savePoint(p, { verse_reference: e.target.value })}
                      placeholder="Verse ref e.g. John 3:16"
                      className="flex-1 min-w-0 h-6 px-2 text-xs border border-slate-200 dark:border-zinc-600 rounded bg-white dark:bg-zinc-800 outline-none focus:border-slate-300"
                      aria-label={`Point ${idx + 1} verse`}
                    />
                    {p.verse_reference && <button onClick={() => onSelectVerse(p.verse_reference!)} className="h-6 px-2 rounded bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 shrink-0 cursor-pointer" aria-label="Show verse"><Play className="w-3 h-3" /></button>}
                    <button onClick={async () => {
                      await deleteOutlinePoint(p.id)
                      const d = await getSermonWithPoints(activeId)
                      if (d) setPoints(d.points as unknown as Point[])
                      toast('Point removed', 'info')
                    }} className="h-6 px-1 shrink-0 text-slate-400 hover:text-red-500 cursor-pointer" aria-label="Delete point"><Trash2 className="w-3 h-3" /></button>
                  </div>
                </div>
              ))}
              {points.length === 0 && <p className="text-xs text-slate-400 text-center py-3">No points yet. Add one above.</p>}
            </div>
            {points.length > 0 && (
              <div className="flex gap-2 mt-3">
                <button onClick={() => setPresentIdx(Math.max(0, presentIdx - 1))} disabled={presentIdx === 0} className="flex-1 h-7 rounded bg-white dark:bg-zinc-700 border border-slate-200 dark:border-zinc-600 text-xs disabled:opacity-40 cursor-pointer">Prev</button>
                <button onClick={() => { const pt = points[presentIdx]; if (pt?.verse_reference) onSelectVerse(pt.verse_reference); else toast('No verse for this point', 'info') }} className="flex-1 h-7 rounded bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-medium cursor-pointer">Show verse</button>
                <button onClick={() => setPresentIdx(Math.min(points.length - 1, presentIdx + 1))} disabled={presentIdx >= points.length - 1} className="flex-1 h-7 rounded bg-white dark:bg-zinc-700 border border-slate-200 dark:border-zinc-600 text-xs disabled:opacity-40 cursor-pointer">Next</button>
              </div>
            )}
            <button onClick={() => {
              const text = points.map(p => `- ${p.title || 'Untitled'}${p.verse_reference ? ` (${p.verse_reference})` : ''}`).join('\n')
              const blob = new Blob([`# Sermon Outline\n\n${text}`], { type: 'text/markdown' })
              const url = URL.createObjectURL(blob)
              const a = document.createElement('a'); a.href = url; a.download = 'sermon-outline.md'; a.click(); URL.revokeObjectURL(url)
              toast('Exported sermon-outline.md')
            }} className="w-full mt-3 h-7 rounded border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs hover:bg-slate-50 cursor-pointer">Export Markdown</button>
          </div>
        )}
      </div>
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete sermon outline"
        message={`Delete "${deleteTarget?.title || ''}"? This cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={async () => { if (deleteTarget) { await deleteSermon(deleteTarget.id); setDeleteTarget(null); await refresh(); if (activeId === deleteTarget.id) setActiveId(null); toast('Sermon deleted', 'info') } }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
