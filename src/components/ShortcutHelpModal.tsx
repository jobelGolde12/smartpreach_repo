'use client'
import { X } from 'lucide-react'
const SHORTCUTS = [
  { keys: '/', desc: 'Focus search' },
  { keys: 'Ctrl + K', desc: 'Focus search' },
  { keys: '→ / j', desc: 'Next verse' },
  { keys: '← / k', desc: 'Previous verse' },
  { keys: 'F', desc: 'Toggle fullscreen' },
  { keys: 'Esc', desc: 'Close modal / fullscreen' },
  { keys: '?', desc: 'Show this help' },
  { keys: '] / n', desc: 'Next in playlist' },
  { keys: '[ / p', desc: 'Previous in playlist' },
]
export default function ShortcutHelpModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40" onClick={onClose} />
      <div className="relative bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 w-full max-w-md p-5 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Keyboard Shortcuts</h2>
          <button onClick={onClose} className="w-7 h-7 rounded-md hover:bg-slate-100 dark:hover:bg-zinc-800 flex items-center justify-center cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
        <div className="space-y-2">
          {SHORTCUTS.map(s => (
            <div key={s.keys} className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-zinc-800 last:border-0">
              <span className="text-xs text-slate-600 dark:text-zinc-400">{s.desc}</span>
              <kbd className="px-2 py-1 rounded bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-xs font-mono text-slate-700 dark:text-zinc-200">{s.keys}</kbd>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-500 dark:text-zinc-400 mt-4">Shortcuts are disabled while typing in an input.</p>
      </div>
    </div>
  )
}
