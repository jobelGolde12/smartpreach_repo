'use client'

import Link from 'next/link'
import { Pencil, Play, Trash2 } from 'lucide-react'
import type { PresentationRecord } from '@/lib/presentations/storage'
import { formatBytes } from '@/lib/presentations/validation'
import StoredSlidePreview from './StoredSlidePreview'

interface PresentationCardProps {
  record: PresentationRecord
  onRename: (record: PresentationRecord) => void
  onDelete: (record: PresentationRecord) => void
}

function aspectLabel(width: number, height: number): string {
  const ratio = width / height
  if (Math.abs(ratio - 16 / 9) < 0.02) return '16:9'
  if (Math.abs(ratio - 4 / 3) < 0.02) return '4:3'
  return `${Math.round(width)}×${Math.round(height)}`
}

function uploadedLabel(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export default function PresentationCard({ record, onRename, onDelete }: PresentationCardProps) {
  const hasProgress = record.lastSlide > 0 && record.lastSlide < record.slideCount

  return (
    <article className="group bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 overflow-hidden flex flex-col">
      <Link
        href={`/presentations/${record.id}`}
        className="block relative focus-visible:outline-offset-[-2px]"
        aria-label={`Open ${record.title}`}
      >
        <StoredSlidePreview
          html={record.previewHtml}
          css={record.previewCss}
          width={record.width}
          height={record.height}
          className="border-b border-slate-100 dark:border-zinc-800"
        />
        <span className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/20 transition-colors" />
        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 h-7 px-2.5 rounded-md bg-slate-900/75 text-white text-[11px] font-medium opacity-0 group-hover:opacity-100 transition-opacity">
          <Play className="w-3 h-3" />
          Open
        </span>
      </Link>

      <div className="p-3.5 flex flex-col gap-3 flex-1">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white truncate" title={record.title}>
            {record.title}
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
            {record.slideCount} {record.slideCount === 1 ? 'slide' : 'slides'} · {aspectLabel(record.width, record.height)} ·{' '}
            {formatBytes(record.size)}
          </p>
          <p className="text-[11px] text-slate-400 dark:text-zinc-500 mt-0.5">
            Uploaded {uploadedLabel(record.createdAt)}
            {hasProgress ? ` · continue at slide ${record.lastSlide + 1}` : ''}
          </p>
        </div>

        <div className="mt-auto flex items-center gap-1.5">
          <Link
            href={`/presentations/${record.id}?present=1`}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-medium hover:bg-slate-800 dark:hover:bg-zinc-100 transition-colors"
          >
            <Play className="w-3.5 h-3.5" />
            Present
          </Link>
          <Link
            href={`/presentations/${record.id}`}
            className="inline-flex items-center h-8 px-3 rounded-lg border border-slate-200 dark:border-zinc-700 text-xs font-medium text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors"
          >
            Open
          </Link>
          <div className="ml-auto flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => onRename(record)}
              className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              aria-label={`Rename ${record.title}`}
              title="Rename"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(record)}
              className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-500 dark:text-zinc-400 hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
              aria-label={`Delete ${record.title}`}
              title="Delete"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
