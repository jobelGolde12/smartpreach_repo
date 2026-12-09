export const SIDEBAR_LAYOUT = {
  desktopBreakpoint: 1024,
  // Same unit as Tailwind's `lg`, so JS and CSS switch layouts together.
  desktopMediaQuery: '(min-width: 64rem)',
  dragThreshold: 3,
  centerMinWidth: 360,
  collapsedWidth: 56,
  keyboardStep: 16,
  keyboardLargeStep: 32,
} as const

export interface SidebarBounds {
  minWidth: number
  maxWidth: number
  collapseTriggerWidth: number
}

export const LEFT_SIDEBAR_BOUNDS: SidebarBounds = {
  minWidth: 220,
  maxWidth: 480,
  collapseTriggerWidth: 196,
}

export const RIGHT_SIDEBAR_BOUNDS: SidebarBounds = {
  minWidth: 260,
  maxWidth: 480,
  collapseTriggerWidth: 236,
}

export type SidebarDirection = 'left' | 'right'

export function clampSidebarWidth(width: number, bounds: SidebarBounds): number {
  return Math.min(Math.max(width, bounds.minWidth), bounds.maxWidth)
}

export function getMaxSidebarWidth({
  availableWidth,
  oppositeWidth,
  bounds,
  centerMinWidth = SIDEBAR_LAYOUT.centerMinWidth,
}: {
  availableWidth: number
  oppositeWidth: number
  bounds: SidebarBounds
  centerMinWidth?: number
}): number {
  const viewportLimit = availableWidth - oppositeWidth - centerMinWidth
  return Math.max(bounds.minWidth, Math.min(bounds.maxWidth, viewportLimit))
}

export function calculateSidebarResize({
  direction,
  startWidth,
  startClientX,
  currentClientX,
  availableWidth,
  oppositeWidth,
  bounds,
  centerMinWidth = SIDEBAR_LAYOUT.centerMinWidth,
}: {
  direction: SidebarDirection
  startWidth: number
  startClientX: number
  currentClientX: number
  availableWidth: number
  oppositeWidth: number
  bounds: SidebarBounds
  centerMinWidth?: number
}): {
  requestedWidth: number
  width: number
  shouldCollapse: boolean
} {
  const delta = currentClientX - startClientX
  const directionalDelta = direction === 'left' ? delta : -delta
  const requestedWidth = startWidth + directionalDelta
  const maxWidth = getMaxSidebarWidth({
    availableWidth,
    oppositeWidth,
    bounds,
    centerMinWidth,
  })

  return {
    requestedWidth,
    width: Math.min(Math.max(requestedWidth, bounds.minWidth), maxWidth),
    shouldCollapse: requestedWidth < bounds.collapseTriggerWidth,
  }
}

export function fitSidebarWidths({
  leftWidth,
  rightWidth,
  availableWidth,
  leftCollapsed,
  rightCollapsed,
  centerMinWidth = SIDEBAR_LAYOUT.centerMinWidth,
  collapsedWidth = SIDEBAR_LAYOUT.collapsedWidth,
}: {
  leftWidth: number
  rightWidth: number
  availableWidth: number
  leftCollapsed: boolean
  rightCollapsed: boolean
  centerMinWidth?: number
  collapsedWidth?: number
}): { leftWidth: number; rightWidth: number } {
  if (leftCollapsed && rightCollapsed) {
    return { leftWidth: collapsedWidth, rightWidth: collapsedWidth }
  }

  const collapsedSpace = (leftCollapsed ? collapsedWidth : 0) + (rightCollapsed ? collapsedWidth : 0)
  const expandedAvailableWidth = Math.max(
    0,
    availableWidth - centerMinWidth - collapsedSpace,
  )

  if (leftCollapsed) {
    return {
      leftWidth: collapsedWidth,
      rightWidth: Math.min(
        clampSidebarWidth(rightWidth, RIGHT_SIDEBAR_BOUNDS),
        expandedAvailableWidth,
      ),
    }
  }

  if (rightCollapsed) {
    return {
      leftWidth: Math.min(
        clampSidebarWidth(leftWidth, LEFT_SIDEBAR_BOUNDS),
        expandedAvailableWidth,
      ),
      rightWidth: collapsedWidth,
    }
  }

  const desiredLeft = clampSidebarWidth(leftWidth, LEFT_SIDEBAR_BOUNDS)
  const desiredRight = clampSidebarWidth(rightWidth, RIGHT_SIDEBAR_BOUNDS)
  const desiredTotal = desiredLeft + desiredRight

  if (desiredTotal <= expandedAvailableWidth) {
    return { leftWidth: desiredLeft, rightWidth: desiredRight }
  }

  const minimumTotal = LEFT_SIDEBAR_BOUNDS.minWidth + RIGHT_SIDEBAR_BOUNDS.minWidth
  const remainingExtraWidth = Math.max(0, expandedAvailableWidth - minimumTotal)
  const leftExtraWidth = desiredLeft - LEFT_SIDEBAR_BOUNDS.minWidth
  const rightExtraWidth = desiredRight - RIGHT_SIDEBAR_BOUNDS.minWidth
  const totalExtraWidth = leftExtraWidth + rightExtraWidth

  if (totalExtraWidth === 0) {
    return {
      leftWidth: LEFT_SIDEBAR_BOUNDS.minWidth,
      rightWidth: RIGHT_SIDEBAR_BOUNDS.minWidth,
    }
  }

  const scale = remainingExtraWidth / totalExtraWidth
  const fittedLeft = Math.floor(
    LEFT_SIDEBAR_BOUNDS.minWidth + leftExtraWidth * scale,
  )
  const fittedRight = Math.floor(
    RIGHT_SIDEBAR_BOUNDS.minWidth + rightExtraWidth * scale,
  )

  return { leftWidth: fittedLeft, rightWidth: fittedRight }
}

export function getRestoredSidebarWidth({
  previousWidth,
  availableWidth,
  oppositeWidth,
  bounds,
  centerMinWidth = SIDEBAR_LAYOUT.centerMinWidth,
}: {
  previousWidth: number
  availableWidth: number
  oppositeWidth: number
  bounds: SidebarBounds
  centerMinWidth?: number
}): number {
  return clampSidebarWidth(
    previousWidth,
    {
      ...bounds,
      maxWidth: getMaxSidebarWidth({
        availableWidth,
        oppositeWidth,
        bounds,
        centerMinWidth,
      }),
    },
  )
}

export function getCoordinatedRestoreWidths({
  side,
  requestedWidth,
  availableWidth,
  leftWidth,
  rightWidth,
  leftCollapsed,
  rightCollapsed,
  centerMinWidth = SIDEBAR_LAYOUT.centerMinWidth,
  collapsedWidth = SIDEBAR_LAYOUT.collapsedWidth,
}: {
  side: SidebarDirection
  requestedWidth: number
  availableWidth: number
  leftWidth: number
  rightWidth: number
  leftCollapsed: boolean
  rightCollapsed: boolean
  centerMinWidth?: number
  collapsedWidth?: number
}): { leftWidth: number; rightWidth: number } {
  const targetBounds = side === 'left' ? LEFT_SIDEBAR_BOUNDS : RIGHT_SIDEBAR_BOUNDS
  const oppositeBounds = side === 'left' ? RIGHT_SIDEBAR_BOUNDS : LEFT_SIDEBAR_BOUNDS
  const oppositeCollapsed = side === 'left' ? rightCollapsed : leftCollapsed
  const oppositeCurrentWidth = side === 'left' ? rightWidth : leftWidth

  if (oppositeCollapsed) {
    const targetMaxWidth = Math.min(
      targetBounds.maxWidth,
      availableWidth - centerMinWidth - collapsedWidth,
    )
    const restoredWidth = clampSidebarWidth(requestedWidth, {
      ...targetBounds,
      maxWidth: Math.max(targetBounds.minWidth, targetMaxWidth),
    })

    return side === 'left'
      ? { leftWidth: restoredWidth, rightWidth: collapsedWidth }
      : { leftWidth: collapsedWidth, rightWidth: restoredWidth }
  }

  const expandedAvailableWidth = Math.max(
    0,
    availableWidth - centerMinWidth,
  )
  const minimumTotalWidth = targetBounds.minWidth + oppositeBounds.minWidth

  if (expandedAvailableWidth < minimumTotalWidth) {
    return side === 'left'
      ? { leftWidth: targetBounds.minWidth, rightWidth: oppositeBounds.minWidth }
      : { leftWidth: oppositeBounds.minWidth, rightWidth: targetBounds.minWidth }
  }

  const targetMaxWidth = Math.min(
    targetBounds.maxWidth,
    expandedAvailableWidth - oppositeBounds.minWidth,
  )
  const restoredWidth = clampSidebarWidth(requestedWidth, {
    ...targetBounds,
    maxWidth: targetMaxWidth,
  })
  const oppositeMaxWidth = Math.min(
    oppositeBounds.maxWidth,
    expandedAvailableWidth - restoredWidth,
  )
  const adjustedOppositeWidth = clampSidebarWidth(oppositeCurrentWidth, {
    ...oppositeBounds,
    maxWidth: Math.max(oppositeBounds.minWidth, oppositeMaxWidth),
  })

  return side === 'left'
    ? { leftWidth: restoredWidth, rightWidth: adjustedOppositeWidth }
    : { leftWidth: adjustedOppositeWidth, rightWidth: restoredWidth }
}

export function parseStoredSidebarWidth(
  value: string | null,
  bounds: SidebarBounds,
): number | null {
  if (!value) return null

  const parsed = Number.parseFloat(value)
  if (!Number.isFinite(parsed)) return null

  return clampSidebarWidth(parsed, bounds)
}

/** A press only counts as a drag once the pointer has travelled this far. */
export function isDragMovement(startClientX: number, currentClientX: number): boolean {
  return Math.abs(currentClientX - startClientX) >= SIDEBAR_LAYOUT.dragThreshold
}

export function getKeyboardStep(shiftKey: boolean): number {
  return shiftKey ? SIDEBAR_LAYOUT.keyboardLargeStep : SIDEBAR_LAYOUT.keyboardStep
}
