import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const pageSource = readFileSync('app/page.tsx', 'utf8')
const hookSource = readFileSync('src/hooks/useSidebarState.ts', 'utf8')
const leftSidebarSource = readFileSync('src/components/LeftSidebar.tsx', 'utf8')
const rightSidebarSource = readFileSync('src/components/VerseSidebar.tsx', 'utf8')
const stylesSource = readFileSync('app/globals.css', 'utf8')

describe('resizable sidebar integration contracts', () => {
  it('mounts both accessible resize handles through the central sidebar controller', () => {
    expect(pageSource).toContain('useSidebarState')
    expect(pageSource).toContain('data-sidebar-resize-handle="left"')
    expect(pageSource).toContain('data-sidebar-resize-handle="right"')
    expect(pageSource).not.toContain('useResizableSidebar')
  })

  it('exposes separator semantics, keyboard behavior, and persisted preferences', () => {
    expect(hookSource).toContain("role: 'separator'")
    expect(hookSource).toContain("'aria-orientation': 'vertical'")
    expect(hookSource).toContain("'aria-controls': 'navigation-sidebar'")
    expect(hookSource).toContain("'aria-controls': 'library-sidebar'")
    expect(hookSource).toContain("'aria-valuenow'")
    expect(hookSource).toContain("'aria-valuetext'")
    expect(hookSource).toContain('onDoubleClick')
    expect(hookSource).toContain('onKeyDown')
    expect(hookSource).toContain("leftSidebarWidth")
    expect(hookSource).toContain("rightSidebarWidth")
    expect(hookSource).toContain("leftSidebarCollapsed")
    expect(hookSource).toContain("rightSidebarCollapsed")
  })

  it('keeps labeled collapse and icon-rail controls in both sidebars', () => {
    expect(leftSidebarSource).toContain('Collapse navigation sidebar')
    expect(leftSidebarSource).toContain('Expand navigation sidebar')
    expect(leftSidebarSource).toContain('aria-label={item.label}')
    expect(stylesSource).toContain('.smartpreach-sidebar-panel.sidebar-panel-collapsed')

    expect(rightSidebarSource).toContain('Collapse library sidebar')
    expect(rightSidebarSource).toContain('Expand library sidebar')
    expect(rightSidebarSource).toContain('aria-label={tab.label}')
  })

  it('provides compact, dark-mode, reduced-motion, and active-drag styles', () => {
    expect(stylesSource).toContain('@container smartpreach-sidebar')
    expect(stylesSource).toContain("body[data-resizing='true']")
    expect(stylesSource).toContain('touch-action: none')
    expect(stylesSource).toContain('prefers-reduced-motion')
    expect(stylesSource).toContain('.dark .sidebar-resize-handle:hover')
  })
})
