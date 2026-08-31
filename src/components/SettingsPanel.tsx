'use client'

import { useState } from 'react'
import {
  Palette,
  HardDrive,
  Keyboard,
  Mic,
  Bell,
  Shield,
  Globe,
  Info,
  Monitor,
  BookOpen,
  ChevronRight,
} from 'lucide-react'
import { useTheme } from '@/components/ThemeProvider'
import { usePreferences } from '@/components/PreferencesProvider'
import ConfirmDialog from '@/components/ConfirmDialog'
import OfflineDownloadPanel from '@/components/OfflineDownloadPanel'
import { useRouter } from 'next/navigation'

type Theme = 'light' | 'dark' | 'system'

export default function SettingsPanel() {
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
            setTheme(next as Theme)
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
      ],
    },
    {
      title: 'Features',
      items: [
        { id: 'offline', icon: HardDrive, label: 'Offline Bible Cache', description: 'Download Bible for offline use' },
        { id: 'shortcuts', icon: Keyboard, label: 'Keyboard Shortcuts', description: 'View all available shortcuts (? key)' },
        { id: 'voice', icon: Mic, label: 'Voice Search', description: 'Configure speech recognition' },
      ],
    },
    {
      title: 'General',
      items: [
        { id: 'notifications', icon: Bell, label: 'Notifications', description: 'Manage notification preferences' },
        { id: 'privacy', icon: Shield, label: 'Privacy & Data', description: 'Data management and privacy' },
        { id: 'language', icon: Globe, label: 'Language', description: 'English' },
        { id: 'about', icon: Info, label: 'About SmartPreach', description: 'Version 0.1.0' },
      ],
    },
  ]

  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-5">
      <section>
        <h2 className="text-[11px] font-semibold tracking-widest uppercase text-slate-500 dark:text-zinc-400 mb-2 px-1">Offline</h2>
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
                  onClick={() => (item as { action?: () => void }).action?.()}
                  className="w-full flex items-center gap-3.5 px-3.5 py-3 text-left transition-colors cursor-pointer hover:bg-slate-50 dark:hover:bg-zinc-800/50"
                >
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 bg-slate-100 dark:bg-zinc-800">
                    <Icon className="w-4 h-4 text-slate-500 dark:text-zinc-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium text-slate-900 dark:text-white">{item.label}</p>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5 truncate">{item.description}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 dark:text-zinc-500 shrink-0" />
                </button>
              )
            })}
          </div>
        </section>
      ))}

      <section>
        <h2 className="text-[11px] font-semibold tracking-widest uppercase text-slate-500 dark:text-zinc-400 mb-2 px-1">
          Quick Actions
        </h2>
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 p-3">
          <p className="text-xs font-medium text-slate-700 dark:text-zinc-300 mb-2">Theme</p>
          <div className="grid grid-cols-3 gap-2">
            {(['light', 'dark', 'system'] as Theme[]).map((t) => (
              <button
                key={t}
                onClick={() => setTheme(t)}
                className={`py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  theme === t
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                    : 'bg-white dark:bg-zinc-800 border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-700'
                }`}
              >
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
          <p className="text-xs font-medium text-slate-700 dark:text-zinc-300 mt-3 mb-2">Verse Font Size</p>
          <div className="grid grid-cols-3 gap-2">
            {['small', 'medium', 'large'].map((size) => (
              <button
                key={size}
                onClick={() => setPreferences({ fontSize: size })}
                className={`py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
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

      <section>
        <h2 className="text-[11px] font-semibold tracking-widest uppercase text-red-500 mb-2 px-1">Danger Zone</h2>
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-red-200 dark:border-red-900/30 overflow-hidden">
          <button
            onClick={() => setShowClearConfirm(true)}
            className="w-full flex items-center gap-3.5 px-3.5 py-3 text-left transition-colors cursor-pointer hover:bg-red-50 dark:hover:bg-red-950/20"
          >
            <div className="w-9 h-9 rounded-lg bg-red-50 dark:bg-red-950/30 flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4 text-red-500" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-medium text-red-600 dark:text-red-400">Clear All Local Data</p>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">Remove cached verses & preferences</p>
            </div>
            <ChevronRight className="w-4 h-4 text-red-400 shrink-0" />
          </button>
        </div>
      </section>

      <ConfirmDialog
        open={showClearConfirm}
        title="Clear all local data?"
        message="This will remove all cached verses, favorites, preferences, and settings. This cannot be undone."
        confirmLabel="Clear Data"
        variant="danger"
        onConfirm={handleClearData}
        onCancel={() => setShowClearConfirm(false)}
      />
    </div>
  )
}
