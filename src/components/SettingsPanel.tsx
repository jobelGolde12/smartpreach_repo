'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  BookOpen,
  ChevronRight,
  HardDrive,
  Monitor,
  Moon,
  Palette,
  SlidersHorizontal,
  Sun,
  Type,
  type LucideIcon,
} from 'lucide-react'
import { useTheme, type Theme } from '@/components/ThemeProvider'
import { usePreferences } from '@/components/PreferencesProvider'
import ConfirmDialog from '@/components/ConfirmDialog'
import OfflineDownloadPanel from '@/components/OfflineDownloadPanel'
import SegmentedControl from '@/components/settings/SegmentedControl'
import TypographyControls from '@/components/settings/TypographyControls'

function PanelHeading({ icon: Icon, title }: { icon: LucideIcon; title: string }) {
  return (
    <div className="mb-2 flex items-center gap-1.5 px-1">
      <Icon className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
      <h2 className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-zinc-400">
        {title}
      </h2>
    </div>
  )
}

export default function SettingsPanel() {
  const router = useRouter()
  const { theme, setTheme } = useTheme()
  const { preferences, setPreferences } = usePreferences()
  const [showClearConfirm, setShowClearConfirm] = useState(false)

  const displayTheme: Theme = theme
  const themeDescription =
    displayTheme === 'system'
      ? 'Following your device setting'
      : displayTheme === 'dark'
        ? 'Dark mode is active'
        : 'Light mode is active'

  const handleClearData = () => {
    localStorage.clear()
    setShowClearConfirm(false)
    router.push('/')
  }

  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar">
      <div className="space-y-5 p-3">
        <section>
          <PanelHeading icon={Palette} title="Appearance" />
          <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
            <SegmentedControl<Theme>
              label="Theme"
              value={displayTheme}
              onChange={setTheme}
              showLabels={false}
              options={[
                { value: 'light', label: 'Light', icon: Sun },
                { value: 'dark', label: 'Dark', icon: Moon },
                { value: 'system', label: 'System', icon: Monitor },
              ]}
            />
            <p className="mt-2 text-[11px] text-slate-400 dark:text-zinc-500">
              {themeDescription}
            </p>
          </div>
        </section>

        <section>
          <PanelHeading icon={Type} title="Reading" />
          <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
            <TypographyControls
              compact
              fontSize={preferences.fontSize}
              fontFamily={preferences.fontFamily}
              onFontSizeChange={(fontSize) => setPreferences({ fontSize })}
              onFontFamilyChange={(fontFamily) => setPreferences({ fontFamily })}
            />
          </div>
        </section>

        <section>
          <PanelHeading icon={HardDrive} title="Offline Bible" />
          <OfflineDownloadPanel />
        </section>

        <section>
          <div className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
            <Link
              href="/settings"
              className="group flex items-center gap-2.5 px-3 py-2.5 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:text-zinc-200 dark:hover:bg-zinc-800/50"
            >
              <SlidersHorizontal
                className="h-3.5 w-3.5 shrink-0 text-slate-500 dark:text-zinc-400"
                aria-hidden="true"
              />
              <span className="flex-1">Open full settings</span>
              <ChevronRight
                className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
            <button
              type="button"
              onClick={() => setShowClearConfirm(true)}
              className="group flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-[13px] font-medium text-red-600 transition-colors hover:bg-red-50 cursor-pointer dark:text-red-400 dark:hover:bg-red-950/20"
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0 text-red-500" aria-hidden="true" />
              <span className="flex-1">Clear local data</span>
            </button>
          </div>
          <p className="mt-2 px-1 text-[11px] leading-relaxed text-slate-400 dark:text-zinc-500">
            Changes save automatically on this device.
          </p>
        </section>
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
    </div>
  )
}
