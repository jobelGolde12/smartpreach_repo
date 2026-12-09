import { describe, expect, it } from 'vitest'
import {
  LEFT_SIDEBAR_BOUNDS,
  RIGHT_SIDEBAR_BOUNDS,
  calculateSidebarResize,
  fitSidebarWidths,
  getCoordinatedRestoreWidths,
  getKeyboardStep,
  getRestoredSidebarWidth,
  isDragMovement,
  parseStoredSidebarWidth,
} from '../src/lib/sidebarLayout'

describe('sidebar layout calculations', () => {
  it('keeps the current 320px defaults at the 1024px desktop breakpoint', () => {
    const result = fitSidebarWidths({
      leftWidth: 320,
      rightWidth: 320,
      availableWidth: 1009,
      leftCollapsed: false,
      rightCollapsed: false,
    })

    expect(result.leftWidth).toBe(320)
    expect(result.rightWidth).toBe(320)
    expect(1009 - result.leftWidth - result.rightWidth).toBeGreaterThanOrEqual(360)
  })

  it('fits both near-maximum sidebars without violating minimums or the center reserve', () => {
    const result = fitSidebarWidths({
      leftWidth: 480,
      rightWidth: 480,
      availableWidth: 1009,
      leftCollapsed: false,
      rightCollapsed: false,
    })

    expect(result.leftWidth).toBeGreaterThanOrEqual(LEFT_SIDEBAR_BOUNDS.minWidth)
    expect(result.rightWidth).toBeGreaterThanOrEqual(RIGHT_SIDEBAR_BOUNDS.minWidth)
    expect(result.leftWidth).toBeLessThanOrEqual(LEFT_SIDEBAR_BOUNDS.maxWidth)
    expect(result.rightWidth).toBeLessThanOrEqual(RIGHT_SIDEBAR_BOUNDS.maxWidth)
    expect(1009 - result.leftWidth - result.rightWidth).toBeGreaterThanOrEqual(360)
  })

  it('uses the collapsed width for a collapsed panel and gives its space to the other panel', () => {
    const result = fitSidebarWidths({
      leftWidth: 320,
      rightWidth: 480,
      availableWidth: 1009,
      leftCollapsed: true,
      rightCollapsed: false,
    })

    expect(result.leftWidth).toBe(56)
    expect(result.rightWidth).toBe(480)
    expect(1009 - result.leftWidth - result.rightWidth).toBeGreaterThanOrEqual(360)
  })

  it('increases the left panel when its divider moves right', () => {
    const result = calculateSidebarResize({
      direction: 'left',
      startWidth: 320,
      startClientX: 500,
      currentClientX: 560,
      availableWidth: 1440,
      oppositeWidth: 320,
      bounds: LEFT_SIDEBAR_BOUNDS,
    })

    expect(result.requestedWidth).toBe(380)
    expect(result.width).toBe(380)
    expect(result.shouldCollapse).toBe(false)
  })

  it('increases the right panel when its divider moves left', () => {
    const result = calculateSidebarResize({
      direction: 'right',
      startWidth: 320,
      startClientX: 1100,
      currentClientX: 1040,
      availableWidth: 1440,
      oppositeWidth: 320,
      bounds: RIGHT_SIDEBAR_BOUNDS,
    })

    expect(result.requestedWidth).toBe(380)
    expect(result.width).toBe(380)
    expect(result.shouldCollapse).toBe(false)
  })

  it('clamps an expanded drag at the usable minimum while preserving the collapse request', () => {
    const result = calculateSidebarResize({
      direction: 'left',
      startWidth: 220,
      startClientX: 500,
      currentClientX: 480,
      availableWidth: 1440,
      oppositeWidth: 320,
      bounds: LEFT_SIDEBAR_BOUNDS,
    })

    expect(result.requestedWidth).toBe(200)
    expect(result.width).toBe(220)
    expect(result.shouldCollapse).toBe(false)
  })

  it('requests collapse after the left drag passes its hysteresis threshold', () => {
    const result = calculateSidebarResize({
      direction: 'left',
      startWidth: 220,
      startClientX: 500,
      currentClientX: 475,
      availableWidth: 1440,
      oppositeWidth: 320,
      bounds: LEFT_SIDEBAR_BOUNDS,
    })

    expect(result.requestedWidth).toBe(195)
    expect(result.shouldCollapse).toBe(true)
  })

  it('does not allow a panel to consume the center minimum', () => {
    const result = calculateSidebarResize({
      direction: 'right',
      startWidth: 320,
      startClientX: 1000,
      currentClientX: 500,
      availableWidth: 1009,
      oppositeWidth: 320,
      bounds: RIGHT_SIDEBAR_BOUNDS,
    })

    expect(result.width).toBe(329)
    expect(1009 - result.width - 320).toBeGreaterThanOrEqual(360)
  })

  it('restores a remembered width but clamps it to the current viewport', () => {
    const width = getRestoredSidebarWidth({
      previousWidth: 480,
      availableWidth: 1009,
      oppositeWidth: 320,
      bounds: LEFT_SIDEBAR_BOUNDS,
    })

    expect(width).toBe(329)
  })

  it('coordinates a restore so both expanded panels retain the center reserve', () => {
    const result = getCoordinatedRestoreWidths({
      side: 'right',
      requestedWidth: 480,
      availableWidth: 1009,
      leftWidth: 480,
      rightWidth: 480,
      leftCollapsed: false,
      rightCollapsed: true,
    })

    expect(result.rightWidth).toBe(429)
    expect(result.leftWidth).toBe(220)
    expect(1009 - result.leftWidth - result.rightWidth).toBe(360)
  })

  it('restores into the space left by a collapsed opposite panel', () => {
    const result = getCoordinatedRestoreWidths({
      side: 'left',
      requestedWidth: 480,
      availableWidth: 1009,
      leftWidth: 56,
      rightWidth: 480,
      leftCollapsed: true,
      rightCollapsed: true,
    })

    expect(result.leftWidth).toBe(480)
    expect(result.rightWidth).toBe(56)
    expect(1009 - result.leftWidth - result.rightWidth).toBe(473)
  })

  it('keeps a smaller requested restore and gives the remaining space to the opposite panel', () => {
    const result = getCoordinatedRestoreWidths({
      side: 'left',
      requestedWidth: 320,
      availableWidth: 1009,
      leftWidth: 220,
      rightWidth: 480,
      leftCollapsed: false,
      rightCollapsed: false,
    })

    expect(result.leftWidth).toBe(320)
    expect(result.rightWidth).toBe(329)
    expect(1009 - result.leftWidth - result.rightWidth).toBe(360)
  })

  it('validates and clamps persisted widths', () => {
    expect(parseStoredSidebarWidth('360', LEFT_SIDEBAR_BOUNDS)).toBe(360)
    expect(parseStoredSidebarWidth('100', LEFT_SIDEBAR_BOUNDS)).toBe(220)
    expect(parseStoredSidebarWidth('900', LEFT_SIDEBAR_BOUNDS)).toBe(480)
    expect(parseStoredSidebarWidth('not-a-number', LEFT_SIDEBAR_BOUNDS)).toBeNull()
  })

  it('treats a press that barely moves as a click, not a drag', () => {
    expect(isDragMovement(500, 500)).toBe(false)
    expect(isDragMovement(500, 502)).toBe(false)
    expect(isDragMovement(500, 503)).toBe(true)
    expect(isDragMovement(500, 497)).toBe(true)
  })

  it('uses larger keyboard increments when Shift is held', () => {
    expect(getKeyboardStep(false)).toBe(16)
    expect(getKeyboardStep(true)).toBe(32)
  })
})
