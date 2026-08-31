'use client'

import { useState } from 'react'
import {
  ArrowLeft,
  LogOut,
  Palette,
  HardDrive,
  Keyboard,
  Mic,
  Bell,
  Shield,
  ChevronRight,
  Monitor,
  Globe,
  BookOpen,
  Info,
} from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTheme } from '@/components/ThemeProvider'
import { usePreferences } from '@/components/PreferencesProvider'
import MobileBottomNavigation from '@/components/MobileBottomNavigation'
import ConfirmDialog from '@/components/ConfirmDialog'
import OfflineDownloadPanel from '@/components/OfflineDownloadPanel'

type Theme = 'light' | 'dark' | 'system'

interface SettingItem {
  id: string
  icon: typeof Palette
  label: string
  description: string
  href?: string
  action?: () => void
  destructive?: boolean
}

export default function Settings() {
  const router = useRouter()
  const { theme, setTheme } = useTheme()
  const { preferences, setPreferences } = usePreferences()
  const [showClearConfirm, setShowClearConfirm] = useState(false)

  if (theme === undefined) return null

  const handleClearData = () => {
    localStorage.clear()
    setShowClearConfirm(false)
    router.push('/')
  }

  const settingGroups = [
    {
      title: 'Display',
      items: [
        {
          id: 'theme',
          icon: Palette,
          label: 'Appearance',
          description: `Current: ${theme === 'system' ? 'System default' : theme === 'dark' ? 'Dark mode' : 'Light mode'}`,
          action: () => {
            const next = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light'
            setTheme(next)
          },
        },
        {
          id: 'font',
          icon: Monitor,
          label: 'Font Size',
          description: `Current: ${preferences.fontSize}`,
          action: () => {
            const sizes = ['small', 'medium', 'large']
            const idx = sizes.indexOf(preferences.fontSize)
            const next = sizes[(idx + 1) % sizes.length]
            setPreferences({ fontSize: next })
          },
        },
      ] as SettingItem[],
    },
    {
      title: 'Features',
      items: [
        {
          id: 'offline',
          icon: HardDrive,
          label: 'Offline Bible Cache',
          description: 'Download Bible for offline use',
          href: '#offline',
        },
        {
          id: 'shortcuts',
          icon: Keyboard,
          label: 'Keyboard Shortcuts',
          description: 'View all available shortcuts',
          href: '#shortcuts',
        },
        {
          id: 'voice',
          icon: Mic,
          label: 'Voice Search',
          description: 'Configure speech recognition',
          href: '#voice',
        },
      ] as SettingItem[],
    },
    {
      title: 'General',
      items: [
        {
          id: 'notifications',
          icon: Bell,
          label: 'Notifications',
          description: 'Manage notification preferences',
          href: '#notifications',
        },
        {
          id: 'privacy',
          icon: Shield,
          label: 'Privacy & Data',
          description: 'Data management and privacy',
          href: '#privacy',
        },
        {
          id: 'language',
          icon: Globe,
          label: 'Language',
          description: 'English',
        },
        {
          id: 'about',
          icon: Info,
          label: 'About SmartPreach',
          description: 'Version 0.1.0',
        },
      ] as SettingItem[],
    },
  ]

  return (
    <>
      <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0a0a0f] flex flex-col">
        {/* Header */}
        <header className="h-14 bg-white dark:bg-zinc-900 border-b border-slate-200 dark:border-zinc-800 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-10 shrink-0">
          <Link
            href="/"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-400 transition-colors cursor-pointer shrink-0"
            aria-label="Back to home"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <h1 className="text-sm font-semibold tracking-tight text-slate-900 dark:text-white truncate px-2">
            Settings
          </h1>
          <Link
            href="/"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-400 transition-colors cursor-pointer shrink-0"
            aria-label="Exit settings"
            title="Exit to home"
          >
            <LogOut className="w-4 h-4" />
          </Link>
        </header>

        {/* Content */}
        <main className="flex-1 max-w-2xl mx-auto w-full px-4 sm:px-6 py-6 pb-[96px] lg:pb-6">
          <div className="space-y-6">
            <section>
              <h2 className="text-[11px] font-semibold tracking-widest uppercase text-slate-500 dark:text-zinc-400 mb-2 px-1">Offline Bible</h2>
              <OfflineDownloadPanel />
            </section>
            {settingGroups.map((group) => (
              <section key={group.title}>
                <h2 className="text-[11px] font-semibold tracking-widest uppercase text-slate-500 dark:text-zinc-400 mb-2 px-1">
                  {group.title}
                </h2>
                <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 overflow-hidden divide-y divide-slate-100 dark:divide-zinc-800">
                  {group.items.map((item) => {
                    const Icon = item.icon
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          if (item.action) item.action()
                          else if (item.href) {
                            // For now, just show a toast or scroll
                          }
                        }}
                        className={`w-full flex items-center gap-3.5 px-4 py-3.5 text-left transition-colors cursor-pointer hover:bg-slate-50 dark:hover:bg-zinc-800/50 ${item.destructive ? 'hover:bg-red-50 dark:hover:bg-red-950/20' : ''}`}
                      >
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${item.destructive ? 'bg-red-50 dark:bg-red-950/30' : 'bg-slate-100 dark:bg-zinc-800'}`}>
                          <Icon className={`w-4 h-4 ${item.destructive ? 'text-red-500' : 'text-slate-500 dark:text-zinc-400'}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-medium ${item.destructive ? 'text-red-600 dark:text-red-400' : 'text-slate-900 dark:text-white'}`}>
                            {item.label}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5 truncate">
                            {item.description}
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 dark:text-zinc-500 shrink-0" />
                      </button>
                    )
                  })}
                </div>
              </section>
            ))}

            {/* Quick theme switcher */}
            <section>
              <h2 className="text-[11px] font-semibold tracking-widest uppercase text-slate-500 dark:text-zinc-400 mb-2 px-1">
                Quick Actions
              </h2>
              <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 p-4">
                <div className="grid grid-cols-3 gap-2">
                  {(['light', 'dark', 'system'] as Theme[]).map((t) => (
                    <button
                      key={t}
                      onClick={() => setTheme(t)}
                      className={`py-2.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        theme === t
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                          : 'bg-white dark:bg-zinc-800 border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-700'
                      }`}
                    >
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Font size quick switcher */}
            <section>
              <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 p-4">
                <p className="text-xs font-medium text-slate-700 dark:text-zinc-300 mb-3">Verse Font Size</p>
                <div className="grid grid-cols-3 gap-2">
                  {['small', 'medium', 'large'].map((size) => (
                    <button
                      key={size}
                      onClick={() => setPreferences({ fontSize: size })}
                      className={`py-2.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        preferences.fontSize === size
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                          : 'bg-white dark:bg-zinc-800 border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-700'
                      }`}
                    >
                      {size.charAt(0).toUpperCase() + size.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Danger zone */}
            <section>
              <h2 className="text-[11px] font-semibold tracking-widest uppercase text-red-500 mb-2 px-1">
                Danger Zone
              </h2>
              <div className="bg-white dark:bg-zinc-900 rounded-xl border border-red-200 dark:border-red-900/30 overflow-hidden">
                <button
                  onClick={() => setShowClearConfirm(true)}
                  className="w-full flex items-center gap-3.5 px-4 py-3.5 text-left transition-colors cursor-pointer hover:bg-red-50 dark:hover:bg-red-950/20"
                >
                  <div className="w-9 h-9 rounded-lg bg-red-50 dark:bg-red-950/30 flex items-center justify-center shrink-0">
                    <BookOpen className="w-4 h-4 text-red-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-red-600 dark:text-red-400">
                      Clear All Local Data
                    </p>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                      Remove all cached verses, preferences, and settings
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-red-400 shrink-0" />
                </button>
              </div>
            </section>
          </div>
        </main>
      </div>

      <ConfirmDialog
        open={showClearConfirm}
        title="Clear all local data?"
        message="This will remove all cached verses, favorites, preferences, and settings. This cannot be undone."
        confirmLabel="Clear Data"
        variant="danger"
        onConfirm={handleClearData}
        onCancel={() => setShowClearConfirm(false)}
      />

      <MobileBottomNavigation
        activeTab="settings"
        onTabChange={(tab) => {
          if (tab === 'home' || tab === 'bible' || tab === 'search' || tab === 'related') router.push('/')
        }}
        onSearchFocus={() => router.push('/')}
      />
    </>
  )
}
