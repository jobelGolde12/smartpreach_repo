'use client'

import { useEffect, useRef, useState } from 'react'
import { Search } from 'lucide-react'
import { VERSES } from './verses'
import styles from './welcome.module.css'

const QUERY = 'John 3:16'
const STEPS = [
  { title: 'Type it, or say it', body: 'Press / to jump to search. A reference or a theme word is enough.' },
  { title: 'It appears in front of you', body: 'The verse opens large on your own screen. Arrow keys move to the verse before or after.' },
  { title: 'The second screen follows', body: 'Start a presentation session from the menu and open its display link. Each verse you pick shows up there.' },
  { title: 'Fill the wall', body: 'Press F on the display for fullscreen, and plus or minus to size the text for the back row.' },
]
/** Scroll progress (0 to 1) at which each step begins. */
const STARTS = [0, 0.22, 0.46, 0.72]
const PINNED_QUERY = '(min-width: 64rem) and (min-height: 44rem) and (prefers-reduced-motion: no-preference)'

const clamp = (n: number) => Math.min(1, Math.max(0, n))

function Screen({ shown, filled }: { shown: boolean; filled?: boolean }) {
  return (
    <div className={filled ? `${styles.screen} ${styles.filled}` : styles.screen}>
      {shown ? (
        <div className={styles.screenBody}>
          <p className={styles.reference}>{QUERY}</p>
          <blockquote className={styles.verse}>&ldquo;{VERSES[QUERY]}&rdquo;</blockquote>
        </div>
      ) : (
        <p className={styles.waiting}>Waiting for controller…</p>
      )}
    </div>
  )
}

function Controller({ typed, shown }: { typed: string; shown: boolean }) {
  return (
    <div className={styles.phone}>
      <div className={styles.field}>
        <Search size={14} aria-hidden="true" />
        <span>{typed}</span>
        {!shown && <i className={styles.caret} />}
      </div>
      {shown ? (
        <>
          <p className={styles.reference}>{QUERY}</p>
          <p className={styles.phoneVerse}>{VERSES[QUERY]}</p>
        </>
      ) : (
        <p className={styles.phoneHint}>John 3:16 or grace</p>
      )}
    </div>
  )
}

export default function PulpitToScreen() {
  const trackRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const roomRef = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)
  const [chars, setChars] = useState(0)

  useEffect(() => {
    const track = trackRef.current
    const stage = stageRef.current
    const room = roomRef.current
    if (!track || !stage || !room) return
    const media = window.matchMedia(PINNED_QUERY)
    let frame = 0

    const update = () => {
      frame = 0
      if (!media.matches) return
      const rect = track.getBoundingClientRect()
      const p = clamp(-rect.top / Math.max(1, rect.height - window.innerHeight))
      setStep(STARTS.reduce((current, start, i) => (p >= start ? i : current), 0))
      setChars(Math.round(clamp(p / 0.18) * QUERY.length))

      // The wall starts over the room screen and scales up to fill the stage.
      const outer = stage.getBoundingClientRect()
      const inner = room.getBoundingClientRect()
      const t = clamp((p - STARTS[3]) / 0.16)
      const from = inner.width / outer.width
      const dx = inner.left + inner.width / 2 - (outer.left + outer.width / 2)
      const dy = inner.top + inner.height / 2 - (outer.top + outer.height / 2)
      stage.style.setProperty('--x', `${dx * (1 - t)}px`)
      stage.style.setProperty('--y', `${dy * (1 - t)}px`)
      stage.style.setProperty('--scale', `${from + (1 - from) * t}`)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    // Listen to scroll only while the sequence is on screen.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) window.addEventListener('scroll', schedule, { passive: true })
      else window.removeEventListener('scroll', schedule)
      schedule()
    })
    observer.observe(track)
    window.addEventListener('resize', schedule)
    media.addEventListener('change', schedule)

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      media.removeEventListener('change', schedule)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <section id="pulpit-to-screen" aria-label="From your hand to the room" className={styles.pulpit}>
      {/* Wide screens with motion allowed: one pinned stage driven by scroll. */}
      <div ref={trackRef} className={styles.track}>
        <div ref={stageRef} className={styles.stage}>
          <div className={styles.stageCopy}>
            <h2 className={styles.h2}>From your hand to the room</h2>
            <ol className={styles.steps}>
              {STEPS.map((item, i) => (
                <li key={item.title} aria-current={i === step ? 'step' : undefined}>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className={styles.stageVisual} aria-hidden="true">
            <div ref={roomRef} className={styles.room}>
              <Screen shown={step >= 2} />
            </div>
            <Controller typed={QUERY.slice(0, chars)} shown={step >= 1} />
          </div>
          <div className={styles.wall} data-open={step === 3} aria-hidden="true">
            <p className={styles.reference}>{QUERY}</p>
            <blockquote className={styles.verse}>&ldquo;{VERSES[QUERY]}&rdquo;</blockquote>
          </div>
        </div>
      </div>

      {/* Phones, short windows and reduced motion: the same four steps, still. */}
      <div className={styles.stacked}>
        <h2 className={styles.h2}>From your hand to the room</h2>
        <ol>
          {STEPS.map((item, i) => (
            <li key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
              <div aria-hidden="true">
                {i < 2 ? <Controller typed={QUERY} shown={i === 1} /> : <Screen shown filled={i === 3} />}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
