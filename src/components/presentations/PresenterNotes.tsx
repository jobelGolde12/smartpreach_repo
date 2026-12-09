'use client'

import { useEffect, useRef } from 'react'
import { StickyNote, X } from 'lucide-react'

interface PresenterNotesProps {
  notes: string
  current: number
  nextIndex: number | null
  width: number
  height: number
  getSlideElement: (index: number) => HTMLElement | null
  onClose: () => void
}

const PREVIEW_WIDTH = 236

export default function PresenterNotes({
  notes,
  current,
  nextIndex,
  width,
  height,
  getSlideElement,
  onClose,
}: PresenterNotesProps) {
  const previewRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const slot = previewRef.current
    if (!slot) return
    slot.replaceChildren()
    if (nextIndex === null) return

    const source = getSlideElement(nextIndex)
    if (!source) return

    const wrapper = document.createElement('div')
    wrapper.className = 'pptxjs'
    wrapper.style.width = `${width}px`
    wrapper.style.height = `${height}px`
    wrapper.appendChild(source.cloneNode(true))
    slot.appendChild(wrapper)
  }, [getSlideElement, height, nextIndex, width])

  const previewHeight = Math.round((PREVIEW_WIDTH * height) / width)
  const scale = PREVIEW_WIDTH / width

  return (
    <aside className="w-80 max-w-[85vw] shrink-0 border-l border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex flex-col h-full">
      <div className="h-11 px-3 flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 shrink-0">
        <span className="text-[11px] font-semibold tracking-widest uppercase text-slate-500 dark:text-zinc-400 flex items-center gap-1.5">
          <StickyNote className="w-3.5 h-3.5" />
          Speaker notes
        </span>
        <button
          type="button"
          onClick={onClose}
          className="w-7 h-7 inline-flex items-center justify-center rounded-md text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          aria-label="Hide speaker notes"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4 custom-scrollbar">
        <div>
          <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-400 dark:text-zinc-500 mb-1.5">
            Slide {current + 1}
          </p>
          {notes.trim() ? (
            <p className="text-sm leading-relaxed text-slate-700 dark:text-zinc-300 whitespace-pre-wrap">{notes}</p>
          ) : (
            <p className="text-xs leading-relaxed text-slate-400 dark:text-zinc-500">
              No speaker notes for this slide.
            </p>
          )}
        </div>

        <div>
          <p className="text-[10px] font-semibold tracking-widest uppercase text-slate-400 dark:text-zinc-500 mb-1.5">
            {nextIndex === null ? 'End of deck' : `Next · slide ${nextIndex + 1}`}
          </p>
          {nextIndex === null ? (
            <p className="text-xs text-slate-400 dark:text-zinc-500">This is the last slide.</p>
          ) : (
            <div
              className="rounded-md overflow-hidden border border-slate-200 dark:border-zinc-700 bg-white"
              style={{ width: PREVIEW_WIDTH, height: previewHeight, position: 'relative' }}
            >
              <div
                ref={previewRef}
                className="absolute top-0 left-0 origin-top-left pointer-events-none"
                style={{ width, height, transform: `scale(${scale})` }}
                aria-hidden="true"
              />
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}
