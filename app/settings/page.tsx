'use client'

import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  LogOut,
  Palette,
  HardDrive,
  Keyboard,
  Mic,
  Shield,
  ChevronRight,
  Monitor,
  BookOpen,
  Info,
  X,
} from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTheme } from '@/components/ThemeProvider'
import { usePreferences } from '@/components/PreferencesProvider'
import MobileBottomNavigation from '@/components/MobileBottomNavigation'
import ConfirmDialog from '@/components/ConfirmDialog'
import OfflineDownloadPanel from '@/components/OfflineDownloadPanel'
import ShortcutHelpModal from '@/components/ShortcutHelpModal'
import { useToast } from '@/components/Toast'
import { clearOfflineBible } from '@/lib/offlineBible'

type Theme = 'light' | 'dark' | 'system'

interface SettingItem {
  id: string
  icon: typeof Palette
  label: string
  description: string
  onSelect: () => void
  destructive?: boolean
}

function InfoDialog({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean
  title: string
  onClose: () => void
  children: React.ReactNode
}) {
  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="settings-dialog-title">
      <div className="absolute inset-0 bg-slate-900/40" onClick={onClose} aria-hidden="true" />
      <div className="relative bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 w-full max-w-md p-5 shadow-xl">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h2 id="settings-dialog-title" className="text-sm font-semibold text-slate-900 dark:text-white">{title}</h2>
          <button onClick={onClose} className="w-7 h-7 rounded-md hover:bg-slate-100 dark:hover:bg-zinc-800 flex items-center justify-center cursor-pointer" aria-label="Close">
            <X className="w-4 h-4 text-slate-500" />
          </button>
        </div>
        <div className="text-xs leading-relaxed text-slate-600 dark:text-zinc-400 space-y-3">
          {children}
        </div>
      </div>
    </div>
  )
}

export default function Settings() {
  const router = useRouter()
  const { theme, setTheme } = useTheme()
  const { preferences, setPreferences } = usePreferences()
  const { toast } = useToast()
  const [showClearConfirm, setShowClearConfirm] = useState(false)
  const [showShortcuts, setShowShortcuts] = useState(false)
  const [showVoice, setShowVoice] = useState(false)
  const [showPrivacy, setShowPrivacy] = useState(false)
  const [showAbout, setShowAbout] = useState(false)
  const [clearing, setClearing] = useState(false)

  if (theme === undefined) return null

  const scrollToOffline = () => {
    document.getElementById('offline')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleClearData = async () => {
    setClearing(true)
    try {
      localStorage.clear()
      await clearOfflineBible()
      if ('caches' in window) {
        const keys = await caches.keys()
        await Promise.all(keys.filter(k => k.includes('smartpreach') || k.includes('bible')).map(k => caches.delete(k)))
      }
      if (navigator.serviceWorker?.controller) {
        navigator.serviceWorker.controller.postMessage({ type: 'CLEAR_BIBLE_CACHE' })
      }
      setShowClearConfirm(false)
      toast('Local data cleared', 'info')
      setTimeout(() => window.location.assign('/'), 400)
    } catch {
      toast('Could not clear all local data. Please try again.', 'error')
    } finally {
      setClearing(false)
    }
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
          onSelect: () => {
            const next = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light'
            setTheme(next)
          },
        },
        {
          id: 'font',
          icon: Monitor,
          label: 'Font Size',
          description: `Current: ${preferences.fontSize}`,
          onSelect: () => {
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
          onSelect: scrollToOffline,
        },
        {
          id: 'shortcuts',
          icon: Keyboard,
          label: 'Keyboard Shortcuts',
          description: 'View all available shortcuts',
          onSelect: () => setShowShortcuts(true),
        },
        {
          id: 'voice',
          icon: Mic,
          label: 'Voice Search',
          description: 'How voice search works',
          onSelect: () => setShowVoice(true),
        },
      ] as SettingItem[],
    },
    {
      title: 'General',
      items: [
        {
          id: 'privacy',
          icon: Shield,
          label: 'Privacy & Data',
          description: 'See what is stored on this device',
          onSelect: () => setShowPrivacy(true),
        },
        {
          id: 'about',
          icon: Info,
          label: 'About SmartPreach',
          description: 'Version 0.1.0',
          onSelect: () => setShowAbout(true),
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
            <section id="offline" className="scroll-mt-20">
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
                        onClick={item.onSelect}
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
                      Remove cached verses, preferences, and settings
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-red-400 shrink-0" />
                </button>
              </div>
            </section>
          </div>
        </main>
      </div>

      <ShortcutHelpModal open={showShortcuts} onClose={() => setShowShortcuts(false)} />

      <InfoDialog open={showVoice} title="Voice Search" onClose={() => setShowVoice(false)}>
        <p>Voice search uses your browser&apos;s built-in speech recognition and works best in Chrome, Edge, and Safari. Audio is processed by your browser; SmartPreach only receives the transcribed text.</p>
        <p>Tap the microphone next to the search bar, speak a reference like &ldquo;John chapter three verse sixteen&rdquo;, and SmartPreach will normalize it for you.</p>
        <div className="flex justify-end gap-2 pt-1">
          <button onClick={() => setShowVoice(false)} className="h-8 px-3 rounded-lg border border-slate-200 dark:border-zinc-700 text-xs font-medium cursor-pointer">Close</button>
          <button
            onClick={() => {
              setShowVoice(false)
              router.push('/')
              setTimeout(() => document.getElementById('verse-search')?.focus(), 400)
            }}
            className="h-8 px-3 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-medium cursor-pointer"
          >
            Go to search
          </button>
        </div>
      </InfoDialog>

      <InfoDialog open={showPrivacy} title="Privacy & Data" onClose={() => setShowPrivacy(false)}>
        <div>
          <p className="font-medium text-slate-800 dark:text-zinc-200 mb-1">Stored on this device</p>
          <ul className="list-disc pl-4 space-y-0.5">
            <li>Theme, font size, and recent searches</li>
            <li>Presentation session ID</li>
            <li>Downloaded offline Bible text (IndexedDB)</li>
          </ul>
        </div>
        <div>
          <p className="font-medium text-slate-800 dark:text-zinc-200 mb-1">Stored in the app database</p>
          <p>Verse history, favorites, playlists, sermon outlines, and aggregate analytics are stored in the app&apos;s Turso database.</p>
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <button onClick={() => setShowPrivacy(false)} className="h-8 px-3 rounded-lg border border-slate-200 dark:border-zinc-700 text-xs font-medium cursor-pointer">Close</button>
          <button
            onClick={() => { setShowPrivacy(false); setShowClearConfirm(true) }}
            className="h-8 px-3 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium cursor-pointer"
          >
            Clear local data
          </button>
        </div>
      </InfoDialog>

      <InfoDialog open={showAbout} title="About SmartPreach" onClose={() => setShowAbout(false)}>
        <p className="font-medium text-slate-800 dark:text-zinc-200">SmartPreach v0.1.0</p>
        <p>Instant Bible verses for church preaching. Search by reference or keyword, present verses fullscreen, and keep your favorite passages close at hand.</p>
        <div className="flex flex-wrap gap-2 pt-1">
          <a href="https://github.com/jobelGolde12/smartpreach_repo" target="_blank" rel="noopener noreferrer" className="h-8 inline-flex items-center px-3 rounded-lg border border-slate-200 dark:border-zinc-700 text-xs font-medium">View source</a>
          <button onClick={() => { setShowAbout(false); setShowShortcuts(true) }} className="h-8 px-3 rounded-lg border border-slate-200 dark:border-zinc-700 text-xs font-medium cursor-pointer">Keyboard shortcuts</button>
          <button onClick={() => setShowAbout(false)} className="h-8 px-3 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-medium cursor-pointer">Close</button>
        </div>
      </InfoDialog>

      <ConfirmDialog
        open={showClearConfirm}
        title="Clear all local data?"
        message="This will remove cached verses, downloaded offline Bible text, favorites shown from this device, preferences, and settings. This cannot be undone."
        confirmLabel={clearing ? 'Clearing…' : 'Clear Data'}
        variant="danger"
        onConfirm={() => { if (!clearing) void handleClearData() }}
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
