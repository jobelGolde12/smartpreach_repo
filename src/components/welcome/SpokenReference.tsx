'use client'

import { useState } from 'react'
import { Mic } from 'lucide-react'
import { normalizeSpokenReference } from '@/lib/searchEngine'
import styles from './welcome.module.css'

const PHRASES = ['john three sixteen', 'romans eight twenty eight', 'psalms twenty three one']

/** Runs the same parser that voice search uses in the app. */
export default function SpokenReference() {
  const [phrase, setPhrase] = useState(PHRASES[0])

  return (
    <div>
      <div className={styles.chips} role="group" aria-label="Example spoken phrases">
        {PHRASES.map((item) => (
          <button
            key={item}
            type="button"
            className={styles.chip}
            aria-pressed={item === phrase}
            onClick={() => setPhrase(item)}
          >
            <Mic size={14} aria-hidden="true" />
            &ldquo;{item}&rdquo;
          </button>
        ))}
      </div>
      <p className={styles.heard} aria-live="polite">
        <span>SmartPreach searches for</span>
        <strong>{normalizeSpokenReference(phrase)}</strong>
      </p>
    </div>
  )
}
