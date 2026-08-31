'use client'

import { useState, useRef, useCallback, useEffect } from 'react'

interface ResizableSidebarOptions {
  /** Initial width in pixels */
  defaultWidth: number
  /** Minimum allowed width in pixels */
  minWidth: number
  /** Maximum allowed width in pixels */
  maxWidth: number
  /** 'left' = dragging right edge increases width; 'right' = dragging left edge increases width */
  direction: 'left' | 'right'
  /** localStorage key for persistence */
  storageKey: string
  /** Whether resizing is enabled (false on mobile/tablet) */
  enabled: boolean
  /** Minimum main content width to maintain */
  mainContentMinWidth?: number
  /** Opposite sidebar width (to calculate max available space) */
  oppositeSidebarWidth?: number
}

interface ResizableSidebarReturn {
  width: number
  setWidth: (w: number) => void
  isDragging: boolean
  handleProps: {
    onMouseDown: (e: React.MouseEvent) => void
    onTouchStart: (e: React.TouchEvent) => void
    onDoubleClick: () => void
    style: React.CSSProperties
    className: string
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

  // Refs for stable references across renders
  const widthRef = useRef(width)
  const dragState = useRef({ startX: 0, startWidth: 0 })
  const enabledRef = useRef(enabled)
  const optionsRef = useRef({ direction, minWidth, maxWidth, mainContentMinWidth, oppositeSidebarWidth })
  const setWidthRef = useRef<(w: number) => void>(() => {})

  // Keep refs in sync with latest values
  widthRef.current = width
  enabledRef.current = enabled
  optionsRef.current = { direction, minWidth, maxWidth, mainContentMinWidth, oppositeSidebarWidth }

  // Stable setWidth that always reads latest width from ref
  const setWidth = useCallback((w: number) => {
    setWidthState(w)
    widthRef.current = w
    try {
      localStorage.setItem(storageKey, String(w))
    } catch {
      // Ignore storage errors
    }
  }, [storageKey])
  setWidthRef.current = setWidth

  // Load from localStorage on mount (only if enabled)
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
    } catch {
      // Ignore corrupted storage
    }
  }, [enabled, storageKey, minWidth, maxWidth])

  // Global listener functions — stored in refs so handleStop can always remove them
  const onMouseMoveRef = useRef<(e: MouseEvent) => void>(() => {})
  const onMouseUpRef = useRef<() => void>(() => {})
  const onTouchMoveRef = useRef<(e: TouchEvent) => void>(() => {})
  const onTouchEndRef = useRef<() => void>(() => {})

  // Initialize global listeners once (they read from refs, so they never go stale)
  useEffect(() => {
    onMouseMoveRef.current = (e: MouseEvent) => {
      e.preventDefault()
      const opts = optionsRef.current
      const delta = e.clientX - dragState.current.startX
      const baseWidth = dragState.current.startWidth
      const effectiveDelta = opts.direction === 'left' ? delta : -delta
      const viewportWidth = window.innerWidth
      const calculatedMax = Math.min(
        opts.maxWidth,
        viewportWidth - opts.oppositeSidebarWidth - opts.mainContentMinWidth
      )
      const newWidth = Math.min(
        Math.max(opts.minWidth, baseWidth + effectiveDelta),
        Math.max(opts.minWidth, calculatedMax)
      )
      setWidthRef.current(newWidth)
    }

    onMouseUpRef.current = () => {
      setIsDragging(false)
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
      document.body.removeAttribute('data-resizing')
      document.removeEventListener('mousemove', onMouseMoveRef.current)
      document.removeEventListener('mouseup', onMouseUpRef.current)
      document.removeEventListener('touchmove', onTouchMoveRef.current)
      document.removeEventListener('touchend', onTouchEndRef.current)
      document.removeEventListener('touchcancel', onTouchEndRef.current)
    }

    onTouchMoveRef.current = (e: TouchEvent) => {
      e.preventDefault()
      if (e.touches.length > 0) {
        const opts = optionsRef.current
        const delta = e.touches[0].clientX - dragState.current.startX
        const baseWidth = dragState.current.startWidth
        const effectiveDelta = opts.direction === 'left' ? delta : -delta
        const viewportWidth = window.innerWidth
        const calculatedMax = Math.min(
          opts.maxWidth,
          viewportWidth - opts.oppositeSidebarWidth - opts.mainContentMinWidth
        )
        const newWidth = Math.min(
          Math.max(opts.minWidth, baseWidth + effectiveDelta),
          Math.max(opts.minWidth, calculatedMax)
        )
        setWidthRef.current(newWidth)
      }
    }

    onTouchEndRef.current = () => {
      onMouseUpRef.current()
    }
  }, []) // Only run once on mount

  // Mouse down handler
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (!enabledRef.current) return
    e.preventDefault()
    e.stopPropagation()

    setIsDragging(true)
    document.body.style.cursor = 'col-resize'
    document.body.style.userSelect = 'none'
    document.body.setAttribute('data-resizing', 'true')

    dragState.current = {
      startX: e.clientX,
      startWidth: widthRef.current,
    }

    document.addEventListener('mousemove', onMouseMoveRef.current)
    document.addEventListener('mouseup', onMouseUpRef.current)
  }, [])

  // Touch start handler
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (!enabledRef.current) return
    e.stopPropagation()

    const touch = e.touches[0]
    if (!touch) return

    setIsDragging(true)
    document.body.style.cursor = 'col-resize'
    document.body.style.userSelect = 'none'
    document.body.setAttribute('data-resizing', 'true')

    dragState.current = {
      startX: touch.clientX,
      startWidth: widthRef.current,
    }

    document.addEventListener('touchmove', onTouchMoveRef.current, { passive: false })
    document.addEventListener('touchend', onTouchEndRef.current)
    document.addEventListener('touchcancel', onTouchEndRef.current)
  }, [])

  // Double-click to reset to default width
  const handleDoubleClick = useCallback(() => {
    if (!enabledRef.current) return
    setWidthRef.current(defaultWidth)
  }, [defaultWidth])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      document.removeEventListener('mousemove', onMouseMoveRef.current)
      document.removeEventListener('mouseup', onMouseUpRef.current)
      document.removeEventListener('touchmove', onTouchMoveRef.current)
      document.removeEventListener('touchend', onTouchEndRef.current)
      document.removeEventListener('touchcancel', onTouchEndRef.current)
      document.body.removeAttribute('data-resizing')
    }
  }, [])

  // Reset width when disabled (mobile/tablet)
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
      onMouseDown: handleMouseDown,
      onTouchStart: handleTouchStart,
      onDoubleClick: handleDoubleClick,
      style: {
        cursor: enabled ? 'col-resize' : undefined,
        touchAction: 'none',
      } as React.CSSProperties,
      className: 'resize-handle',
    },
  }
}
