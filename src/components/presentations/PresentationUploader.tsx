'use client'

import { useCallback, useRef, useState } from 'react'
import { FileUp, Loader2, Presentation as PresentationIcon, UploadCloud } from 'lucide-react'
import { useToast } from '@/components/Toast'
import { inspectPresentation } from '@/lib/presentations/parse'
import { newPresentationId, savePresentation, type PresentationRecord } from '@/lib/presentations/storage'
import {
  MAX_PRESENTATION_BYTES,
  PPTX_MIME,
  presentationTitleFromFileName,
  validatePresentationFile,
} from '@/lib/presentations/validation'

type Phase = 'idle' | 'validating' | 'processing' | 'error'

interface PresentationUploaderProps {
  onUploaded: (record: PresentationRecord) => void
}

const NO_FILE_MESSAGE = 'That file was not accepted. Choose a PowerPoint .pptx file.'

export default function PresentationUploader({ onUploaded }: PresentationUploaderProps) {
  const { toast } = useToast()
  const inputRef = useRef<HTMLInputElement>(null)
  const dragDepth = useRef(0)
  const [phase, setPhase] = useState<Phase>('idle')
  const [error, setError] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  const handleFile = useCallback(
    async (file: File) => {
      setError(null)
      setPhase('validating')

      const validation = await validatePresentationFile(file)
      if (!validation.ok) {
        setError(validation.error)
        setPhase('error')
        return
      }

      setPhase('processing')
      // Let the "Processing slides…" state paint before the parser blocks.
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

      try {
        const inspection = await inspectPresentation(file)
        const now = Date.now()
        const record: PresentationRecord = {
          id: newPresentationId(),
          title: presentationTitleFromFileName(file.name),
          originalFileName: file.name,
          file,
          size: file.size,
          slideCount: inspection.slideCount,
          width: inspection.width,
          height: inspection.height,
          previewHtml: inspection.previewHtml,
          previewCss: inspection.previewCss,
          lastSlide: 0,
          createdAt: now,
          updatedAt: now,
        }
        await savePresentation(record)
        toast('Presentation ready to preach', 'success')
        onUploaded(record)
        setPhase('idle')
      } catch (uploadError) {
        const message =
          uploadError instanceof Error
            ? uploadError.message
            : 'We could not process this presentation. Try exporting it again as .pptx.'
        setError(message)
        setPhase('error')
      }
    },
    [onUploaded, toast],
  )

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    void handleFile(file)
  }

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    dragDepth.current = 0
    setIsDragging(false)
    const file = event.dataTransfer.files?.[0]
    if (!file) {
      setError(NO_FILE_MESSAGE)
      setPhase('error')
      return
    }
    void handleFile(file)
  }

  const busy = phase === 'validating' || phase === 'processing'
  const statusMessage =
    phase === 'validating'
      ? 'Checking presentation…'
      : phase === 'processing'
        ? 'Processing slides…'
        : null

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload a PowerPoint presentation"
        aria-disabled={busy}
        onClick={() => {
          if (!busy) inputRef.current?.click()
        }}
        onKeyDown={(event) => {
          if ((event.key === 'Enter' || event.key === ' ') && !busy) {
            event.preventDefault()
            inputRef.current?.click()
          }
        }}
        onDragEnter={(event) => {
          event.preventDefault()
          dragDepth.current += 1
          setIsDragging(true)
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          event.preventDefault()
          dragDepth.current = Math.max(0, dragDepth.current - 1)
          if (dragDepth.current === 0) setIsDragging(false)
        }}
        onDrop={handleDrop}
        className={`relative rounded-xl border-2 border-dashed px-5 py-8 sm:px-8 sm:py-10 text-center transition-colors ${
          busy ? 'cursor-wait' : 'cursor-pointer'
        } ${
          isDragging
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/20'
            : 'border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-slate-400 dark:hover:border-zinc-600'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={`.pptx,${PPTX_MIME}`}
          className="sr-only"
          onChange={handleInputChange}
          disabled={busy}
          tabIndex={-1}
        />

        <div className="mx-auto w-11 h-11 rounded-xl bg-slate-100 dark:bg-zinc-800 flex items-center justify-center mb-3">
          {busy ? (
            <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
          ) : (
            <UploadCloud className="w-5 h-5 text-slate-500 dark:text-zinc-400" />
          )}
        </div>

        {statusMessage ? (
          <p className="text-sm font-medium text-slate-900 dark:text-white" role="status" aria-live="polite">
            {statusMessage}
          </p>
        ) : (
          <>
            <p className="text-sm font-medium text-slate-900 dark:text-white">
              Drag &amp; drop your PowerPoint here
            </p>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
              .pptx only · up to {Math.round(MAX_PRESENTATION_BYTES / (1024 * 1024))} MB · stays on this device
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-medium">
              <FileUp className="w-3.5 h-3.5" />
              Choose PowerPoint
            </span>
          </>
        )}

        {busy && (
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1.5 flex items-center justify-center gap-1.5">
            <PresentationIcon className="w-3.5 h-3.5" />
            Large decks can take a few moments. The rest of the app stays usable.
          </p>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="mt-3 px-3 py-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs leading-relaxed text-amber-800 dark:text-amber-200"
        >
          {error}
        </div>
      )}
    </div>
  )
}
