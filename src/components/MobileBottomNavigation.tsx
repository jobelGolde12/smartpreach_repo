'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, BookOpen, Search, Sparkles, Settings } from 'lucide-react'

type BottomTab = 'home' | 'bible' | 'search' | 'related' | 'settings'

interface MobileBottomNavigationProps {
  activeTab?: BottomTab
  onTabChange?: (tab: BottomTab) => void
  onSearchFocus?: () => void
}

export default function MobileBottomNavigation({
  activeTab = 'home',
  onTabChange,
  onSearchFocus,
}: MobileBottomNavigationProps) {
  const pathname = usePathname()
  const isSettingsPath = pathname === '/settings'

  const tabs: Array<{
    id: BottomTab
    label: string
    icon: typeof Home
    action: () => void
    href?: string
  }> = [
    {
      id: 'home',
      label: 'Home',
      icon: Home,
      action: () => onTabChange?.('home'),
    },
    {
      id: 'bible',
      label: 'Bible',
      icon: BookOpen,
      action: () => onTabChange?.('bible'),
    },
    {
      id: 'search',
      label: 'Search',
      icon: Search,
      action: () => {
        onTabChange?.('search')
        onSearchFocus?.()
      },
    },
    {
      id: 'related',
      label: 'Related',
      icon: Sparkles,
      action: () => onTabChange?.('related'),
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: Settings,
      action: () => onTabChange?.('settings'),
      href: '/settings',
    },
  ]

  return (
    <nav
      aria-label="Primary"
      className="lg:hidden fixed bottom-0 left-0 right-0 w-full z-40 bg-white dark:bg-zinc-900 border-t border-slate-200 dark:border-zinc-800 shadow-[0_-1px_8px_rgba(0,0,0,0.06)]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="flex items-stretch justify-around h-[68px] px-1 max-w-lg mx-auto w-full">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive =
            tab.id === 'settings' ? isSettingsPath : activeTab === tab.id

          const content = (
            <span className="flex flex-col items-center justify-center gap-1 py-2 px-2 min-w-[48px] min-h-[48px]">
              <span
                className={`flex items-center justify-center w-7 h-7 rounded-full transition-colors ${
                  isActive
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                    : 'text-slate-500 dark:text-zinc-400'
                }`}
              >
                <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
              </span>
              <span
                className={`text-[10px] leading-none font-medium tracking-wide transition-colors ${
                  isActive ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-zinc-400'
                }`}
              >
                {tab.label}
              </span>
            </span>
          )

          const baseClasses =
            'flex-1 flex items-center justify-center rounded-xl mx-0.5 my-1.5 transition-colors active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-white focus-visible:ring-inset'

          if (tab.href) {
            return (
              <Link
                key={tab.id}
                href={tab.href}
                aria-label={tab.label}
                aria-current={isActive ? 'page' : undefined}
                className={`${baseClasses} ${isActive ? '' : 'hover:bg-slate-50 dark:hover:bg-zinc-800'}`}
              >
                {content}
              </Link>
            )
          }

          return (
            <button
              key={tab.id}
              type="button"
              onClick={tab.action}
              aria-label={tab.label}
              aria-current={isActive ? 'page' : undefined}
              className={`${baseClasses} ${isActive ? '' : 'hover:bg-slate-50 dark:hover:bg-zinc-800'}`}
            >
              {content}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
