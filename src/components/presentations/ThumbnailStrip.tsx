'use client'

import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

interface ThumbnailStripProps {
  count: number
  width: number
  height: number
  current: number
  getSlideElement: (index: number) => HTMLElement | null
  onSelect: (index: number) => void
  onClose: () => void
}

const THUMB_WIDTH = 132

/**
 * Visual slide navigation. Thumbnails are live clones of the rendered slides,
 * created only while the strip is open.
 */
export default function ThumbnailStrip({
  count,
  width,
  height,
  current,
  getSlideElement,
  onSelect,
  onClose,
}: ThumbnailStripProps) {
  const slots = useRef<Array<HTMLDivElement | null>>([])
  const thumbHeight = Math.round((THUMB_WIDTH * height) / width)
  const scale = THUMB_WIDTH / width

  useEffect(() => {
    slots.current.forEach((slot, index) => {
      if (!slot) return
      const source = getSlideElement(index)
      slot.replaceChildren()
      if (!source) return

      const wrapper = document.createElement('div')
      wrapper.className = 'pptxjs'
      wrapper.style.width = `${width}px`
      wrapper.style.height = `${height}px`
      wrapper.appendChild(source.cloneNode(true))
      slot.appendChild(wrapper)
    })
  }, [count, getSlideElement, height, width])

  return (
    <div className="border-t border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
      <div className="flex items-center justify-between px-3 pt-2">
        <span className="text-[10px] font-semibold tracking-widest uppercase text-slate-500 dark:text-zinc-400">
          Slides
        </span>
        <button
          type="button"
          onClick={onClose}
          className="w-7 h-7 inline-flex items-center justify-center rounded-md text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          aria-label="Hide thumbnails"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="flex gap-2 overflow-x-auto px-3 pb-2.5 pt-1.5">
        {Array.from({ length: count }, (_, index) => {
          const isCurrent = index === current
          return (
            <button
              key={index}
              type="button"
              onClick={() => onSelect(index)}
              aria-label={`Slide ${index + 1} of ${count}`}
              aria-current={isCurrent ? 'true' : undefined}
              className={`relative shrink-0 rounded-md overflow-hidden border-2 transition-colors cursor-pointer ${
                isCurrent
                  ? 'border-blue-500'
                  : 'border-slate-200 dark:border-zinc-700 hover:border-slate-400 dark:hover:border-zinc-500'
              }`}
              style={{ width: THUMB_WIDTH, height: thumbHeight }}
            >
              <div
                ref={(element) => {
                  slots.current[index] = element
                }}
                className="absolute top-0 left-0 origin-top-left pointer-events-none bg-white"
                style={{ width, height, transform: `scale(${scale})` }}
                aria-hidden="true"
              />
              <span
                className={`absolute bottom-1 left-1 min-w-5 h-5 px-1 rounded text-[10px] font-semibold flex items-center justify-center ${
                  isCurrent ? 'bg-blue-600 text-white' : 'bg-slate-900/70 text-white'
                }`}
              >
                {index + 1}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
