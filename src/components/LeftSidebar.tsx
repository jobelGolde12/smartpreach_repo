'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { BibleVerse } from '@/lib/bibleApi'
import { ChevronLeft, ChevronRight, X, BookOpen, Layout, Settings, ListMusic, ScrollText, ArrowLeft, MonitorPlay } from 'lucide-react'
import BibleNavigatorContent from './BibleNavigatorContent'
import SermonOutline from './SermonOutline'
import PlaylistPanel from './PlaylistPanel'
import SettingsPanel from './SettingsPanel'
import { useSidebarToggleFocus } from '@/hooks/useSidebarState'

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
    { id: 'settings' as SidebarView, label: 'Settings', icon: Settings, desc: 'Appearance & reading' },
  ]

  const handleMenuClick = (viewId: SidebarView) => {
    const next = currentView === viewId ? 'menu' : viewId
    setCurrentView(next)
    onViewChange?.(next)
  }
  const handleBack = () => {
    setCurrentView('menu')
    onViewChange?.('menu')
  }

  const { collapseButtonRef, expandButtonRef, rememberFocus } = useSidebarToggleFocus(isCollapsed)
  const handleToggle = (element: Element) => {
    rememberFocus(element)
    onToggleCollapse?.()
  }
  // From the icon rail, open the chosen view and expand so it can be seen.
  const handleRailClick = (viewId: SidebarView, element: Element) => {
    setCurrentView(viewId)
    onViewChange?.(viewId)
    handleToggle(element)
  }

  return (
    <>
      {isMobileOpen && <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-[1px] z-30 lg:hidden" onClick={onCloseMobile} aria-hidden="true" />}

      <aside
        id="navigation-sidebar"
        suppressHydrationWarning
        className={`
          smartpreach-sidebar-panel smartpreach-left-sidebar
          ${isCollapsed ? 'sidebar-panel-collapsed' : ''}
          w-[85vw] max-w-[320px] lg:w-[var(--left-sidebar-width)] lg:max-w-none
          bg-white dark:bg-zinc-900 border-r border-slate-200 dark:border-zinc-800
          flex flex-col shrink-0 overflow-hidden transition-[width,translate,flex-basis] duration-200
          lg:translate-x-0 fixed top-0 bottom-[calc(68px+env(safe-area-inset-bottom))] left-0 z-50 lg:z-40 lg:static
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          lg:h-full
        `}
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
                    ref={collapseButtonRef}
                    onClick={(event) => handleToggle(event.currentTarget)}
                    className="hidden lg:inline-flex w-7 h-7 items-center justify-center rounded-md hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-500 hover:text-slate-700 dark:text-zinc-400 transition-colors cursor-pointer"
                    aria-label="Collapse navigation sidebar"
                    title="Collapse navigation sidebar"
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
              ref={expandButtonRef}
              onClick={(event) => handleToggle(event.currentTarget)}
              className="mx-auto w-7 h-7 inline-flex items-center justify-center rounded-md hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-500 transition-colors cursor-pointer"
              aria-label="Expand navigation sidebar"
              title="Expand navigation sidebar"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Stays mounted while collapsed so the reader's place is not lost. */}
        <div className={isCollapsed ? 'hidden' : 'flex-1 overflow-hidden flex flex-col'}>
            {currentView === 'menu' && (
              <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-0.5">
                {menuItems.map((item) => {
                  const isActive = currentView === item.id
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleMenuClick(item.id)}
                      className={`w-full min-w-0 flex items-center gap-3 px-3 py-2.5 text-left rounded-lg transition-all duration-150 group cursor-pointer ${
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
                      <div className="flex-1 min-w-0">
                        <p className={`truncate text-[13px] font-medium leading-none ${
                          isActive ? 'text-white dark:text-slate-900' : 'text-slate-900 dark:text-white'
                        }`}>{item.label}</p>
                        {!isActive && (
                          <p className="sidebar-secondary-copy truncate text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">{item.desc}</p>
                        )}
                      </div>
                    </button>
                  )
                })}

                <Link
                  href="/presentations"
                  className="w-full min-w-0 flex items-center gap-3 px-3 py-2.5 text-left rounded-lg transition-all duration-150 group text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800"
                >
                  <MonitorPlay className="w-4 h-4 shrink-0 text-slate-500 dark:text-zinc-400 group-hover:text-slate-700 dark:group-hover:text-zinc-200" />
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-[13px] font-medium leading-none text-slate-900 dark:text-white">Presentations</p>
                    <p className="sidebar-secondary-copy truncate text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">PowerPoint preaching</p>
                  </div>
                </Link>
              </div>
            )}

            {currentView === 'bible-navigator' && <BibleNavigatorContent onSelectVerse={onSelectVerse} isCollapsed={isCollapsed} onViewStateChange={(state) => setNavViewState(state as 'books' | 'chapters' | 'verses')} />}

            {currentView === 'sermons' && <SermonOutline onSelectVerse={(ref) => fetch(`/api/verses?q=${encodeURIComponent(ref)}`).then(r=>r.json()).then(d=> d.verses?.[0] && onSelectVerse(d.verses[0]))} />}
            {currentView === 'playlists' && <PlaylistPanel onSelectVerse={onSelectVerse} currentVerse={null} />}
            {currentView === 'settings' && <SettingsPanel />}

        </div>
        {isCollapsed && (
          <div className="flex-1 flex flex-col items-center gap-2 py-4">
            {menuItems.map((item) => {
              const Icon = item.icon
              const isActive = currentView === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={(event) => handleRailClick(item.id, event.currentTarget)}
                  className={`w-9 h-9 inline-flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                      : 'text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  aria-label={item.label}
                  title={item.label}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </button>
              )
            })}
            <Link
              href="/presentations"
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 hover:text-slate-900 dark:hover:text-white transition-colors"
              aria-label="Presentations"
              title="Presentations"
            >
              <MonitorPlay className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </aside>
    </>
  )
}
