'use client'

import { useEffect, useRef } from 'react'
import { BASE_CSS } from '@meshesha/pptxjs'
import ScaledSlide from './ScaledSlide'

interface StoredSlidePreviewProps {
  html: string
  css: string
  width: number
  height: number
  className?: string
}

/**
 * Renders a slide captured at upload time inside a shadow root, so the deck's
 * slide CSS cannot leak into (or be affected by) SmartPreach's styles.
 */
export default function StoredSlidePreview({
  html,
  css,
  width,
  height,
  className,
}: StoredSlidePreviewProps) {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host || !html) return

    const root = host.shadowRoot ?? host.attachShadow({ mode: 'open' })
    // Content is generated and escaped by the PPTX renderer; the filename is
    // never interpolated here.
    root.innerHTML = `<style>${BASE_CSS}\n${css}</style><div class="pptxjs">${html}</div>`
  }, [html, css])

  return (
    <ScaledSlide width={width} height={height} className={className}>
      <div ref={hostRef} style={{ width, height }} />
    </ScaledSlide>
  )
}
