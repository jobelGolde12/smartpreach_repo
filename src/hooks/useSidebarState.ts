'use client'

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import {
  LEFT_SIDEBAR_BOUNDS,
  RIGHT_SIDEBAR_BOUNDS,
  SIDEBAR_LAYOUT,
  calculateSidebarResize,
  clampSidebarWidth,
  fitSidebarWidths,
  getCoordinatedRestoreWidths,
  getKeyboardStep,
  getMaxSidebarWidth,
  isDragMovement,
  parseStoredSidebarWidth,
  type SidebarBounds,
  type SidebarDirection,
} from '@/lib/sidebarLayout'

export interface SidebarPanelState {
  width: number
  collapsed: boolean
  previousWidth: number
}

export interface SidebarResizeHandleProps {
  role: 'separator'
  tabIndex: 0
  'aria-label': string
  'aria-orientation': 'vertical'
  'aria-controls': string
  'aria-valuemin': number
  'aria-valuemax': number
  'aria-valuenow': number
  'aria-valuetext': string
  onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void
  onDoubleClick: () => void
  onKeyDown: (event: ReactKeyboardEvent<HTMLDivElement>) => void
  className: string
  style: CSSProperties
}

type SidebarSide = 'left' | 'right'

type PanelRuntimeState = SidebarPanelState & {
  bounds: SidebarBounds
  direction: SidebarDirection
}

type DragState = {
  side: SidebarSide
  pointerId: number
  handle: HTMLDivElement
  startClientX: number
  currentClientX: number
  startWidth: number
  currentWidth: number
  oppositeWidth: number
  requestedWidth: number
  shouldCollapse: boolean
  initialCollapsed: boolean
  moved: boolean
  frameId: number | null
  /** Both panels as they were at pointer down, so a cancel can undo everything. */
  snapshot: Record<SidebarSide, Pick<SidebarPanelState, 'width' | 'collapsed'>>
}

type GestureState = {
  side: SidebarSide
  collapsedAtStart: boolean
  timestamp: number
}

const STORAGE_KEYS = {
  leftWidth: 'leftSidebarWidth',
  rightWidth: 'rightSidebarWidth',
  leftCollapsed: 'leftSidebarCollapsed',
  rightCollapsed: 'rightSidebarCollapsed',
} as const

const DEFAULT_PANEL_STATE: SidebarPanelState = {
  width: 320,
  collapsed: false,
  previousWidth: 320,
}

function readCollapsedPreference(key: string): boolean {
  try {
    return localStorage.getItem(key) === '1'
  } catch {
    return false
  }
}

function persistValue(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Storage may be unavailable in private browsing contexts.
  }
}

/**
 * Collapsing or expanding replaces the button that was pressed. Move focus to its
 * replacement so keyboard users are not dropped back to the top of the page.
 */
export function useSidebarToggleFocus(isCollapsed: boolean) {
  const collapseButtonRef = useRef<HTMLButtonElement>(null)
  const expandButtonRef = useRef<HTMLButtonElement>(null)
  const pendingRef = useRef(false)

  useEffect(() => {
    if (!pendingRef.current) return
    pendingRef.current = false
    const target = isCollapsed ? expandButtonRef.current : collapseButtonRef.current
    target?.focus()
  }, [isCollapsed])

  const rememberFocus = useCallback((element: Element) => {
    pendingRef.current = element === document.activeElement
  }, [])

  return { collapseButtonRef, expandButtonRef, rememberFocus }
}

export function useSidebarState() {
  const [layoutReady, setLayoutReady] = useState(false)
  const [leftSidebarOpen, setLeftSidebarOpen] = useState(false)
  const [rightSidebarOpen, setRightSidebarOpen] = useState(false)
  const [isDesktop, setIsDesktop] = useState(false)
  const [availableWidth, setAvailableWidth] = useState<number>(SIDEBAR_LAYOUT.desktopBreakpoint)
  const [leftPanel, setLeftPanel] = useState<SidebarPanelState>(DEFAULT_PANEL_STATE)
  const [rightPanel, setRightPanel] = useState<SidebarPanelState>(DEFAULT_PANEL_STATE)

  const workspaceRef = useRef<HTMLDivElement>(null)
  const availableWidthRef = useRef<number>(SIDEBAR_LAYOUT.desktopBreakpoint)
  const isDesktopRef = useRef(false)
  const dragRef = useRef<DragState | null>(null)
  const gestureRef = useRef<GestureState | null>(null)
  const restoreTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const finishDragRef = useRef<() => void>(() => {})
  const readyFrameRef = useRef<number | null>(null)
  const cancelDragRef = useRef<() => void>(() => {})
  const runtimeRef = useRef<Record<SidebarSide, PanelRuntimeState>>({
    left: {
      ...DEFAULT_PANEL_STATE,
      bounds: LEFT_SIDEBAR_BOUNDS,
      direction: 'left',
    },
    right: {
      ...DEFAULT_PANEL_STATE,
      bounds: RIGHT_SIDEBAR_BOUNDS,
      direction: 'right',
    },
  })

  const updatePanelState = useCallback(
    (side: SidebarSide, patch: Partial<SidebarPanelState>) => {
      const runtime = runtimeRef.current[side]
      runtimeRef.current[side] = { ...runtime, ...patch }

      if (side === 'left') setLeftPanel(runtimeRef.current.left)
      else setRightPanel(runtimeRef.current.right)
    },
    [],
  )

  const oppositeSide = useCallback(
    (side: SidebarSide): SidebarSide => (side === 'left' ? 'right' : 'left'),
    [],
  )

  const getOppositeWidth = useCallback((side: SidebarSide): number => {
    const opposite = runtimeRef.current[oppositeSide(side)]
    return opposite.collapsed ? SIDEBAR_LAYOUT.collapsedWidth : opposite.width
  }, [oppositeSide])

  const persistWidth = useCallback((side: SidebarSide, width: number) => {
    persistValue(
      side === 'left' ? STORAGE_KEYS.leftWidth : STORAGE_KEYS.rightWidth,
      String(Math.round(width)),
    )
  }, [])

  const persistCollapsed = useCallback((side: SidebarSide, collapsed: boolean) => {
    persistValue(
      side === 'left' ? STORAGE_KEYS.leftCollapsed : STORAGE_KEYS.rightCollapsed,
      collapsed ? '1' : '0',
    )
  }, [])

  const applyViewportWidth = useCallback(() => {
    const workspace = workspaceRef.current
    const nextAvailableWidth = workspace?.clientWidth || window.innerWidth
    const nextIsDesktop = window.matchMedia(SIDEBAR_LAYOUT.desktopMediaQuery).matches

    const wasDesktop = isDesktopRef.current

    availableWidthRef.current = nextAvailableWidth
    setAvailableWidth(nextAvailableWidth)
    setIsDesktop(nextIsDesktop)
    isDesktopRef.current = nextIsDesktop

    // Only reset the drawers when the breakpoint actually changes. Repeated
    // viewport measurements must not close a drawer the user just opened.
    if (nextIsDesktop !== wasDesktop) {
      if (nextIsDesktop) {
        setLeftSidebarOpen(true)
        setRightSidebarOpen(true)
      } else {
        setLeftSidebarOpen(false)
        setRightSidebarOpen(false)
      }
    }

    if (dragRef.current) return

    const left = runtimeRef.current.left
    const right = runtimeRef.current.right
    const fitted = fitSidebarWidths({
      leftWidth: left.previousWidth,
      rightWidth: right.previousWidth,
      availableWidth: nextAvailableWidth,
      leftCollapsed: left.collapsed,
      rightCollapsed: right.collapsed,
    })

    if (!left.collapsed) updatePanelState('left', { width: fitted.leftWidth })
    if (!right.collapsed) updatePanelState('right', { width: fitted.rightWidth })
  }, [updatePanelState])

  const collapsePanel = useCallback((side: SidebarSide) => {
    const panel = runtimeRef.current[side]
    if (panel.collapsed) return

    updatePanelState(side, {
      collapsed: true,
    })
    persistCollapsed(side, true)
  }, [persistCollapsed, updatePanelState])

  const restorePanel = useCallback((
    side: SidebarSide,
    requestedWidth?: number,
    persistPreference = true,
  ): number => {
    const panel = runtimeRef.current[side]
    const opposite = runtimeRef.current[oppositeSide(side)]
    const coordinated = getCoordinatedRestoreWidths({
      side,
      requestedWidth: requestedWidth ?? panel.previousWidth,
      availableWidth: availableWidthRef.current,
      leftWidth: runtimeRef.current.left.width,
      rightWidth: runtimeRef.current.right.width,
      leftCollapsed: runtimeRef.current.left.collapsed,
      rightCollapsed: runtimeRef.current.right.collapsed,
    })
    const restoredWidth = side === 'left'
      ? coordinated.leftWidth
      : coordinated.rightWidth

    updatePanelState(side, {
      width: restoredWidth,
      collapsed: false,
    })

    if (!opposite.collapsed) {
      updatePanelState(oppositeSide(side), {
        width: side === 'left' ? coordinated.rightWidth : coordinated.leftWidth,
      })
    }

    if (persistPreference) persistCollapsed(side, false)
    return restoredWidth
  }, [oppositeSide, persistCollapsed, updatePanelState])

  const togglePanel = useCallback((side: SidebarSide) => {
    const panel = runtimeRef.current[side]
    if (panel.collapsed) restorePanel(side)
    else collapsePanel(side)
  }, [collapsePanel, restorePanel])

  const setLiveWidth = useCallback((side: SidebarSide, width: number) => {
    const panel = runtimeRef.current[side]
    panel.width = width

    const variable = side === 'left'
      ? '--left-sidebar-width'
      : '--right-sidebar-width'
    workspaceRef.current?.style.setProperty(variable, `${Math.round(width)}px`)

    const handle = workspaceRef.current?.querySelector<HTMLElement>(
      `[data-sidebar-resize-handle="${side}"]`,
    )
    handle?.setAttribute('aria-valuenow', String(Math.round(width)))
    handle?.setAttribute('aria-valuetext', `${Math.round(width)} pixels`)
  }, [])

  const updateDragWidth = useCallback((clientX: number) => {
    const drag = dragRef.current
    if (!drag) return

    drag.currentClientX = clientX

    // A plain click must never resize or overwrite the saved width.
    if (!drag.moved && !isDragMovement(drag.startClientX, clientX)) return

    if (drag.initialCollapsed && !drag.moved) {
      const restoredWidth = restorePanel(drag.side, undefined, false)
      drag.startWidth = restoredWidth
      drag.startClientX = clientX
      drag.currentWidth = restoredWidth
      drag.oppositeWidth = getOppositeWidth(drag.side)
      drag.moved = true
      setLiveWidth(drag.side, restoredWidth)
      return
    }

    drag.moved = true
    const panel = runtimeRef.current[drag.side]
    const result = calculateSidebarResize({
      direction: panel.direction,
      startWidth: drag.startWidth,
      startClientX: drag.startClientX,
      currentClientX: clientX,
      availableWidth: availableWidthRef.current,
      oppositeWidth: drag.oppositeWidth,
      bounds: panel.bounds,
    })

    drag.requestedWidth = result.requestedWidth
    drag.shouldCollapse = result.shouldCollapse
    drag.currentWidth = result.width
    setLiveWidth(drag.side, result.width)
  }, [getOppositeWidth, restorePanel, setLiveWidth])

  const handlePointerMove = useCallback((event: PointerEvent) => {
    const drag = dragRef.current
    if (!drag || event.pointerId !== drag.pointerId) return

    event.preventDefault()
    drag.currentClientX = event.clientX
    if (drag.frameId !== null) return

    drag.frameId = requestAnimationFrame(() => {
      const activeDrag = dragRef.current
      if (!activeDrag) return
      activeDrag.frameId = null
      updateDragWidth(activeDrag.currentClientX)
    })
  }, [updateDragWidth])

  // Only the pointer that started the drag may end it.
  const stableFinishDrag = useCallback((event: PointerEvent) => {
    if (event.pointerId !== dragRef.current?.pointerId) return
    finishDragRef.current()
  }, [])
  const stablePointerCancel = useCallback((event: PointerEvent) => {
    if (event.pointerId !== dragRef.current?.pointerId) return
    cancelDragRef.current()
  }, [])
  const stableCancelDrag = useCallback(() => cancelDragRef.current(), [])
  const handleDragKeyDown = useCallback((event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      stableCancelDrag()
    }
  }, [stableCancelDrag])

  const clearDragState = useCallback(() => {
    const drag = dragRef.current
    if (!drag) return

    if (drag.frameId !== null) cancelAnimationFrame(drag.frameId)

    try {
      drag.handle.releasePointerCapture(drag.pointerId)
    } catch {
      // Pointer capture may already have been released by the browser.
    }

    window.removeEventListener('pointermove', handlePointerMove)
    window.removeEventListener('pointerup', stableFinishDrag)
    window.removeEventListener('pointercancel', stablePointerCancel)
    window.removeEventListener('keydown', handleDragKeyDown)
    window.removeEventListener('blur', stableCancelDrag)
    drag.handle.removeEventListener('lostpointercapture', stablePointerCancel)

    document.body.removeAttribute('data-resizing')
    document.body.style.userSelect = ''
    dragRef.current = null
  }, [handleDragKeyDown, handlePointerMove, stableCancelDrag, stableFinishDrag, stablePointerCancel])

  const finishDrag = useCallback(() => {
    const drag = dragRef.current
    if (!drag) return

    updateDragWidth(drag.currentClientX)
    const panel = runtimeRef.current[drag.side]

    if (!drag.moved) {
      // A click: restore a collapsed panel, leave an expanded one untouched.
      if (drag.initialCollapsed) {
        if (restoreTimerRef.current) clearTimeout(restoreTimerRef.current)
        restoreTimerRef.current = setTimeout(() => {
          restorePanel(drag.side)
          restoreTimerRef.current = null
        }, 250)
      }
    } else if (drag.shouldCollapse) {
      updatePanelState(drag.side, {
        width: drag.startWidth,
        collapsed: true,
      })
      persistCollapsed(drag.side, true)
    } else {
      const finalWidth = clampSidebarWidth(drag.currentWidth, panel.bounds)
      updatePanelState(drag.side, {
        width: finalWidth,
        previousWidth: finalWidth,
        collapsed: false,
      })
      persistWidth(drag.side, finalWidth)
      persistCollapsed(drag.side, false)
    }

    clearDragState()
  }, [
    clearDragState,
    persistCollapsed,
    persistWidth,
    restorePanel,
    updateDragWidth,
    updatePanelState,
  ])

  const cancelDrag = useCallback(() => {
    const drag = dragRef.current
    if (!drag) return

    if (drag.moved) {
      for (const side of ['left', 'right'] as const) {
        const saved = drag.snapshot[side]
        updatePanelState(side, saved)
        // The drag wrote the CSS variable directly, so put it back by hand too.
        if (!saved.collapsed) setLiveWidth(side, saved.width)
      }
    }

    clearDragState()
  }, [clearDragState, setLiveWidth, updatePanelState])

  useEffect(() => {
    finishDragRef.current = finishDrag
  }, [finishDrag])

  useEffect(() => {
    cancelDragRef.current = cancelDrag
  }, [cancelDrag])

  const handlePointerDown = useCallback((
    side: SidebarSide,
    event: ReactPointerEvent<HTMLDivElement>,
  ) => {
    if (!isDesktopRef.current || dragRef.current) return
    if (!event.isPrimary || event.button !== 0) return

    event.preventDefault()
    event.stopPropagation()

    const now = Date.now()
    if (!gestureRef.current || now - gestureRef.current.timestamp > 350) {
      gestureRef.current = {
        side,
        collapsedAtStart: runtimeRef.current[side].collapsed,
        timestamp: now,
      }
    }

    if (restoreTimerRef.current) {
      clearTimeout(restoreTimerRef.current)
      restoreTimerRef.current = null
    }

    const panel = runtimeRef.current[side]
    const handle = event.currentTarget

    dragRef.current = {
      side,
      pointerId: event.pointerId,
      handle,
      startClientX: event.clientX,
      currentClientX: event.clientX,
      startWidth: panel.collapsed ? panel.previousWidth : panel.width,
      currentWidth: panel.collapsed ? SIDEBAR_LAYOUT.collapsedWidth : panel.width,
      oppositeWidth: getOppositeWidth(side),
      requestedWidth: panel.collapsed ? panel.previousWidth : panel.width,
      shouldCollapse: false,
      initialCollapsed: panel.collapsed,
      moved: false,
      frameId: null,
      snapshot: {
        left: { width: runtimeRef.current.left.width, collapsed: runtimeRef.current.left.collapsed },
        right: { width: runtimeRef.current.right.width, collapsed: runtimeRef.current.right.collapsed },
      },
    }

    try {
      handle.setPointerCapture(event.pointerId)
    } catch {
      // Window listeners still provide a fallback when capture is unavailable.
    }

    document.body.setAttribute('data-resizing', 'true')
    document.body.style.userSelect = 'none'
    window.addEventListener('pointermove', handlePointerMove, { passive: false })
    window.addEventListener('pointerup', stableFinishDrag)
    window.addEventListener('pointercancel', stablePointerCancel)
    window.addEventListener('keydown', handleDragKeyDown)
    window.addEventListener('blur', stableCancelDrag)
    // Fires after pointerup on a normal release, by which time it is removed.
    handle.addEventListener('lostpointercapture', stablePointerCancel)
  }, [
    getOppositeWidth,
    handleDragKeyDown,
    handlePointerMove,
    stableCancelDrag,
    stableFinishDrag,
    stablePointerCancel,
  ])

  const handleDoubleClick = useCallback((side: SidebarSide) => {
    if (restoreTimerRef.current) {
      clearTimeout(restoreTimerRef.current)
      restoreTimerRef.current = null
    }

    const gesture = gestureRef.current
    const wasCollapsedAtStart = gesture?.side === side && gesture.collapsedAtStart

    if (wasCollapsedAtStart) restorePanel(side)
    else collapsePanel(side)
  }, [collapsePanel, restorePanel])

  const handleKeyDown = useCallback((
    side: SidebarSide,
    event: ReactKeyboardEvent<HTMLDivElement>,
  ) => {
    // Leave modified keys (for example Alt+Arrow history) to the global shortcuts.
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End', 'Enter', ' '].includes(event.key)) return

    // The handle owns these keys: stop them reaching verse navigation on window.
    event.preventDefault()
    event.stopPropagation()

    const panel = runtimeRef.current[side]
    const step = getKeyboardStep(event.shiftKey)
    const increasing = side === 'left'
      ? event.key === 'ArrowRight'
      : event.key === 'ArrowLeft'

    if (event.key === 'End') {
      if (panel.collapsed) restorePanel(side)
      const maxWidth = getMaxSidebarWidth({
        availableWidth: availableWidthRef.current,
        oppositeWidth: getOppositeWidth(side),
        bounds: panel.bounds,
      })
      updatePanelState(side, { width: maxWidth, previousWidth: maxWidth })
      persistWidth(side, maxWidth)
      return
    }

    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {

      if (panel.collapsed) {
        if (!increasing) return
        const restoredWidth = restorePanel(side)
        const maxWidth = getMaxSidebarWidth({
          availableWidth: availableWidthRef.current,
          oppositeWidth: getOppositeWidth(side),
          bounds: panel.bounds,
        })
        const nextWidth = Math.min(restoredWidth + step, maxWidth)
        updatePanelState(side, {
          width: nextWidth,
          previousWidth: nextWidth,
        })
        persistWidth(side, nextWidth)
        return
      }

      const maxWidth = getMaxSidebarWidth({
        availableWidth: availableWidthRef.current,
        oppositeWidth: getOppositeWidth(side),
        bounds: panel.bounds,
      })
      const nextWidth = Math.min(
        Math.max(panel.width + (increasing ? step : -step), panel.bounds.minWidth),
        maxWidth,
      )
      updatePanelState(side, {
        width: nextWidth,
        previousWidth: nextWidth,
      })
      persistWidth(side, nextWidth)
      return
    }

    if (event.key === 'Home') {
      collapsePanel(side)
      return
    }

    togglePanel(side)
  }, [
    collapsePanel,
    getOppositeWidth,
    persistWidth,
    restorePanel,
    togglePanel,
    updatePanelState,
  ])

  useEffect(() => {
    try {
      const storedLeftWidth = parseStoredSidebarWidth(
        localStorage.getItem(STORAGE_KEYS.leftWidth),
        LEFT_SIDEBAR_BOUNDS,
      )
      const storedRightWidth = parseStoredSidebarWidth(
        localStorage.getItem(STORAGE_KEYS.rightWidth),
        RIGHT_SIDEBAR_BOUNDS,
      )
      const leftCollapsed = readCollapsedPreference(STORAGE_KEYS.leftCollapsed)
      const rightCollapsed = readCollapsedPreference(STORAGE_KEYS.rightCollapsed)

      const leftWidth = storedLeftWidth ?? DEFAULT_PANEL_STATE.width
      const rightWidth = storedRightWidth ?? DEFAULT_PANEL_STATE.width
      runtimeRef.current.left = {
        ...runtimeRef.current.left,
        width: leftWidth,
        previousWidth: leftWidth,
        collapsed: leftCollapsed,
      }
      runtimeRef.current.right = {
        ...runtimeRef.current.right,
        width: rightWidth,
        previousWidth: rightWidth,
        collapsed: rightCollapsed,
      }
      setLeftPanel(runtimeRef.current.left)
      setRightPanel(runtimeRef.current.right)
    } catch {
      // Keep safe defaults when storage is unavailable.
    }

    const frameId = requestAnimationFrame(() => {
      applyViewportWidth()
      // Enable width transitions only after the saved layout has been painted.
      readyFrameRef.current = requestAnimationFrame(() => {
        readyFrameRef.current = requestAnimationFrame(() => setLayoutReady(true))
      })
    })
    return () => {
      cancelAnimationFrame(frameId)
      if (readyFrameRef.current !== null) cancelAnimationFrame(readyFrameRef.current)
    }
  }, [applyViewportWidth])

  useEffect(() => {
    const workspace = workspaceRef.current
    if (!workspace) return

    const observer = new ResizeObserver(applyViewportWidth)
    observer.observe(workspace)

    return () => observer.disconnect()
  }, [applyViewportWidth])

  useEffect(() => {
    return () => {
      if (restoreTimerRef.current) clearTimeout(restoreTimerRef.current)
      const drag = dragRef.current
      if (drag?.frameId !== null && drag?.frameId !== undefined) {
        cancelAnimationFrame(drag.frameId)
      }
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', stableFinishDrag)
      window.removeEventListener('pointercancel', stablePointerCancel)
      window.removeEventListener('keydown', handleDragKeyDown)
      window.removeEventListener('blur', stableCancelDrag)
      drag?.handle.removeEventListener('lostpointercapture', stablePointerCancel)
      document.body.removeAttribute('data-resizing')
      document.body.style.userSelect = ''
    }
  }, [
    handleDragKeyDown,
    handlePointerMove,
    stableCancelDrag,
    stableFinishDrag,
    stablePointerCancel,
  ])

  const workspaceStyle = useMemo(() => ({
    '--left-sidebar-width': `${
      leftPanel.collapsed ? SIDEBAR_LAYOUT.collapsedWidth : leftPanel.width
    }px`,
    '--right-sidebar-width': `${
      rightPanel.collapsed ? SIDEBAR_LAYOUT.collapsedWidth : rightPanel.width
    }px`,
  }) as CSSProperties, [leftPanel, rightPanel])

  const leftMaxWidth = getMaxSidebarWidth({
    availableWidth,
    oppositeWidth: rightPanel.collapsed ? SIDEBAR_LAYOUT.collapsedWidth : rightPanel.width,
    bounds: LEFT_SIDEBAR_BOUNDS,
  })
  const rightMaxWidth = getMaxSidebarWidth({
    availableWidth,
    oppositeWidth: leftPanel.collapsed ? SIDEBAR_LAYOUT.collapsedWidth : leftPanel.width,
    bounds: RIGHT_SIDEBAR_BOUNDS,
  })

  const leftHandleProps: SidebarResizeHandleProps = {
    role: 'separator',
    tabIndex: 0,
    'aria-label': 'Resize navigation sidebar',
    'aria-orientation': 'vertical',
    'aria-controls': 'navigation-sidebar',
    'aria-valuemin': leftPanel.collapsed
      ? SIDEBAR_LAYOUT.collapsedWidth
      : LEFT_SIDEBAR_BOUNDS.minWidth,
    'aria-valuemax': leftMaxWidth,
    'aria-valuenow': leftPanel.collapsed
      ? SIDEBAR_LAYOUT.collapsedWidth
      : leftPanel.width,
    'aria-valuetext': leftPanel.collapsed ? 'Collapsed' : `${leftPanel.width} pixels`,
    onPointerDown: (event) => handlePointerDown('left', event),
    onDoubleClick: () => handleDoubleClick('left'),
    onKeyDown: (event) => handleKeyDown('left', event),
    className: 'sidebar-resize-handle sidebar-resize-handle-left hidden lg:block',
    style: { cursor: 'col-resize', touchAction: 'none' },
  }

  const rightHandleProps: SidebarResizeHandleProps = {
    role: 'separator',
    tabIndex: 0,
    'aria-label': 'Resize library sidebar',
    'aria-orientation': 'vertical',
    'aria-controls': 'library-sidebar',
    'aria-valuemin': rightPanel.collapsed
      ? SIDEBAR_LAYOUT.collapsedWidth
      : RIGHT_SIDEBAR_BOUNDS.minWidth,
    'aria-valuemax': rightMaxWidth,
    'aria-valuenow': rightPanel.collapsed
      ? SIDEBAR_LAYOUT.collapsedWidth
      : rightPanel.width,
    'aria-valuetext': rightPanel.collapsed ? 'Collapsed' : `${rightPanel.width} pixels`,
    onPointerDown: (event) => handlePointerDown('right', event),
    onDoubleClick: () => handleDoubleClick('right'),
    onKeyDown: (event) => handleKeyDown('right', event),
    className: 'sidebar-resize-handle sidebar-resize-handle-right hidden lg:block',
    style: { cursor: 'col-resize', touchAction: 'none' },
  }

  return {
    layoutReady,
    leftSidebarOpen,
    setLeftSidebarOpen,
    rightSidebarOpen,
    setRightSidebarOpen,
    isDesktop,
    availableWidth,
    leftPanel,
    rightPanel,
    toggleLeftSidebar: () => togglePanel('left'),
    toggleRightSidebar: () => togglePanel('right'),
    workspaceRef,
    workspaceStyle,
    leftHandleProps,
    rightHandleProps,
  }
}
