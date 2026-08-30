'use client'
import { TRANSLATIONS } from '@/lib/translations'
import { useState } from 'react'

export default function TranslationSelector({ value, onChange, label }: { value: string; onChange: (v: string) => void; label?: string }) {
  const [showInfo, setShowInfo] = useState(false)
  const selected = TRANSLATIONS.find(t => t.id === value)
  return (
    <div className="relative">
      <label className="flex items-center gap-2 text-xs">
        {label && <span className="text-slate-600 dark:text-zinc-400">{label}</span>}
        <select value={value} onChange={e => onChange(e.target.value)} className="h-8 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-2 text-xs font-medium text-slate-700 dark:text-zinc-200 cursor-pointer">
          {TRANSLATIONS.map(t => <option key={t.id} value={t.id}>{t.abbr} – {t.name}</option>)}
        </select>
        {selected && (
          <button type="button" onClick={() => setShowInfo(!showInfo)} className="w-5 h-5 rounded-full bg-slate-100 dark:bg-zinc-700 text-[9px] font-bold text-slate-500 dark:text-zinc-400 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-zinc-600 transition-colors cursor-pointer" aria-label="Translation info" title={`${selected.name} — ${selected.license}`}>
            i
          </button>
        )}
      </label>
      {showInfo && selected && (
        <div className="absolute top-full left-0 mt-1 w-56 bg-white dark:bg-zinc-900 rounded-lg border border-slate-200 dark:border-zinc-700 shadow-lg p-3 z-50">
          <p className="text-xs font-semibold text-slate-900 dark:text-white">{selected.name}</p>
          <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">{selected.abbr} — {selected.language.toUpperCase()}</p>
          <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">License: {selected.license}</p>
          <p className="text-[11px] text-slate-400 dark:text-zinc-500 mt-2">Source: bible-api.com</p>
        </div>
      )}
    </div>
  )
}
