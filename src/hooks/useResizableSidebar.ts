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
  const dragState = useRef({
    startX: 0,
    startWidth: 0,
  })
  const widthRef = useRef(width)

  // Keep ref in sync
  widthRef.current = width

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

  const setWidth = useCallback((w: number) => {
    setWidthState(w)
    widthRef.current = w
    try {
      localStorage.setItem(storageKey, String(w))
    } catch {
      // Ignore storage errors
    }
  }, [storageKey])

  // Shared move handler — works for both mouse and touch
  const handleMove = useCallback((clientX: number) => {
    const delta = clientX - dragState.current.startX
    const baseWidth = dragState.current.startWidth

    // For left sidebar: dragging right (positive delta) increases width
    // For right sidebar: dragging left (negative delta) increases width
    const effectiveDelta = direction === 'left' ? delta : -delta

    // Calculate max width considering viewport and opposite sidebar
    const viewportWidth = window.innerWidth
    const calculatedMax = Math.min(
      maxWidth,
      viewportWidth - oppositeSidebarWidth - mainContentMinWidth
    )

    const newWidth = Math.min(
      Math.max(minWidth, baseWidth + effectiveDelta),
      Math.max(minWidth, calculatedMax)
    )

    setWidth(newWidth)
  }, [direction, minWidth, maxWidth, mainContentMinWidth, oppositeSidebarWidth, setWidth])

  const handleMoveRef = useRef(handleMove)
  handleMoveRef.current = handleMove

  // Shared stop handler
  const handleStop = useCallback(() => {
    setIsDragging(false)
    document.body.style.cursor = ''
    document.body.style.userSelect = ''
    document.body.removeAttribute('data-resizing')
    document.removeEventListener('mousemove', onMouseMoveGlobal)
    document.removeEventListener('mouseup', onMouseUpGlobal)
    document.removeEventListener('touchmove', onTouchMoveGlobal)
    document.removeEventListener('touchend', onTouchEndGlobal)
    document.removeEventListener('touchcancel', onTouchEndGlobal)
  }, [])

  const handleStopRef = useRef(handleStop)
  handleStopRef.current = handleStop

  // Named global handlers so we can remove them properly
  function onMouseMoveGlobal(e: MouseEvent) {
    e.preventDefault()
    handleMoveRef.current(e.clientX)
  }

  function onMouseUpGlobal() {
    handleStopRef.current()
  }

  function onTouchMoveGlobal(e: TouchEvent) {
    e.preventDefault()
    if (e.touches.length > 0) {
      handleMoveRef.current(e.touches[0].clientX)
    }
  }

  function onTouchEndGlobal() {
    handleStopRef.current()
  }

  // Mouse down handler
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (!enabled) return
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

    document.addEventListener('mousemove', onMouseMoveGlobal)
    document.addEventListener('mouseup', onMouseUpGlobal)
  }, [enabled])

  // Touch start handler
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (!enabled) return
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

    document.addEventListener('touchmove', onTouchMoveGlobal, { passive: false })
    document.addEventListener('touchend', onTouchEndGlobal)
    document.addEventListener('touchcancel', onTouchEndGlobal)
  }, [enabled])

  // Double-click to reset to default width
  const handleDoubleClick = useCallback(() => {
    if (!enabled) return
    setWidth(defaultWidth)
  }, [enabled, defaultWidth, setWidth])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      document.removeEventListener('mousemove', onMouseMoveGlobal)
      document.removeEventListener('mouseup', onMouseUpGlobal)
      document.removeEventListener('touchmove', onTouchMoveGlobal)
      document.removeEventListener('touchend', onTouchEndGlobal)
      document.removeEventListener('touchcancel', onTouchEndGlobal)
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
