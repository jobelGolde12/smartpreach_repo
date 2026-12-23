'use client'

import { useEffect, useRef, useState } from 'react'
import { VERSES } from './verses'
import styles from './welcome.module.css'

const REFERENCE = 'John 14:27'
const TEXT = VERSES[REFERENCE]

/** KJV text from ./verses. `muted` is the decorative copy under the mask. */
function Passage({ muted }: { muted?: boolean }) {
  return (
    <div className={styles.frameBody} aria-hidden={muted ? 'true' : undefined}>
      <p className={styles.frameRef}>{REFERENCE}</p>
      <blockquote className={styles.frameVerse}>&ldquo;{TEXT}&rdquo;</blockquote>
    </div>
  )
}

/** Distance of the highlight from the pointer, as a share of the frame's larger side. */
const RADIUS = 0.55
const MIN_RADIUS = 200
const MAX_RADIUS = 680
/** Parallax of the passage, in pixels, at the edge of the frame. */
const DRIFT = 10

export default function VerseReveal() {
  const frameRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const frame = frameRef.current
    if (!frame) return
    // Reduced motion gets the verse outright from CSS; nothing to track.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let raf = 0
    let placed = false
    const s = { x: 0, y: 0, tx: 0, ty: 0, r: 0, tr: 0, o: 0, to: 0, px: 0, tpx: 0, py: 0, tpy: 0, w: 1, h: 1 }

    const write = () => {
      frame.style.setProperty('--mx', `${s.x.toFixed(1)}px`)
      frame.style.setProperty('--my', `${s.y.toFixed(1)}px`)
      frame.style.setProperty('--mr', `${s.r.toFixed(1)}px`)
      frame.style.setProperty('--mop', s.o.toFixed(3))
      frame.style.setProperty('--px', `${s.px.toFixed(2)}px`)
      frame.style.setProperty('--py', `${s.py.toFixed(2)}px`)
    }

    const radius = () => Math.min(MAX_RADIUS, Math.max(MIN_RADIUS, Math.max(s.w, s.h) * RADIUS))

    const tick = () => {
      raf = 0
      s.x += (s.tx - s.x) * 0.18
      s.y += (s.ty - s.y) * 0.18
      s.r += (s.tr - s.r) * 0.13
      s.o += (s.to - s.o) * 0.16
      s.px += (s.tpx - s.px) * 0.1
      s.py += (s.tpy - s.py) * 0.1
      const settled = Math.abs(s.tx - s.x) < 0.3 && Math.abs(s.ty - s.y) < 0.3
        && Math.abs(s.tr - s.r) < 0.5 && Math.abs(s.to - s.o) < 0.004
        && Math.abs(s.tpx - s.px) < 0.05 && Math.abs(s.tpy - s.py) < 0.05
      if (settled) {
        s.x = s.tx; s.y = s.ty; s.r = s.tr; s.o = s.to; s.px = s.tpx; s.py = s.tpy
        write()
        return
      }
      write()
      raf = requestAnimationFrame(tick)
    }
    const run = () => { if (!raf) raf = requestAnimationFrame(tick) }

    /** Local pointer position, from the frame itself: no assumption about the entry edge. */
    const place = (event: PointerEvent) => {
      const rect = frame.getBoundingClientRect()
      s.w = rect.width
      s.h = rect.height
      s.tx = Math.min(rect.width, Math.max(0, event.clientX - rect.left))
      s.ty = Math.min(rect.height, Math.max(0, event.clientY - rect.top))
      if (!placed) { s.x = s.tx; s.y = s.ty; placed = true }
      s.tpx = (s.tx / Math.max(1, s.w) - 0.5) * -DRIFT
      s.tpy = (s.ty / Math.max(1, s.h) - 0.5) * -DRIFT
    }

    // The open state lives on the element; reading it keeps the handlers free of stale closures.
    const isOpen = () => frame.dataset.open === 'true'

    const onMove = (event: PointerEvent) => {
      if (isOpen() || event.pointerType === 'touch') return
      place(event)
      s.to = 1
      s.tr = radius()
      run()
    }
    const onLeave = () => {
      if (isOpen()) return
      s.to = 0
      s.tr = 0
      s.tpx = 0
      s.tpy = 0
      run()
    }
    const onDown = (event: PointerEvent) => {
      if (isOpen() || event.pointerType !== 'touch') return
      place(event)
      s.tpx = 0
      s.tpy = 0
      s.to = 1
      s.tr = radius()
      run()
    }

    frame.addEventListener('pointermove', onMove)
    frame.addEventListener('pointerleave', onLeave)
    frame.addEventListener('pointerdown', onDown)
    return () => {
      frame.removeEventListener('pointermove', onMove)
      frame.removeEventListener('pointerleave', onLeave)
      frame.removeEventListener('pointerdown', onDown)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <>
      <p className={styles.frameHint}>
        <span className={styles.hintHover}>Move across the frame</span>
        <span className={styles.hintTouch}>Tap to reveal</span>
      </p>
      <div ref={frameRef} className={styles.frame} data-open={open}>
        <div className={styles.frameGhost}>
          <Passage />
        </div>
        <div className={styles.veil}>
          <Passage muted />
        </div>
      </div>
      <div className={styles.frameFoot}>
        <button
          type="button"
          className={styles.frameToggle}
          aria-pressed={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? 'Dim the verse' : 'Reveal the verse'}
        </button>
        <span className={styles.frameMeta}>John 14:27 &middot; King James Version</span>
      </div>
    </>
  )
}
