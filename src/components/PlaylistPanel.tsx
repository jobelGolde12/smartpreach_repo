'use client'
import { useEffect, useState } from 'react'
import { createPlaylist, listPlaylists, getPlaylist, addPlaylistItem, removePlaylistItem, deletePlaylist, reorderPlaylistItems } from '@/lib/serverActions'
import { BibleVerse } from '@/lib/bibleApi'
import { Plus, Trash2, Play, ChevronUp, ChevronDown } from 'lucide-react'
import ConfirmDialog from './ConfirmDialog'

export default function PlaylistPanel({ onSelectVerse, currentVerse }: { onSelectVerse: (v: BibleVerse) => void; currentVerse?: BibleVerse | null }) {
  const [playlists, setPlaylists] = useState<unknown[]>([])
  const [activeId, setActiveId] = useState<number | null>(null)
  const [items, setItems] = useState<unknown[]>([])
  const [idx, setIdx] = useState(0)
  const [title, setTitle] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; title: string } | null>(null)

  const refresh = async () => setPlaylists(await listPlaylists())
  useEffect(() => {
    let cancelled = false
    void listPlaylists().then((rows) => {
      if (!cancelled) setPlaylists(rows)
    })
    return () => { cancelled = true }
  }, [])
  useEffect(() => {
    if (!activeId) return
    let cancelled = false
    void getPlaylist(activeId).then((playlist) => {
      if (cancelled || !playlist) return
      setItems(playlist.items as unknown[])
      setIdx(Number(localStorage.getItem(`pl-${activeId}-idx`) || 0))
    })
    return () => { cancelled = true }
  }, [activeId])
  useEffect(() => { if (activeId) localStorage.setItem(`pl-${activeId}-idx`, String(idx)) }, [idx, activeId])

  const handleCreate = async () => {
    if (!title.trim()) return
    const r = await createPlaylist(title.trim())
    if ((r as { id?: number }).id) { setTitle(''); refresh(); setActiveId((r as { id: number }).id) }
  }

  const addCurrent = async () => {
    if (!activeId || !currentVerse) return
    await addPlaylistItem(activeId, currentVerse.reference, currentVerse.book_name, currentVerse.chapter, currentVerse.verse, currentVerse.text)
    const d = await getPlaylist(activeId); if (d) setItems(d.items as unknown[])
  }

  const playAt = (i: number) => {
    setIdx(i)
    const it = (items as { reference: string; text: string; book: string; chapter: number; verse: number }[])[i]
    if (it) onSelectVerse({ book_name: it.book, book_id: it.book, chapter: it.chapter, verse: it.verse, text: it.text || '', reference: it.reference })
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-3 border-b border-slate-100 dark:border-zinc-800 space-y-2">
        <div className="flex gap-2">
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="New playlist" className="flex-1 min-w-0 h-8 px-2 text-xs border border-slate-200 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800" />
          <button onClick={handleCreate} className="h-8 px-3 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-medium flex items-center gap-1 shrink-0 cursor-pointer"><Plus className="w-3 h-3" />Create</button>
        </div>
        {activeId && <button onClick={addCurrent} disabled={!currentVerse} className="w-full h-7 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs disabled:opacity-50 cursor-pointer">+ Add current verse to playlist</button>}
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        <div className="space-y-1">
          {(playlists as { id: number; title: string }[]).map(p => (
            <div key={p.id} onClick={() => { setItems([]); setIdx(0); setActiveId(p.id) }} className={`flex items-center justify-between px-2.5 py-2 rounded-lg border cursor-pointer ${activeId === p.id ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white' : 'bg-white dark:bg-zinc-800 border-slate-200 dark:border-zinc-700'}`}>
              <span className="flex-1 min-w-0 text-xs font-medium truncate">{p.title}</span>
              <button onClick={e => { e.stopPropagation(); setDeleteTarget({ id: p.id, title: p.title }) }} className="ml-2 shrink-0 text-slate-400 hover:text-red-500 cursor-pointer"><Trash2 className="w-3 h-3" /></button>
            </div>
          ))}
          {playlists.length === 0 && <p className="text-xs text-slate-500 text-center py-4">No playlists yet.</p>}
        </div>
        {activeId && (
          <div className="border border-slate-200 dark:border-zinc-700 rounded-xl p-2 bg-slate-50 dark:bg-zinc-800/50">
            <div className="flex items-center justify-between mb-2 px-1">
              <span className="text-xs font-semibold">Items {items.length ? `${idx + 1} / ${items.length}` : ''}</span>
              <div className="flex gap-1">
                <button onClick={() => idx > 0 && playAt(idx - 1)} disabled={idx === 0} className="h-6 px-2 rounded bg-white dark:bg-zinc-700 border border-slate-200 dark:border-zinc-600 text-xs disabled:opacity-40 cursor-pointer">Prev</button>
                <button onClick={() => idx < items.length - 1 && playAt(idx + 1)} disabled={idx >= items.length - 1} className="h-6 px-2 rounded bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs disabled:opacity-40 cursor-pointer">Next</button>
                <button onClick={() => { if (items.length) playAt(idx) }} className="h-6 px-2 rounded bg-white dark:bg-zinc-700 border border-slate-200 dark:border-zinc-600 text-xs cursor-pointer"><Play className="w-3 h-3" /></button>
              </div>
            </div>
            <div className="space-y-1">
              {(items as { id: number; reference: string }[]).map((it, i) => (
                <div key={it.id} className={`flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs ${i === idx ? 'bg-white dark:bg-zinc-700 border border-slate-300 dark:border-zinc-600 font-medium' : 'bg-white/60 dark:bg-zinc-900 border border-transparent'}`}>
                  <span className="flex-1 min-w-0 truncate cursor-pointer" onClick={() => playAt(i)}>{i + 1}. {it.reference}</span>
                  <button onClick={async () => { const ids = (items as { id: number }[]).map(x => x.id); const tmp = [...ids]; if (i > 0) { [tmp[i], tmp[i - 1]] = [tmp[i - 1], tmp[i]]; await reorderPlaylistItems(activeId, tmp); const d = await getPlaylist(activeId); if (d) setItems(d.items as unknown[]) } }} className="w-5 h-5 shrink-0 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-zinc-600 rounded cursor-pointer"><ChevronUp className="w-3 h-3" /></button>
                  <button onClick={async () => { const ids = (items as { id: number }[]).map(x => x.id); const tmp = [...ids]; if (i < ids.length - 1) { [tmp[i], tmp[i + 1]] = [tmp[i + 1], tmp[i]]; await reorderPlaylistItems(activeId, tmp); const d = await getPlaylist(activeId); if (d) setItems(d.items as unknown[]) } }} className="w-5 h-5 shrink-0 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-zinc-600 rounded cursor-pointer"><ChevronDown className="w-3 h-3" /></button>
                  <button onClick={async () => { await removePlaylistItem(it.id); const d = await getPlaylist(activeId); if (d) setItems(d.items as unknown[]) }} className="shrink-0 text-slate-400 hover:text-red-500 cursor-pointer"><Trash2 className="w-3 h-3" /></button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete playlist"
        message={`Delete "${deleteTarget?.title || ''}"? This cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={async () => { if (deleteTarget) { await deletePlaylist(deleteTarget.id); setDeleteTarget(null); refresh() } }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
