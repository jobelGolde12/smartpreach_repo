'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { BookOpen, ChevronLeft, ChevronRight, X, type LucideIcon } from 'lucide-react'

export interface SettingsNavItem {
  id: string
  label: string
  description: string
  icon: LucideIcon
}

const COLLAPSED_STORAGE_KEY = 'settingsSidebarCollapsed'

export default function SettingsSidebar({
  items,
  activeSection,
  isMobileOpen = false,
  onCloseMobile,
}: {
  items: SettingsNavItem[]
  activeSection: string
  isMobileOpen?: boolean
  onCloseMobile?: () => void
}) {
  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        setCollapsed(localStorage.getItem(COLLAPSED_STORAGE_KEY) === '1')
      } catch {
        // Storage may be unavailable in private browsing contexts.
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  useEffect(() => {
    if (!isMobileOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseMobile?.()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isMobileOpen, onCloseMobile])

  const toggleCollapsed = () => {
    setCollapsed((previous) => {
      const next = !previous
      try {
        localStorage.setItem(COLLAPSED_STORAGE_KEY, next ? '1' : '0')
      } catch {
        // Storage may be unavailable in private browsing contexts.
      }
      return next
    })
  }

  return (
    <>
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/30 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        id="settings-section-sidebar"
        aria-label="Settings sections"
        className={`fixed left-0 top-0 z-50 flex h-screen max-h-screen w-[85vw] max-w-[320px] shrink-0 -translate-x-full flex-col overflow-hidden border-r border-slate-200 bg-white pb-[88px] transition-[width,transform] duration-200 dark:border-zinc-800 dark:bg-zinc-900 lg:sticky lg:top-0 lg:z-40 lg:h-screen lg:max-h-screen lg:max-w-none lg:translate-x-0 lg:self-start lg:pb-0 ${
          collapsed ? 'lg:w-14' : 'lg:w-[clamp(15rem,20vw,20rem)]'
        } ${isMobileOpen ? 'translate-x-0' : ''}`}
      >
        <div className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-slate-100 px-3 dark:border-zinc-800">
          <Link
            href="/"
            onClick={onCloseMobile}
            className={`flex min-w-0 items-center gap-2.5 rounded-lg px-1 py-1 transition-colors hover:bg-slate-50 dark:hover:bg-zinc-800/60 ${
              collapsed ? 'lg:hidden' : ''
            }`}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900 dark:bg-white">
              <BookOpen className="h-4 w-4 text-white dark:text-slate-900" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-semibold tracking-tight text-slate-900 dark:text-white">
                SmartPreach
              </span>
              <span className="block truncate text-[10px] leading-tight text-slate-400 dark:text-zinc-500">
                Settings
              </span>
            </span>
          </Link>

          <div className={`flex items-center gap-1 ${collapsed ? 'lg:mx-auto' : ''}`}>
            <button
              type="button"
              onClick={toggleCollapsed}
              className={`h-7 w-7 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white ${
                collapsed ? 'hidden' : 'hidden lg:inline-flex'
              }`}
              aria-label="Collapse settings sidebar"
              aria-expanded={!collapsed}
              title="Collapse settings sidebar"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={toggleCollapsed}
              className={`h-7 w-7 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white ${
                collapsed ? 'hidden lg:inline-flex' : 'hidden'
              }`}
              aria-label="Expand settings sidebar"
              aria-expanded={!collapsed}
              title="Expand settings sidebar"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onCloseMobile}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white lg:hidden"
              aria-label="Close settings navigation"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <nav
          aria-label="Settings sections"
          className={`min-h-0 flex-1 overflow-y-auto overscroll-contain custom-scrollbar p-2 ${
            collapsed ? 'lg:hidden' : ''
          }`}
        >
          <p className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-zinc-500">
            On this page
          </p>
          <div className="space-y-0.5">
            {items.map((item) => {
              const Icon = item.icon
              const active = activeSection === item.id
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={onCloseMobile}
                  aria-current={active ? 'true' : undefined}
                  className={`group flex min-w-0 items-center gap-3 rounded-lg px-3 py-2.5 transition-colors ${
                    active
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active
                        ? 'text-white dark:text-slate-900'
                        : 'text-slate-500 dark:text-zinc-400'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium leading-none">
                      {item.label}
                    </span>
                    <span
                      className={`mt-1 block truncate text-[11px] leading-tight ${
                        active
                          ? 'text-slate-300 dark:text-zinc-600'
                          : 'text-slate-500 dark:text-zinc-400'
                      }`}
                    >
                      {item.description}
                    </span>
                  </span>
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full transition-colors ${
                      active ? 'bg-emerald-500' : 'bg-transparent'
                    }`}
                    aria-hidden="true"
                  />
                </a>
              )
            })}
          </div>
        </nav>

        <nav
          aria-label="Settings sections"
          className={`min-h-0 flex-1 flex-col items-center gap-1 overflow-y-auto overscroll-contain custom-scrollbar py-3 ${
            collapsed ? 'hidden lg:flex' : 'hidden'
          }`}
        >
          {items.map((item) => {
            const Icon = item.icon
            const active = activeSection === item.id
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={active ? 'true' : undefined}
                aria-label={item.label}
                title={item.label}
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </a>
            )
          })}
        </nav>

        <div
          className={`shrink-0 border-t border-slate-100 p-3 dark:border-zinc-800 ${
            collapsed ? 'lg:hidden' : ''
          }`}
        >
          <p className="px-1 text-[11px] leading-relaxed text-slate-400 dark:text-zinc-500">
            Changes apply instantly and are saved on this device.
          </p>
        </div>
      </aside>
    </>
  )
}
