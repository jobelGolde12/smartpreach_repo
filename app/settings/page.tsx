'use client'

import { useEffect, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  Bell,
  BellOff,
  BookOpen,
  Check,
  ChevronRight,
  Globe2,
  HardDrive,
  Info,
  Keyboard,
  Menu,
  Mic,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  Shield,
  Sun,
  Type,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useTheme, type Theme } from '@/components/ThemeProvider'
import { usePreferences } from '@/components/PreferencesProvider'
import SettingsSidebar from '@/components/settings/SettingsSidebar'
import MobileBottomNavigation from '@/components/MobileBottomNavigation'
import ConfirmDialog from '@/components/ConfirmDialog'
import OfflineDownloadPanel from '@/components/OfflineDownloadPanel'
import ShortcutHelpModal from '@/components/ShortcutHelpModal'
import { useToast } from '@/components/Toast'
import SegmentedControl from '@/components/settings/SegmentedControl'
import TypographyControls from '@/components/settings/TypographyControls'
import { useRovingRadio } from '@/components/settings/rovingRadio'
import {
  refreshNotificationPermission,
  useNotificationPermission,
} from '@/components/settings/useNotificationPermission'
import { clearOfflineBible } from '@/lib/offlineBible'
import { TRANSLATIONS, getTranslation } from '@/lib/translations'
import { useModalDialog } from '@/hooks/useModalDialog'

const SECTION_IDS = [
  'appearance',
  'reading',
  'bible',
  'notifications',
  'offline',
  'more',
] as const

const SECTION_NAV: {
  id: (typeof SECTION_IDS)[number]
  label: string
  description: string
  icon: LucideIcon
}[] = [
  { id: 'appearance', label: 'Appearance', description: 'Theme, type & display', icon: Palette },
  { id: 'reading', label: 'Reading', description: 'Verse text size and style', icon: Type },
  { id: 'bible', label: 'Bible', description: 'Default translation', icon: BookOpen },
  { id: 'notifications', label: 'Notifications', description: 'Presentation reminders', icon: Bell },
  { id: 'offline', label: 'Offline', description: 'Scripture without a connection', icon: HardDrive },
  { id: 'more', label: 'Help & data', description: 'Shortcuts, privacy & storage', icon: Info },
]

function useActiveSection() {
  const [active, setActive] = useState<string>(SECTION_IDS[0])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-88px 0px -55% 0px', threshold: 0 },
    )

    for (const id of SECTION_IDS) {
      const element = document.getElementById(id)
      if (element) observer.observe(element)
    }

    return () => observer.disconnect()
  }, [])

  return active
}

function SettingsSection({
  id,
  icon: Icon,
  title,
  description,
  index,
  children,
}: {
  id: string
  icon: LucideIcon
  title: string
  description?: string
  index: number
  children: ReactNode
}) {
  return (
    <section
      id={id}
      className="settings-section scroll-mt-32 lg:scroll-mt-24"
      style={{ animationDelay: `${Math.min(index, 6) * 45}ms` }}
    >
      <div className="mb-2 flex items-start gap-2 px-1">
        <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
        <div className="min-w-0">
          <h2 className="text-[11px] font-semibold uppercase tracking-widest text-slate-500 dark:text-zinc-400">
            {title}
          </h2>
          {description && (
            <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400 dark:text-zinc-500">
              {description}
            </p>
          )}
        </div>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-zinc-800 dark:bg-zinc-900 sm:p-5">
        {children}
      </div>
    </section>
  )
}

function ToggleSwitch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean
  onChange: () => void
  label: string
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-zinc-700'
      }`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ease-out ${
          checked ? 'translate-x-[22px]' : 'translate-x-0.5'
        }`}
      />
    </button>
  )
}

function ActionRow({
  icon: Icon,
  title,
  description,
  onClick,
  destructive,
}: {
  icon: LucideIcon
  title: string
  description: string
  onClick: () => void
  destructive?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex w-full items-center gap-3.5 px-4 py-3.5 text-left transition-colors cursor-pointer ${
        destructive
          ? 'hover:bg-red-50 dark:hover:bg-red-950/20'
          : 'hover:bg-slate-50 dark:hover:bg-zinc-800/50'
      }`}
    >
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
          destructive
            ? 'bg-red-50 dark:bg-red-950/30'
            : 'bg-slate-100 dark:bg-zinc-800'
        }`}
      >
        <Icon
          className={`h-4 w-4 ${
            destructive ? 'text-red-500' : 'text-slate-500 dark:text-zinc-400'
          }`}
          aria-hidden="true"
        />
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={`block text-sm font-medium ${
            destructive
              ? 'text-red-600 dark:text-red-400'
              : 'text-slate-900 dark:text-white'
          }`}
        >
          {title}
        </span>
        <span className="mt-0.5 block text-xs leading-snug text-slate-500 line-clamp-2 dark:text-zinc-400">
          {description}
        </span>
      </span>
      <ChevronRight
        className={`h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 ${
          destructive ? 'text-red-400' : 'text-slate-400 dark:text-zinc-500'
        }`}
        aria-hidden="true"
      />
    </button>
  )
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
  children: ReactNode
}) {
  const panelRef = useModalDialog<HTMLDivElement>(open, onClose)

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-dialog-title"
    >
      <div
        className="settings-dialog-backdrop absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        tabIndex={-1}
        className="settings-dialog relative max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-2xl border border-slate-200 bg-white p-5 shadow-xl outline-none custom-scrollbar dark:border-zinc-800 dark:bg-zinc-900 sm:rounded-2xl"
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2
            id="settings-dialog-title"
            className="text-sm font-semibold text-slate-900 dark:text-white"
          >
            {title}
          </h2>
          <button
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-slate-100 cursor-pointer dark:hover:bg-zinc-800"
            aria-label="Close"
          >
            <X className="h-4 w-4 text-slate-500" />
          </button>
        </div>
        <div className="space-y-3 text-xs leading-relaxed text-slate-600 dark:text-zinc-400">
          {children}
        </div>
      </div>
    </div>
  )
}

export default function Settings() {
  const router = useRouter()
  const { theme, setTheme } = useTheme()
  const { preferences, setPreferences, resetPreferences } = usePreferences()
  const { toast } = useToast()
  const activeSection = useActiveSection()

  const [navOpen, setNavOpen] = useState(false)
  const [showClearConfirm, setShowClearConfirm] = useState(false)
  const [showShortcuts, setShowShortcuts] = useState(false)
  const [showVoice, setShowVoice] = useState(false)
  const [showPrivacy, setShowPrivacy] = useState(false)
  const [showAbout, setShowAbout] = useState(false)
  const [clearing, setClearing] = useState(false)
  const notificationPermission = useNotificationPermission()

  const displayTheme: Theme = theme
  const translation = getTranslation(preferences.defaultTranslation)
  const notificationsOn =
    preferences.notifications && notificationPermission === 'granted'

  const handleThemeChange = (next: Theme) => {
    setTheme(next)
  }

  const handleTranslationChange = (id: string) => {
    setPreferences({ defaultTranslation: id })
    try {
      localStorage.setItem('translation', id)
    } catch {
      // Ignore unavailable storage.
    }
    toast(`${getTranslation(id).name} is now your default translation`)
  }

  const translationRadio = useRovingRadio({
    options: TRANSLATIONS.map((item) => item.id),
    value: preferences.defaultTranslation,
    onChange: handleTranslationChange,
  })

  const handleNotificationsToggle = async () => {
    if (notificationsOn) {
      setPreferences({ notifications: false })
      toast('Notifications turned off', 'info')
      return
    }

    if (notificationPermission === 'unsupported') {
      toast('This browser does not support notifications', 'error')
      return
    }

    let permission = Notification.permission
    if (permission === 'default') {
      permission = await Notification.requestPermission()
    }
    refreshNotificationPermission()

    if (permission === 'granted') {
      setPreferences({ notifications: true })
      toast('Notifications enabled on this device')
    } else {
      setPreferences({ notifications: false })
      toast('Notifications are blocked. Allow them in your browser settings.', 'error')
    }
  }

  const handleTestNotification = () => {
    if (!('Notification' in window) || Notification.permission !== 'granted') {
      toast('Enable notifications first', 'error')
      return
    }
    try {
      new Notification('SmartPreach notifications are on', {
        body: 'You will see a short reminder before a presentation session starts.',
        icon: '/favicon.ico',
      })
      toast('Test notification sent')
    } catch {
      toast('Could not send a notification', 'error')
    }
  }

  const handleResetSettings = () => {
    resetPreferences()
    setTheme('system')
    try {
      localStorage.removeItem('translation')
    } catch {
      // Ignore unavailable storage.
    }
    toast('Settings restored to defaults', 'info')
  }

  const handleClearData = async () => {
    setClearing(true)
    try {
      localStorage.clear()
      await clearOfflineBible()
      if ('caches' in window) {
        const keys = await caches.keys()
        await Promise.all(
          keys
            .filter((key) => key.includes('smartpreach') || key.includes('bible'))
            .map((key) => caches.delete(key)),
        )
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

  return (
    <>
      <div className="flex min-h-screen bg-[#f8fafc] dark:bg-[#0a0a0f]">
        <SettingsSidebar
          items={SECTION_NAV}
          activeSection={activeSection}
          isMobileOpen={navOpen}
          onCloseMobile={() => setNavOpen(false)}
        />

        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white/90 px-4 backdrop-blur supports-[backdrop-filter]:bg-white/75 dark:border-zinc-800 dark:bg-zinc-900/90 dark:supports-[backdrop-filter]:bg-zinc-900/75 sm:px-6">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setNavOpen(true)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white lg:hidden"
                aria-label="Open navigation"
                aria-controls="settings-section-sidebar"
                aria-expanded={navOpen}
              >
                <Menu className="h-4 w-4" />
              </button>
              <Link
                href="/"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
                aria-label="Back to home"
                title="Back to home"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <h1 className="truncate px-2 text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
              Settings
            </h1>
            <button
              type="button"
              onClick={handleResetSettings}
              className="flex h-9 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white sm:px-3"
              aria-label="Reset all settings to defaults"
              title="Reset settings to defaults"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </header>

          <div className="mx-auto w-full max-w-4xl flex-1 px-4 pb-[104px] pt-5 sm:px-6 lg:px-8 lg:pb-12 lg:pt-8">
          <main className="min-w-0">
            <div className="mb-5 lg:mb-7">
              <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                Make SmartPreach yours
              </h2>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-500 dark:text-zinc-400">
                Pick how verses look and read, choose your Bible, and manage what is stored
                on this device. Every change saves automatically.
              </p>
            </div>

            <div className="sticky top-14 z-20 -mx-4 mb-3 border-b border-slate-200/70 bg-[#f8fafc]/90 px-4 py-2 backdrop-blur dark:border-zinc-800/70 dark:bg-[#0a0a0f]/90 sm:-mx-6 sm:px-6 lg:hidden">
              <div className="no-scrollbar flex snap-x gap-1.5 overflow-x-auto">
                {SECTION_NAV.map((item) => {
                  const Icon = item.icon
                  const active = activeSection === item.id
                  return (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      aria-current={active ? 'true' : undefined}
                      className={`flex shrink-0 snap-start items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                          : 'border-slate-200 bg-white text-slate-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300'
                      }`}
                    >
                      <Icon className="h-3 w-3" aria-hidden="true" />
                      {item.label}
                    </a>
                  )
                })}
              </div>
            </div>

            <div className="space-y-6 lg:space-y-7">
              <SettingsSection
                id="appearance"
                icon={Palette}
                title="Appearance"
                description="Choose the theme that suits your room and screen."
                index={0}
              >
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-white">
                      Theme
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                      {displayTheme === 'system'
                        ? 'Follows your device’s light or dark setting'
                        : displayTheme === 'dark'
                          ? 'Always use the dark interface'
                          : 'Always use the light interface'}
                    </p>
                  </div>
                  <div className="lg:w-64">
                    <SegmentedControl<Theme>
                      label="Theme"
                      value={displayTheme}
                      onChange={handleThemeChange}
                      options={[
                        { value: 'light', label: 'Light', icon: Sun },
                        { value: 'dark', label: 'Dark', icon: Moon },
                        { value: 'system', label: 'System', icon: Monitor },
                      ]}
                    />
                  </div>
                </div>
              </SettingsSection>

              <SettingsSection
                id="reading"
                icon={Type}
                title="Reading"
                description="Tune the verse text for comfortable reading on any screen."
                index={1}
              >
                <TypographyControls
                  fontSize={preferences.fontSize}
                  fontFamily={preferences.fontFamily}
                  translationAbbr={translation.abbr}
                  onFontSizeChange={(fontSize) => setPreferences({ fontSize })}
                  onFontFamilyChange={(fontFamily) => setPreferences({ fontFamily })}
                />
              </SettingsSection>

              <SettingsSection
                id="bible"
                icon={Globe2}
                title="Bible"
                description="The translation SmartPreach opens with."
                index={2}
              >
                <div
                  role="radiogroup"
                  aria-label="Default Bible translation"
                  className="grid grid-cols-1 gap-2 lg:grid-cols-2"
                >
                  {TRANSLATIONS.map((item, index) => {
                    const active = preferences.defaultTranslation === item.id
                    return (
                      <button
                        key={item.id}
                        ref={translationRadio.setRef(index)}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        tabIndex={translationRadio.tabIndexFor(index)}
                        onClick={() => handleTranslationChange(item.id)}
                        onKeyDown={translationRadio.onKeyDown}
                        className={`group relative flex items-start gap-3 rounded-xl border p-3 text-left transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-white ${
                          active
                            ? 'border-slate-900 bg-slate-50 shadow-sm dark:border-white dark:bg-zinc-800'
                            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-zinc-600 dark:hover:bg-zinc-800/60'
                        }`}
                      >
                        <span
                          className={`mt-0.5 inline-flex h-8 w-11 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold tracking-wide transition-colors ${
                            active
                              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                              : 'bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-300'
                          }`}
                        >
                          {item.abbr}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[13px] font-medium leading-snug text-slate-900 dark:text-white">
                            {item.name}
                          </span>
                          <span className="mt-0.5 block text-[11px] text-slate-500 dark:text-zinc-400">
                            {item.language.toUpperCase()} · {item.license}
                          </span>
                        </span>
                        <span
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full transition-all duration-200 ${
                            active
                              ? 'bg-emerald-500 text-white opacity-100'
                              : 'bg-slate-200 text-transparent opacity-0 dark:bg-zinc-700'
                          }`}
                          aria-hidden="true"
                        >
                          <Check className="h-2.5 w-2.5" />
                        </span>
                      </button>
                    )
                  })}
                </div>
                <p className="mt-3 text-[11px] leading-relaxed text-slate-400 dark:text-zinc-500">
                  This becomes your starting translation the next time you open SmartPreach.
                </p>
              </SettingsSection>

              <SettingsSection
                id="notifications"
                icon={Bell}
                title="Notifications"
                description="Presentation reminders on this device."
                index={3}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-white">
                      {notificationsOn ? 'Notifications are on' : 'Enable notifications'}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-zinc-400">
                      {notificationPermission === 'unsupported'
                        ? 'This browser does not support desktop notifications.'
                        : notificationPermission === 'denied'
                          ? 'Notifications are blocked for this site. Allow them in your browser settings to turn this on.'
                          : notificationsOn
                            ? 'You will get a short reminder before a presentation session starts.'
                            : 'Allow SmartPreach to send a reminder when a presentation session is about to start.'}
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={notificationsOn}
                    onChange={() => void handleNotificationsToggle()}
                    label="Enable notifications"
                    disabled={notificationPermission === 'unsupported'}
                  />
                </div>

                <div
                  className={`grid transition-all duration-300 ease-out ${
                    notificationsOn
                      ? 'mt-4 grid-rows-[1fr] opacity-100'
                      : 'mt-0 grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-zinc-800 dark:bg-zinc-800/40 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-[11px] leading-relaxed text-slate-500 dark:text-zinc-400">
                        Want to confirm it works? Send a test notification to this device.
                      </p>
                      <button
                        type="button"
                        onClick={handleTestNotification}
                        className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                      >
                        <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                        Send test
                      </button>
                    </div>
                  </div>
                </div>

                {notificationPermission === 'denied' && (
                  <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                    <BellOff className="h-3.5 w-3.5" aria-hidden="true" />
                    Blocked at the browser level
                  </p>
                )}
              </SettingsSection>

              <section
                id="offline"
                className="settings-section scroll-mt-32 lg:scroll-mt-24"
                style={{ animationDelay: '180ms' }}
              >
                <div className="mb-2 flex items-start gap-2 px-1">
                  <HardDrive
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <div>
                    <h2 className="text-[11px] font-semibold uppercase tracking-widest text-slate-500 dark:text-zinc-400">
                      Offline
                    </h2>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400 dark:text-zinc-500">
                      Keep Scripture available without a connection.
                    </p>
                  </div>
                </div>
                <OfflineDownloadPanel />
              </section>

              <SettingsSection
                id="more"
                icon={Info}
                title="Help & data"
                description="Shortcuts, storage details, and what powers SmartPreach."
                index={5}
              >
                <div className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 dark:divide-zinc-800 dark:border-zinc-800">
                  <ActionRow
                    icon={Keyboard}
                    title="Keyboard shortcuts"
                    description="Search, navigate verses, and open help"
                    onClick={() => setShowShortcuts(true)}
                  />
                  <ActionRow
                    icon={Mic}
                    title="Voice search"
                    description="How speech recognition works"
                    onClick={() => setShowVoice(true)}
                  />
                  <ActionRow
                    icon={Shield}
                    title="Privacy & data"
                    description="See what is stored on this device"
                    onClick={() => setShowPrivacy(true)}
                  />
                  <ActionRow
                    icon={Info}
                    title="About SmartPreach"
                    description="Version 0.1.0"
                    onClick={() => setShowAbout(true)}
                  />
                </div>
              </SettingsSection>

              <section
                className="settings-section"
                style={{ animationDelay: '270ms' }}
              >
                <h2 className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-widest text-red-500">
                  Danger zone
                </h2>
                <div className="overflow-hidden rounded-2xl border border-red-200 bg-white dark:border-red-900/30 dark:bg-zinc-900">
                  <ActionRow
                    icon={BookOpen}
                    title="Clear all local data"
                    description="Remove cached verses, preferences, and offline downloads"
                    onClick={() => setShowClearConfirm(true)}
                    destructive
                  />
                </div>
              </section>
            </div>
          </main>
          </div>
        </div>
      </div>

      <ShortcutHelpModal open={showShortcuts} onClose={() => setShowShortcuts(false)} />

      <InfoDialog open={showVoice} title="Voice Search" onClose={() => setShowVoice(false)}>
        <p>
          Voice search uses your browser&apos;s built-in speech recognition and works best in
          Chrome, Edge, and Safari. Audio is processed by your browser; SmartPreach only
          receives the transcribed text.
        </p>
        <p>
          Tap the microphone next to the search bar, speak a reference like &ldquo;John chapter
          three verse sixteen&rdquo;, and SmartPreach will normalize it for you.
        </p>
        <div className="flex justify-end gap-2 pt-1">
          <button
            onClick={() => setShowVoice(false)}
            className="h-8 rounded-lg border border-slate-200 px-3 text-xs font-medium cursor-pointer dark:border-zinc-700"
          >
            Close
          </button>
          <button
            onClick={() => {
              setShowVoice(false)
              router.push('/')
              setTimeout(() => document.getElementById('verse-search')?.focus(), 400)
            }}
            className="h-8 rounded-lg bg-slate-900 px-3 text-xs font-medium text-white cursor-pointer dark:bg-white dark:text-slate-900"
          >
            Go to search
          </button>
        </div>
      </InfoDialog>

      <InfoDialog open={showPrivacy} title="Privacy & Data" onClose={() => setShowPrivacy(false)}>
        <div>
          <p className="mb-1 font-medium text-slate-800 dark:text-zinc-200">
            Stored on this device
          </p>
          <ul className="list-disc space-y-0.5 pl-4">
            <li>Theme, verse font size and style, translation, notification choice</li>
            <li>Recent searches and presentation session ID</li>
            <li>Downloaded offline Bible text (IndexedDB)</li>
          </ul>
        </div>
        <div>
          <p className="mb-1 font-medium text-slate-800 dark:text-zinc-200">
            Stored in the app database
          </p>
          <p>
            Verse history, favorites, playlists, sermon outlines, and aggregate analytics are
            stored in the app&apos;s Turso database.
          </p>
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <button
            onClick={() => setShowPrivacy(false)}
            className="h-8 rounded-lg border border-slate-200 px-3 text-xs font-medium cursor-pointer dark:border-zinc-700"
          >
            Close
          </button>
          <button
            onClick={() => {
              setShowPrivacy(false)
              setShowClearConfirm(true)
            }}
            className="h-8 rounded-lg bg-red-600 px-3 text-xs font-medium text-white transition-colors hover:bg-red-700 cursor-pointer"
          >
            Clear local data
          </button>
        </div>
      </InfoDialog>

      <InfoDialog open={showAbout} title="About SmartPreach" onClose={() => setShowAbout(false)}>
        <p className="font-medium text-slate-800 dark:text-zinc-200">SmartPreach v0.1.0</p>
        <p>
          Instant Bible verses for church preaching. Search by reference or keyword, present
          verses fullscreen, and keep your favorite passages close at hand.
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <a
            href="https://github.com/jobelGolde12/smartpreach_repo"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 items-center rounded-lg border border-slate-200 px-3 text-xs font-medium dark:border-zinc-700"
          >
            View source
          </a>
          <button
            onClick={() => {
              setShowAbout(false)
              setShowShortcuts(true)
            }}
            className="h-8 rounded-lg border border-slate-200 px-3 text-xs font-medium cursor-pointer dark:border-zinc-700"
          >
            Keyboard shortcuts
          </button>
          <button
            onClick={() => setShowAbout(false)}
            className="h-8 rounded-lg bg-slate-900 px-3 text-xs font-medium text-white cursor-pointer dark:bg-white dark:text-slate-900"
          >
            Close
          </button>
        </div>
      </InfoDialog>

      <ConfirmDialog
        open={showClearConfirm}
        title="Clear all local data?"
        message="This will remove cached verses, downloaded offline Bible text, favorites shown from this device, preferences, and settings. This cannot be undone."
        confirmLabel={clearing ? 'Clearing…' : 'Clear Data'}
        variant="danger"
        onConfirm={() => {
          if (!clearing) void handleClearData()
        }}
        onCancel={() => setShowClearConfirm(false)}
      />

      <MobileBottomNavigation
        activeTab="settings"
        onTabChange={(tab) => {
          if (tab === 'home' || tab === 'bible' || tab === 'search' || tab === 'related') {
            router.push('/')
          }
        }}
        onSearchFocus={() => router.push('/')}
      />
    </>
  )
}
