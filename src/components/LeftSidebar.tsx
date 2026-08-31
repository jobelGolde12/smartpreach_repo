'use client'

import { useState, useEffect } from 'react'
import { BibleVerse } from '@/lib/bibleApi'
import { ChevronLeft, ChevronRight, X, BookOpen, Layout, Settings, Search, Sparkles, Home, ListMusic, ScrollText, ArrowLeft } from 'lucide-react'
import BibleNavigatorContent from './BibleNavigatorContent'
import SermonOutline from './SermonOutline'
import PlaylistPanel from './PlaylistPanel'
import SettingsPanel from './SettingsPanel'

interface LeftSidebarProps {
  onSelectVerse: (verse: BibleVerse) => void
  isLoading?: boolean
  isMobileOpen?: boolean
  onCloseMobile?: () => void
  isCollapsed?: boolean
  onToggleCollapse?: () => void
  forcedView?: SidebarView | null
  onViewChange?: (v: SidebarView) => void
  activeBottomTab?: 'home' | 'bible' | 'search' | 'related' | 'settings'
  onBottomTabChange?: (tab: 'home' | 'bible' | 'search' | 'related' | 'settings') => void
  /** Desktop width in pixels (controlled by parent for resizing) */
  desktopWidth?: number
  /** Props for the resize handle element */
  resizeHandleProps?: {
    onPointerDown: (e: React.PointerEvent) => void
    onMouseDown?: (e: React.MouseEvent) => void
    onTouchStart?: (e: React.TouchEvent) => void
    onDoubleClick: () => void
    style?: React.CSSProperties
    className?: string
  }
}

type SidebarView = 'menu' | 'bible-navigator' | 'notes' | 'settings' | 'sermons' | 'playlists'

export default function LeftSidebar({
  onSelectVerse,
  isMobileOpen = false,
  onCloseMobile,
  isCollapsed = false,
  onToggleCollapse,
  forcedView,
  onViewChange,
  activeBottomTab = 'home',
  onBottomTabChange,
  desktopWidth,
  resizeHandleProps,
}: LeftSidebarProps) {
  const [currentView, setCurrentView] = useState<SidebarView>('menu')
  const [navViewState, setNavViewState] = useState<'books' | 'chapters' | 'verses'>('books')

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (forcedView) setCurrentView(forcedView)
    else if (forcedView === null) setCurrentView('menu')
  }, [forcedView])

  const getViewLabel = (view: SidebarView) => {
    switch (view) {
      case 'bible-navigator': return 'Bible Navigator'
      case 'sermons': return 'Sermon Outlines'
      case 'playlists': return 'Playlists'
      case 'settings': return 'Settings'
      default: return 'Menu'
    }
  }

  const menuItems = [
    { id: 'bible-navigator' as SidebarView, label: 'Bible Navigator', icon: BookOpen, desc: 'Browse books & chapters' },
    { id: 'sermons' as SidebarView, label: 'Sermon Outlines', icon: ScrollText, desc: 'Outlines & notes' },
    { id: 'playlists' as SidebarView, label: 'Playlists / Series', icon: ListMusic, desc: 'Verse sequences' },
  ]

  const handleMenuClick = (viewId: SidebarView) => {
    setCurrentView((prev) => {
      const next = prev === viewId ? 'menu' : viewId
      onViewChange?.(next)
      return next
    })
  }
  const handleBack = () => {
    setCurrentView('menu')
    onViewChange?.('menu')
  }

  return (
    <>
      {isMobileOpen && <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-[1px] z-30 lg:hidden" onClick={onCloseMobile} aria-hidden="true" />}

      <aside
        suppressHydrationWarning
        className={`
          ${isCollapsed ? 'w-14' : desktopWidth ? 'w-[85vw]' : 'w-[85vw] max-w-[320px] lg:w-[320px]'}
          bg-white dark:bg-zinc-900 border-r border-slate-200 dark:border-zinc-800
          flex flex-col shrink-0 transition-all duration-200
          lg:translate-x-0 fixed inset-y-0 left-0 z-50 lg:z-40 lg:static
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          h-full pb-[88px] lg:pb-0
        `}
        style={desktopWidth && !isCollapsed ? { width: `${desktopWidth}px`, maxWidth: 'none' } : undefined}
      >
        <div className="h-12 px-3 flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 shrink-0 gap-2">
          {!isCollapsed ? (
            <>
              {currentView === 'menu' ? (
                <span className="text-[13px] font-semibold tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Layout className="w-3.5 h-3.5 text-slate-500" />
                  Menu
                </span>
              ) : (
                <button
                  onClick={handleBack}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer min-w-0"
                  aria-label={`Back to menu from ${getViewLabel(currentView)}`}
                  title="Back to menu"
                >
                  <span className="w-7 h-7 inline-flex items-center justify-center rounded-md hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors shrink-0">
                    <ArrowLeft className="w-4 h-4" />
                  </span>
                  <span className="hidden sm:inline truncate">Back</span>
                  <span className="sr-only">Back to menu</span>
                </button>
              )}
              {currentView !== 'menu' && (
                <span className="flex items-center gap-1.5 text-[13px] font-semibold tracking-tight text-slate-900 dark:text-white truncate flex-1 justify-center px-1">
                  {currentView === 'settings' && <Settings className="w-3.5 h-3.5 text-slate-500 shrink-0" />}
                  {currentView === 'sermons' && <ScrollText className="w-3.5 h-3.5 text-slate-500 shrink-0" />}
                  {currentView === 'playlists' && <ListMusic className="w-3.5 h-3.5 text-slate-500 shrink-0" />}
                  {currentView === 'bible-navigator' && navViewState !== 'books' && <BookOpen className="w-3.5 h-3.5 text-slate-500 shrink-0" />}
                  <span className="truncate hidden sm:inline">{getViewLabel(currentView)}</span>
                </span>
              )}
              <div className="flex items-center gap-1 shrink-0">
                {onToggleCollapse && (
                  <button
                    onClick={onToggleCollapse}
                    className="w-7 h-7 inline-flex items-center justify-center rounded-md hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-500 hover:text-slate-700 dark:text-zinc-400 transition-colors cursor-pointer"
                    aria-label="Collapse sidebar"
                    title="Collapse sidebar"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={onCloseMobile}
                  className="lg:hidden w-7 h-7 inline-flex items-center justify-center rounded-md hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  aria-label="Close sidebar"
                  title="Close sidebar"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <button
              onClick={onToggleCollapse}
              className="mx-auto w-7 h-7 inline-flex items-center justify-center rounded-md hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-500 transition-colors cursor-pointer"
              aria-label="Expand"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {!isCollapsed ? (
          <div className="flex-1 overflow-hidden flex flex-col">
            {currentView === 'menu' && (
              <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-0.5">
                {menuItems.map((item) => {
                  const isActive = currentView === item.id
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleMenuClick(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 text-left rounded-lg transition-all duration-150 group cursor-pointer ${
                        isActive
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                          : 'text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800'
                      }`}
                    >
                      <item.icon className={`w-4 h-4 shrink-0 transition-colors ${
                        isActive
                          ? 'text-white dark:text-slate-900'
                          : 'text-slate-500 dark:text-zinc-400 group-hover:text-slate-700 dark:group-hover:text-zinc-200'
                      }`} />
                      <div className="min-w-0">
                        <p className={`text-[13px] font-medium leading-none ${
                          isActive ? 'text-white dark:text-slate-900' : 'text-slate-900 dark:text-white'
                        }`}>{item.label}</p>
                        {!isActive && (
                          <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">{item.desc}</p>
                        )}
                      </div>
                    </button>
                  )
                })}
              </div>
            )}

            {currentView === 'bible-navigator' && <BibleNavigatorContent onSelectVerse={onSelectVerse} isCollapsed={isCollapsed} onViewStateChange={(state) => setNavViewState(state as 'books' | 'chapters' | 'verses')} />}

            {currentView === 'sermons' && <SermonOutline onSelectVerse={(ref) => fetch(`/api/verses?q=${encodeURIComponent(ref)}`).then(r=>r.json()).then(d=> d.verses?.[0] && onSelectVerse(d.verses[0]))} />}
            {currentView === 'playlists' && <PlaylistPanel onSelectVerse={onSelectVerse} currentVerse={null} />}
            {currentView === 'settings' && <SettingsPanel />}

          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center gap-2 py-6">
            <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-zinc-800 flex items-center justify-center">
              <Layout className="w-4 h-4 text-slate-400" />
            </div>
            <span className="text-[10px] font-semibold tracking-widest uppercase text-slate-400 writing-vertical">Menu</span>
          </div>
        )}

        {/* Bottom nav replicated inside sidebar for large screens — very bottom of sidebar */}
        {!isCollapsed && onBottomTabChange && (
          <div className="hidden lg:flex flex-col gap-0.5 p-2 border-t border-slate-100 dark:border-zinc-800 mt-auto bg-white dark:bg-zinc-900">
            {(
              [
                { id: 'home' as const, label: 'Home', icon: Home },
                { id: 'bible' as const, label: 'Bible', icon: BookOpen },
                { id: 'search' as const, label: 'Search', icon: Search },
                { id: 'related' as const, label: 'Related', icon: Sparkles },
                { id: 'settings' as const, label: 'Settings', icon: Settings },
              ] as const
            ).map((item) => {
              const Icon = item.icon
              const active = activeBottomTab === item.id
              const isSettingsActive = item.id === 'settings' && currentView === 'settings'
              const isActiveState = item.id === 'settings' ? isSettingsActive || active : active
              const handleClick = () => {
                if (item.id === 'settings') {
                  const next: SidebarView = currentView === 'settings' ? 'menu' : 'settings'
                  setCurrentView(next)
                  onViewChange?.(next)
                  // keep parent activeBottomTab in sync
                  onBottomTabChange('settings')
                  return
                }
                onBottomTabChange(item.id)
              }
              return (
                <button
                  key={item.id}
                  onClick={handleClick}
                  aria-current={isActiveState ? 'page' : undefined}
                  className={`flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 text-left cursor-pointer ${
                    isActiveState
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                      : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              )
            })}
          </div>
        )}
      </aside>

      {/* Resize handle — draggable divider between left sidebar and main content, desktop only */}
      {resizeHandleProps && !isCollapsed && (
        <div
          onPointerDown={resizeHandleProps.onPointerDown}
          onDoubleClick={resizeHandleProps.onDoubleClick}
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize left sidebar. Double-click to reset."
          title="Drag to resize. Double-click to reset."
          className={`resize-handle-left hidden lg:block ${resizeHandleProps.className || ''}`}
          style={{
            ...resizeHandleProps.style,
            width: '12px',
            flexShrink: 0,
            position: 'relative',
            zIndex: 41,
            marginLeft: '-6px',
            marginRight: '-6px',
          }}
        />
      )}
    </>
  )
}
