'use client'

import { useState, useRef, useCallback, useEffect } from 'react'

interface ResizableSidebarOptions {
  defaultWidth: number
  minWidth: number
  maxWidth: number
  /** 'left' = dragging right edge increases width; 'right' = dragging left edge increases width */
  direction: 'left' | 'right'
  storageKey: string
  enabled: boolean
  mainContentMinWidth?: number
  oppositeSidebarWidth?: number
}

interface ResizableSidebarReturn {
  width: number
  setWidth: (w: number) => void
  isDragging: boolean
  handleProps: {
    onPointerDown: (e: React.PointerEvent) => void
    onDoubleClick: () => void
    style: React.CSSProperties
    className: string
    // legacy compat
    onMouseDown?: (e: React.MouseEvent) => void
    onTouchStart?: (e: React.TouchEvent) => void
  }
}

export function useResizableSidebar({
  defaultWidth,
  minWidth,
  maxWidth,
  direction,
  storageKey,
  enabled,
  mainContentMinWidth = 400,
  oppositeSidebarWidth = 0,
}: ResizableSidebarOptions): ResizableSidebarReturn {
  const [width, setWidthState] = useState(defaultWidth)
  const [isDragging, setIsDragging] = useState(false)

  const widthRef = useRef(width)
  const dragState = useRef({ startX: 0, startWidth: 0 })
  const enabledRef = useRef(enabled)
  const optionsRef = useRef({ direction, minWidth, maxWidth, mainContentMinWidth, oppositeSidebarWidth })
  const setWidthRef = useRef<(w: number) => void>(() => {})
  const pointerIdRef = useRef<number | null>(null)
  const handleElRef = useRef<HTMLElement | null>(null)

  widthRef.current = width
  enabledRef.current = enabled
  optionsRef.current = { direction, minWidth, maxWidth, mainContentMinWidth, oppositeSidebarWidth }

  const setWidth = useCallback((w: number) => {
    setWidthState(w)
    widthRef.current = w
    try { localStorage.setItem(storageKey, String(w)) } catch {}
  }, [storageKey])
  setWidthRef.current = setWidth

  useEffect(() => {
    if (!enabled) return
    try {
      const stored = localStorage.getItem(storageKey)
      if (stored) {
        const parsed = parseFloat(stored)
        if (!isNaN(parsed) && parsed >= minWidth && parsed <= maxWidth) {
          setWidthState(parsed)
          widthRef.current = parsed
        }
      }
    } catch {}
  }, [enabled, storageKey, minWidth, maxWidth])

  const clampAndSet = useCallback((clientX: number) => {
    const opts = optionsRef.current
    const delta = clientX - dragState.current.startX
    const baseWidth = dragState.current.startWidth
    const effectiveDelta = opts.direction === 'left' ? delta : -delta
    const viewportWidth = window.innerWidth
    const calculatedMax = Math.min(opts.maxWidth, viewportWidth - opts.oppositeSidebarWidth - opts.mainContentMinWidth)
    const newWidth = Math.min(Math.max(opts.minWidth, baseWidth + effectiveDelta), Math.max(opts.minWidth, calculatedMax))
    setWidthRef.current(newWidth)
  }, [])

  const onPointerMove = useCallback((e: PointerEvent) => {
    e.preventDefault()
    clampAndSet(e.clientX)
  }, [clampAndSet])

  const onPointerUp = useCallback(() => {
    setIsDragging(false)
    document.body.style.cursor = ''
    document.body.style.userSelect = ''
    document.body.removeAttribute('data-resizing')
    if (handleElRef.current && pointerIdRef.current !== null) {
      try { handleElRef.current.releasePointerCapture(pointerIdRef.current) } catch {}
    }
    pointerIdRef.current = null
    handleElRef.current = null
    window.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('pointerup', onPointerUp)
    window.removeEventListener('pointercancel', onPointerUp)
  }, [onPointerMove])

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const stopDragging = onPointerUp

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if (!enabledRef.current) return
    if (e.button !== 0) return // only primary
    e.preventDefault()
    e.stopPropagation()
    const target = e.currentTarget as HTMLElement
    handleElRef.current = target
    pointerIdRef.current = e.pointerId
    try { target.setPointerCapture(e.pointerId) } catch {}
    setIsDragging(true)
    document.body.style.cursor = 'col-resize'
    document.body.style.userSelect = 'none'
    document.body.setAttribute('data-resizing', 'true')
    dragState.current = { startX: e.clientX, startWidth: widthRef.current }
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)
  }, [onPointerMove, onPointerUp])

  const handleDoubleClick = useCallback(() => {
    if (!enabledRef.current) return
    setWidthRef.current(defaultWidth)
  }, [defaultWidth])

  useEffect(() => {
    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
      document.body.removeAttribute('data-resizing')
    }
  }, [onPointerMove, onPointerUp])

  useEffect(() => {
    if (!enabled) {
      setWidthState(defaultWidth)
      widthRef.current = defaultWidth
    }
  }, [enabled, defaultWidth])

  return {
    width,
    setWidth,
    isDragging,
    handleProps: {
      onPointerDown: handlePointerDown,
      onDoubleClick: handleDoubleClick,
      // legacy aliases for any remaining callers
      onMouseDown: handlePointerDown as unknown as (e: React.MouseEvent) => void,
      onTouchStart: undefined,
      style: {
        cursor: enabled ? 'col-resize' : undefined,
        touchAction: 'none',
      } as React.CSSProperties,
      className: 'resize-handle',
    },
  }
}
