'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, useMotionValueEvent, useScroll } from 'motion/react'
import * as m from 'motion/react-m'
import { BookOpen, Menu, X } from 'lucide-react'
import styles from './chrome.module.css'
import page from './welcome.module.css'

const LINKS = [
  { id: 'ask', label: 'Try it' },
  { id: 'pulpit-to-screen', label: 'How it works' },
  { id: 'church', label: 'For the church' },
  { id: 'prepare', label: 'Before Sunday' },
]

export default function WelcomeNavbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<string | null>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const { scrollY, scrollYProgress } = useScroll()

  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 8))

  // The active link is the linked section crossing the middle of the viewport.
  useEffect(() => {
    const visible = new Set<string>()
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target.id)
        else visible.delete(entry.target.id)
      }
      setActive(LINKS.find((link) => visible.has(link.id))?.id ?? null)
    }, { rootMargin: '-45% 0px -50% 0px' })
    for (const link of LINKS) {
      const section = document.getElementById(link.id)
      if (section) observer.observe(section)
    }
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      toggleRef.current?.focus()
    }
    const wide = window.matchMedia('(min-width: 48rem)')
    const onWide = () => { if (wide.matches) setOpen(false) }
    window.addEventListener('keydown', onKey)
    wide.addEventListener('change', onWide)
    return () => {
      window.removeEventListener('keydown', onKey)
      wide.removeEventListener('change', onWide)
    }
  }, [open])

  const links = LINKS.map((link) => (
    <a
      key={link.id}
      href={`#${link.id}`}
      aria-current={active === link.id ? 'true' : undefined}
      onClick={() => setOpen(false)}
    >
      {link.label}
    </a>
  ))

  return (
    <header className={styles.header} data-raised={scrolled || open}>
      <div className={styles.bar}>
        <span className={styles.brand}>
          <span className={styles.mark}>
            <BookOpen size={16} aria-hidden="true" />
          </span>
          SmartPreach
        </span>
        <nav className={styles.nav} aria-label="Welcome sections">{links}</nav>
        <div className={styles.actions}>
          <Link href="/" className={`${page.primary} ${styles.open}`}>
            Open <span className={styles.wide}>SmartPreach</span><span className={styles.narrow}>app</span>
          </Link>
          <button
            ref={toggleRef}
            type="button"
            className={styles.toggle}
            aria-expanded={open}
            aria-controls="welcome-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>
      <div id="welcome-menu">
        <AnimatePresence>
          {open && (
            <m.nav
              className={styles.menu}
              aria-label="Welcome menu"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              {links}
            </m.nav>
          )}
        </AnimatePresence>
      </div>
      <m.div className={styles.progress} style={{ scaleX: scrollYProgress }} aria-hidden="true" />
    </header>
  )
}
