'use client'

import { forwardRef, useImperativeHandle, useRef } from 'react'
import { PptxViewer } from '@meshesha/pptxjs/react'
import type { PptxError, PptxViewer as Viewer, RenderedPresentation } from '@meshesha/pptxjs'

export interface SlideCanvasHandle {
  goTo: (index: number) => void
  next: () => void
  prev: () => void
  first: () => void
  last: () => void
  getSlideElement: (index: number) => HTMLElement | null
}

interface SlideCanvasProps {
  file: Blob
  onLoad: (presentation: RenderedPresentation) => void
  onSlideChange: (index: number) => void
  onError: (message: string) => void
}

/**
 * Thin client-only wrapper around the PPTX renderer. Slide chrome (toolbar,
 * keyboard) is disabled because SmartPreach supplies its own preaching controls.
 */
const SlideCanvas = forwardRef<SlideCanvasHandle, SlideCanvasProps>(function SlideCanvas(
  { file, onLoad, onSlideChange, onError },
  ref,
) {
  const viewerRef = useRef<Viewer | null>(null)

  useImperativeHandle(
    ref,
    () => ({
      goTo: (index) => viewerRef.current?.goTo(index),
      next: () => viewerRef.current?.next(),
      prev: () => viewerRef.current?.prev(),
      first: () => viewerRef.current?.first(),
      last: () => viewerRef.current?.last(),
      getSlideElement: (index) => viewerRef.current?.getSlideElement(index) ?? null,
    }),
    [],
  )

  return (
    <PptxViewer
      ref={viewerRef}
      src={file}
      options={{
        mode: 'slideshow',
        scale: 'contain',
        keyboard: false,
        showProgress: false,
        slideshow: {
          nav: false,
          showSlideNumber: false,
          transition: 'fade',
          transitionDuration: 0.25,
          background: '#000000',
        },
      }}
      className="h-full w-full"
      onLoad={onLoad}
      onSlideChange={onSlideChange}
      onError={(error: PptxError) => onError(error.message)}
    />
  )
})

export default SlideCanvas
