'use client'

import { useState, useEffect } from 'react'
import { ArrowLeft, Palette, Bell, Shield, User, Type, Volume2 } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTheme } from '@/components/ThemeProvider'
import { usePreferences } from '@/components/PreferencesProvider'
import MobileBottomNavigation from '@/components/MobileBottomNavigation'

type SettingsSection = 'appearance' | 'audio' | 'notifications' | 'privacy' | 'account'
type Theme = 'light' | 'dark' | 'system'

export default function Settings() {
  const router = useRouter()
  const { preferences, setPreferences } = usePreferences()
  const [activeSection, setActiveSection] = useState<SettingsSection>('appearance')
  const [fontSize, setFontSize] = useState(preferences.fontSize)
  const [volume, setVolume] = useState(75)
  const [notifications, setNotifications] = useState(true)
  const [emailNotifications, setEmailNotifications] = useState(false)
  const { theme, setTheme } = useTheme()

  useEffect(() => {
    setFontSize(preferences.fontSize)
  }, [preferences.fontSize])

  if (theme === undefined) return null

  const sidebarItems = [
    { id: 'appearance' as SettingsSection, icon: Palette, label: 'Appearance' },
    { id: 'audio' as SettingsSection, icon: Volume2, label: 'Audio' },
    { id: 'notifications' as SettingsSection, icon: Bell, label: 'Notifications' },
    { id: 'privacy' as SettingsSection, icon: Shield, label: 'Privacy' },
    { id: 'account' as SettingsSection, icon: User, label: 'Account' },
  ]

  const Card = ({ children, title }: { children: React.ReactNode; title: string }) => (
    <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 p-5 sm:p-6">
      <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">{title}</h3>
      {children}
    </div>
  )

  const renderContent = () => {
    switch (activeSection) {
      case 'appearance':
        return (
          <div className="space-y-4">
            <Card title="Font Size">
              <div className="grid grid-cols-3 gap-2">
                {['small', 'medium', 'large'].map((size) => (
                  <button
                    key={size}
                    onClick={() => {
                      setFontSize(size)
                      setPreferences({ fontSize: size })
                    }}
                    className={`h-10 rounded-lg text-sm font-medium border transition-colors cursor-pointer ${fontSize === size ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white' : 'bg-white dark:bg-zinc-800 border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-700'}`}
                  >
                    {size.charAt(0).toUpperCase() + size.slice(1)}
                  </button>
                ))}
              </div>
            </Card>

            <Card title="Theme">
              <div className="grid grid-cols-3 gap-2">
                {(['light', 'dark', 'system'] as Theme[]).map((t) => {
                  const Icon = t === 'light' ? Type : t === 'dark' ? Volume2 : Palette
                  const active = theme === t
                  return (
                    <button
                      key={t}
                      onClick={() => setTheme(t)}
                      className={`flex flex-col items-center gap-2 py-4 rounded-xl border transition-colors cursor-pointer ${active ? 'bg-slate-900 dark:bg-white border-slate-900 dark:border-white text-white dark:text-slate-900' : 'bg-slate-50 dark:bg-zinc-800 border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-400 hover:bg-white dark:hover:bg-zinc-700'}`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="text-xs font-medium capitalize">{t}</span>
                    </button>
                  )
                })}
              </div>
            </Card>
          </div>
        )

      case 'audio':
        return (
          <div className="space-y-4">
            <Card title="Master Volume">
              <input
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-200 dark:bg-zinc-700 rounded-full appearance-none cursor-pointer accent-slate-900 dark:accent-white"
              />
              <div className="flex justify-between items-center mt-3 text-xs">
                <span className="text-slate-500 dark:text-zinc-400">Quiet</span>
                <span className="text-sm font-semibold text-slate-900 dark:text-white">{volume}%</span>
                <span className="text-slate-500 dark:text-zinc-400">Loud</span>
              </div>
            </Card>
          </div>
        )

      case 'notifications':
        return (
          <div className="space-y-4">
            <Card title="Notification Preferences">
              <div className="space-y-3">
                {[
                  { label: 'Push Notifications', desc: 'Receive notifications on your device', value: notifications, setter: setNotifications },
                  { label: 'Email Notifications', desc: 'Receive updates via email', value: emailNotifications, setter: setEmailNotifications },
                ].map((item) => (
                  <label key={item.label} className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800/50 cursor-pointer">
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">{item.label}</p>
                      <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">{item.desc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => item.setter(!item.value)}
                      className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${item.value ? 'bg-slate-900 dark:bg-white' : 'bg-slate-300 dark:bg-zinc-600'}`}
                      aria-pressed={item.value}
                    >
                      <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white dark:bg-zinc-900 rounded-full shadow-sm transition-transform ${item.value ? 'translate-x-5' : ''}`} />
                    </button>
                  </label>
                ))}
              </div>
            </Card>
          </div>
        )

      case 'privacy':
        return (
          <div className="space-y-4">
            <Card title="Data & Privacy">
              <p className="text-sm leading-relaxed text-slate-600 dark:text-zinc-400 mb-4">Manage your personal data and privacy settings.</p>
              <div className="space-y-2">
                <button className="w-full h-10 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700 text-sm font-medium text-slate-700 dark:text-zinc-200 transition-colors cursor-pointer">
                  Download My Data
                </button>
                <button className="w-full h-10 rounded-lg bg-red-50 dark:bg-red-950/30 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 text-sm font-medium transition-colors cursor-pointer">
                  Delete Account
                </button>
              </div>
            </Card>
          </div>
        )

      case 'account':
        return (
          <div className="space-y-4">
            <Card title="Profile">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-full bg-slate-900 dark:bg-white flex items-center justify-center">
                  <User className="w-6 h-6 text-white dark:text-slate-900" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">User Name</p>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">user@example.com</p>
                </div>
              </div>
              <div className="space-y-2">
                <button className="w-full h-10 rounded-lg bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-zinc-100 text-white dark:text-slate-900 text-sm font-medium transition-colors cursor-pointer">
                  Edit Profile
                </button>
                <button className="w-full h-10 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-700 text-sm font-medium text-slate-700 dark:text-zinc-200 transition-colors cursor-pointer">
                  Change Password
                </button>
              </div>
            </Card>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <>
      <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0a0a0f] flex flex-col">
        <header className="h-14 bg-white dark:bg-zinc-900 border-b border-slate-200 dark:border-zinc-800 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-10 shrink-0">
          <Link href="/" className="w-9 h-9 inline-flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-400 transition-colors cursor-pointer shrink-0" aria-label="Back to home">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <h1 className="text-sm font-semibold tracking-tight text-slate-900 dark:text-white truncate px-2">Settings</h1>
          <div className="w-9 shrink-0" />
        </header>

        <div className="flex-1 flex max-w-6xl mx-auto w-full min-w-0">
          <aside className="w-[200px] shrink-0 p-4 hidden lg:block">
            <nav className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 p-2 sticky top-[72px]">
              <ul className="space-y-1">
                {sidebarItems.map((item) => (
                  <li key={item.id}>
                    <button
                      onClick={() => setActiveSection(item.id)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${activeSection === item.id ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900' : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800 hover:text-slate-900 dark:hover:text-white'}`}
                    >
                      <item.icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 pb-[96px] lg:pb-6 overflow-x-hidden">
            <div className="max-w-[640px] mx-auto w-full">
              <div className="lg:hidden mb-4">
                <label htmlFor="settings-section" className="sr-only">Settings section</label>
                <select
                  id="settings-section"
                  value={activeSection}
                  onChange={(e) => setActiveSection(e.target.value as SettingsSection)}
                  className="w-full h-11 px-3 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-xl text-sm font-medium text-slate-900 dark:text-white outline-none focus:border-slate-300 dark:focus:border-zinc-600"
                >
                  {sidebarItems.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
              {renderContent()}
            </div>
          </main>
        </div>
      </div>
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
