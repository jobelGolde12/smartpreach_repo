'use client'
import { useEffect, useState } from 'react'
import { createCollection, listCollections, deleteCollection, addVerseToCollection, removeVerseFromCollection, getVersesByCollection, findVerseIdByReference, tagVerse, getVersesByTag, createPlaylist, addPlaylistItem } from '@/lib/serverActions'
import { Plus, Trash2, Tag, Play } from 'lucide-react'
import ConfirmDialog from './ConfirmDialog'
import { useToast } from './Toast'

export default function CollectionsPanel({ currentReference, onSelectReference }: { currentReference?: string | null; onSelectReference: (ref: string) => void }) {
  const { toast } = useToast()
  const [collections, setCollections] = useState<unknown[]>([])
  const [activeId, setActiveId] = useState<number | null>(null)
  const [verses, setVerses] = useState<unknown[]>([])
  const [name, setName] = useState('')
  const [tagInput, setTagInput] = useState('')
  const [filterTag, setFilterTag] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; name: string } | null>(null)

  const refresh = async () => setCollections(await listCollections())
  useEffect(() => {
    let cancelled = false
    void listCollections().then((rows) => {
      if (!cancelled) setCollections(rows)
    })
    return () => { cancelled = true }
  }, [])
  useEffect(() => {
    if (!activeId) return
    let cancelled = false
    void getVersesByCollection(activeId).then((rows) => {
      if (!cancelled) setVerses(rows as unknown[])
    })
    return () => { cancelled = true }
  }, [activeId])

  const handleCreate = async () => {
    if (!name.trim()) return
    await createCollection(name.trim())
    setName(''); refresh()
  }

  const addCurrent = async () => {
    if (!activeId || !currentReference) return
    const id = await findVerseIdByReference(currentReference)
    if (!id) return
    await addVerseToCollection(activeId, id)
    setVerses(await getVersesByCollection(activeId) as unknown[])
  }

  const handleTag = async () => {
    if (!currentReference || !tagInput.trim()) return
    const id = await findVerseIdByReference(currentReference)
    if (!id) return
    await tagVerse(id, tagInput.trim())
    setTagInput('')
  }

  const filterByTag = async () => {
    if (!filterTag.trim()) return
    const res = await getVersesByTag(filterTag.trim())
    setVerses(res as unknown[])
  }

  return (
    <div className="space-y-3 p-3">
      <div className="flex gap-2">
        <input value={name} onChange={e => setName(e.target.value)} placeholder="New collection" className="flex-1 min-w-0 h-8 px-2 text-xs border border-slate-200 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800" />
        <button onClick={handleCreate} className="h-8 px-3 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs flex items-center gap-1 shrink-0 cursor-pointer"><Plus className="w-3 h-3" />Create</button>
      </div>
      <div className="space-y-1">
        {(collections as { id: number; name: string }[]).map(c => (
          <div key={c.id} onClick={() => { setVerses([]); setActiveId(c.id) }} className={`flex items-center justify-between px-2.5 py-2 rounded-lg border cursor-pointer ${activeId === c.id ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white' : 'bg-white dark:bg-zinc-800 border-slate-200 dark:border-zinc-700'}`}>
            <span className="flex-1 min-w-0 truncate text-xs font-medium">{c.name}</span>
            <button onClick={e => { e.stopPropagation(); setDeleteTarget({ id: c.id, name: c.name }) }} className="shrink-0 text-slate-400 hover:text-red-500 cursor-pointer"><Trash2 className="w-3 h-3" /></button>
          </div>
        ))}
        {collections.length === 0 && <p className="text-xs text-slate-500 text-center py-2">No collections yet.</p>}
      </div>
      {activeId && (
        <div className="border border-slate-200 dark:border-zinc-700 rounded-xl p-2 bg-slate-50 dark:bg-zinc-800/50">
          <button onClick={addCurrent} disabled={!currentReference} className="w-full h-7 rounded-lg border border-slate-200 dark:border-zinc-600 bg-white dark:bg-zinc-700 text-xs disabled:opacity-40 cursor-pointer">+ Add current verse to collection</button>
          {verses.length > 0 && (
            <button onClick={async () => {
              const colName = (collections as { id: number; name: string }[]).find(c => c.id === activeId)?.name || 'Collection'
              const r = await createPlaylist(`${colName} (from collection)`, 'Created from collection', false)
              if ((r as { id?: number }).id) {
                for (const v of verses as { reference: string; book: string; chapter: number; verse: number; text: string }[]) {
                  await addPlaylistItem((r as { id: number }).id, v.reference, v.book, v.chapter, v.verse, v.text)
                }
                toast(`Playlist created from "${colName}"`)
              }
            }} className="w-full h-7 mt-1 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-medium flex items-center justify-center gap-1 cursor-pointer"><Play className="w-3 h-3" /> Play as playlist</button>
          )}
          <div className="mt-2 space-y-1">
            {(verses as { reference: string; id: number }[]).map(v => (
              <div key={v.id} className="flex items-center justify-between px-2 py-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-xs">
                <span className="flex-1 min-w-0 cursor-pointer truncate" onClick={() => onSelectReference(v.reference)}>{v.reference}</span>
                <button onClick={async () => { await removeVerseFromCollection(activeId, v.id); setVerses(await getVersesByCollection(activeId) as unknown[]) }} className="text-slate-400 hover:text-red-500 ml-2 cursor-pointer"><Trash2 className="w-3 h-3" /></button>
              </div>
            ))}
            {verses.length === 0 && <p className="text-xs text-slate-400 text-center py-2">No verses in this collection.</p>}
          </div>
        </div>
      )}
      <div className="border border-slate-200 dark:border-zinc-700 rounded-xl p-2 bg-white dark:bg-zinc-900">
        <p className="text-xs font-semibold mb-2 flex items-center gap-1"><Tag className="w-3 h-3" /> Tags</p>
        <div className="flex gap-1">
          <input value={tagInput} onChange={e => setTagInput(e.target.value)} placeholder="Tag current verse" className="flex-1 min-w-0 h-7 px-2 text-xs border border-slate-200 dark:border-zinc-600 rounded bg-white dark:bg-zinc-800" />
          <button onClick={handleTag} aria-label="Add tag" title="Add tag" className="h-7 w-7 inline-flex items-center justify-center rounded bg-slate-900 dark:bg-white text-white dark:text-slate-900 cursor-pointer shrink-0 hover:bg-slate-800 dark:hover:bg-zinc-100 transition-colors">
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="flex gap-1 mt-2">
          <input value={filterTag} onChange={e => setFilterTag(e.target.value)} placeholder="Filter by tag" className="flex-1 min-w-0 h-7 px-2 text-xs border border-slate-200 dark:border-zinc-600 rounded bg-white dark:bg-zinc-800" />
          <button onClick={filterByTag} className="h-7 px-2 shrink-0 rounded border border-slate-200 dark:border-zinc-600 bg-white dark:bg-zinc-800 text-xs cursor-pointer">Filter</button>
        </div>
      </div>
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete collection"
        message={`Delete "${deleteTarget?.name || ''}"? This will remove all verses from this collection.`}
        confirmLabel="Delete"
        onConfirm={async () => { if (deleteTarget) { await deleteCollection(deleteTarget.id); setDeleteTarget(null); refresh() } }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
