'use client'

import { useReducedMotion, useScroll, useTransform } from 'motion/react'
import * as m from 'motion/react-m'
import styles from './welcome.module.css'

/** The hero still life, drifting up slightly on scroll (under the headline, away from the text below). */
export default function HeroCutout() {
  const reduced = useReducedMotion()
  const { scrollY } = useScroll()
  const y = useTransform(scrollY, [0, 600], [0, reduced ? 0 : -36])

  return (
    <m.picture className={styles.cutout} style={{ y }}>
      <source media="(min-width: 48rem)" srcSet="/welcome/hero-cutout.webp" />
      {/* eslint-disable-next-line @next/next/no-img-element -- art-directed <picture> with prebuilt WebP files */}
      <img
        src="/welcome/hero-cutout-600.webp"
        width={600}
        height={751}
        alt="An open Bible on a wooden lectern beside a gooseneck microphone and a presentation clicker, with a projector screen casting a blue beam behind them"
        fetchPriority="high"
      />
    </m.picture>
  )
}
