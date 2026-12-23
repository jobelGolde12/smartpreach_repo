'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useReducedMotion } from 'motion/react'
import * as m from 'motion/react-m'

/**
 * Fades content up as it scrolls into view. The server HTML is always visible:
 * only content that is still below the fold after mount is hidden first.
 */
export default function Reveal({ children, as = 'div', delay = 0, className }: {
  children: ReactNode
  as?: 'div' | 'li'
  delay?: number
  className?: string
}) {
  const ref = useRef<HTMLElement | null>(null)
  const reduced = useReducedMotion()
  const [waiting, setWaiting] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node || reduced) return
    let first = true
    const observer = new IntersectionObserver(([entry]) => {
      if (first) {
        first = false
        if (entry.boundingClientRect.top > window.innerHeight) setWaiting(true)
        else observer.disconnect()
      } else if (entry.isIntersecting) {
        setWaiting(false)
        observer.disconnect()
      }
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [reduced])

  const Tag = as === 'li' ? m.li : m.div

  return (
    <Tag
      ref={(node: HTMLElement | null) => { ref.current = node }}
      className={className}
      initial={false}
      animate={waiting && !reduced ? { opacity: 0, y: 24 } : { opacity: 1, y: 0 }}
      transition={waiting ? { duration: 0 } : { duration: 0.5, delay, ease: [0.23, 1, 0.32, 1] }}
    >
      {children}
    </Tag>
  )
}
