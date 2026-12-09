'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, HardDrive, Loader2, Presentation as PresentationIcon, X } from 'lucide-react'
import ConfirmDialog from '@/components/ConfirmDialog'
import { useToast } from '@/components/Toast'
import {
  deletePresentation,
  listPresentations,
  updatePresentation,
  type PresentationRecord,
} from '@/lib/presentations/storage'
import { formatBytes, MAX_PRESENTATION_BYTES } from '@/lib/presentations/validation'
import PresentationCard from './PresentationCard'
import PresentationUploader from './PresentationUploader'

export default function PresentationLibrary() {
  const { toast } = useToast()
  const [records, setRecords] = useState<PresentationRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [renaming, setRenaming] = useState<PresentationRecord | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const [deleting, setDeleting] = useState<PresentationRecord | null>(null)

  const refresh = useCallback(async () => {
    try {
      setRecords(await listPresentations())
      setLoadError(null)
    } catch {
      setLoadError('Could not open the presentation library in this browser.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const handleUploaded = (record: PresentationRecord) => {
    setRecords((previous) => [record, ...previous])
  }

  const startRename = (record: PresentationRecord) => {
    setRenaming(record)
    setRenameValue(record.title)
  }

  const submitRename = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!renaming) return
    const title = renameValue.replace(/\s+/g, ' ').trim()
    if (!title) {
      toast('Enter a name for this presentation', 'error')
      return
    }
    await updatePresentation(renaming.id, { title: title.slice(0, 120) })
    setRenaming(null)
    await refresh()
    toast('Presentation renamed', 'success')
  }

  const confirmDelete = async () => {
    if (!deleting) return
    const { id, title } = deleting
    try {
      await deletePresentation(id)
      setDeleting(null)
      setRecords((previous) => previous.filter((record) => record.id !== id))
      toast(`Deleted “${title}”`, 'info')
    } catch {
      toast('Could not delete this presentation. Please try again.', 'error')
    }
  }

  const totalBytes = records.reduce((sum, record) => sum + record.size, 0)

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0a0a0f] flex flex-col">
      <header className="h-14 bg-white dark:bg-zinc-900 border-b border-slate-200 dark:border-zinc-800 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-10 shrink-0">
        <Link
          href="/"
          className="w-9 h-9 inline-flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-400 transition-colors cursor-pointer shrink-0"
          aria-label="Back to home"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <h1 className="text-sm font-semibold tracking-tight text-slate-900 dark:text-white truncate px-2 flex items-center gap-2">
          <PresentationIcon className="w-4 h-4 text-slate-400" />
          Presentations
        </h1>
        <div className="w-9 h-9 shrink-0" aria-hidden="true" />
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-6">
        <div className="space-y-6">
          <section>
            <div className="mb-2 px-1">
              <h2 className="text-[11px] font-semibold tracking-widest uppercase text-slate-500 dark:text-zinc-400">
                Preach from PowerPoint
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 leading-relaxed">
                Your deck keeps its own design, fonts, and layout. Files are rendered privately in this browser and are
                never uploaded to a server.
              </p>
            </div>
            <PresentationUploader onUploaded={handleUploaded} />
            <p className="mt-2 px-1 text-[11px] text-slate-400 dark:text-zinc-500 flex items-center gap-1.5">
              <HardDrive className="w-3 h-3 shrink-0" />
              {records.length > 0
                ? `${records.length} ${records.length === 1 ? 'presentation' : 'presentations'} · ${formatBytes(totalBytes)} stored on this device · ${Math.round(MAX_PRESENTATION_BYTES / (1024 * 1024))} MB per file`
                : `Stored on this device · ${Math.round(MAX_PRESENTATION_BYTES / (1024 * 1024))} MB per file`}
            </p>
          </section>

          <section aria-labelledby="presentation-list-heading">
            <h2
              id="presentation-list-heading"
              className="text-[11px] font-semibold tracking-widest uppercase text-slate-500 dark:text-zinc-400 mb-2 px-1"
            >
              My presentations
            </h2>

            {isLoading ? (
              <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-10 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
                <Loader2 className="w-4 h-4 animate-spin" />
                Loading your presentations…
              </div>
            ) : loadError ? (
              <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-4 text-xs text-amber-800 dark:text-amber-200">
                {loadError}
              </div>
            ) : records.length === 0 ? (
              <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-6 py-10 text-center">
                <div className="mx-auto w-11 h-11 rounded-xl bg-slate-100 dark:bg-zinc-800 flex items-center justify-center mb-3">
                  <PresentationIcon className="w-5 h-5 text-slate-400 dark:text-zinc-500" />
                </div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">No presentations yet</p>
                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                  Upload a .pptx above and it will appear here, ready to present.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {records.map((record) => (
                  <PresentationCard
                    key={record.id}
                    record={record}
                    onRename={startRename}
                    onDelete={setDeleting}
                  />
                ))}
              </div>
            )}
          </section>

          <p className="px-1 text-[11px] leading-relaxed text-slate-400 dark:text-zinc-500">
            Limitations: slide animations are flattened, legacy .ppt files and password-protected decks are not supported,
            and fonts that are not installed on this device may be substituted. Speaker notes are available in the viewer.
          </p>
        </div>
      </main>

      {renaming && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="rename-title">
          <div className="absolute inset-0 bg-slate-900/40" onClick={() => setRenaming(null)} aria-hidden="true" />
          <form
            onSubmit={submitRename}
            className="relative bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 w-full max-w-sm p-5 shadow-xl"
          >
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 id="rename-title" className="text-sm font-semibold text-slate-900 dark:text-white">
                Rename presentation
              </h2>
              <button
                type="button"
                onClick={() => setRenaming(null)}
                className="w-7 h-7 rounded-md hover:bg-slate-100 dark:hover:bg-zinc-800 flex items-center justify-center cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <label htmlFor="presentation-name" className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
              Name
            </label>
            <input
              id="presentation-name"
              value={renameValue}
              onChange={(event) => setRenameValue(event.target.value)}
              maxLength={120}
              autoFocus
              className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            />
            <div className="flex items-center justify-end gap-2 mt-4">
              <button
                type="button"
                onClick={() => setRenaming(null)}
                className="h-8 px-3 rounded-lg text-xs font-medium border border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-8 px-3 rounded-lg text-xs font-medium bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-zinc-100 transition-colors cursor-pointer"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={deleting !== null}
        title="Delete this presentation?"
        message={
          deleting
            ? `“${deleting.title}” and its slides will be removed from this device. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        variant="danger"
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleting(null)}
      />
    </div>
  )
}
