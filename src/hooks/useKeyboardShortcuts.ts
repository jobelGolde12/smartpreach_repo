'use client'
import { useEffect } from 'react'

export type Shortcut = { combo: string; description: string; action: () => void }

function matches(e: KeyboardEvent, combo: string): boolean {
  const parts = combo.toLowerCase().split('+')
  const key = parts.pop()!
  const needCtrl = parts.includes('ctrl') || parts.includes('cmd')
  const needShift = parts.includes('shift')
  const needAlt = parts.includes('alt')
  if (needCtrl && !(e.ctrlKey || e.metaKey)) return false
  if (needShift && !e.shiftKey) return false
  if (needAlt && !e.altKey) return false
  // single char or named
  if (key === '/') return e.key === '/'
  if (key === '?') return e.key === '?'
  if (key === 'escape') return e.key === 'Escape'
  return e.key.toLowerCase() === key
}

export function useKeyboardShortcuts(shortcuts: Shortcut[]) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const el = document.activeElement as HTMLElement | null
      const isTyping = el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)
      // Don't hijack when typing unless combo has modifier
      for (const s of shortcuts) {
        const hasMod = s.combo.includes('+')
        if (isTyping && !hasMod) continue
        if (matches(e, s.combo)) {
          e.preventDefault()
          s.action()
          break
        }
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [shortcuts])
}
