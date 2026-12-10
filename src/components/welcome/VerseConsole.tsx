'use client'

import { useState } from 'react'
import { Search } from 'lucide-react'
import { VERSES, type Reference } from './verses'
import styles from './welcome.module.css'

const REQUESTS: { query: string; reference: Reference }[] = [
  { query: 'John 3:16', reference: 'John 3:16' },
  { query: 'Psalm 23', reference: 'Psalms 23:1' },
  { query: 'grace', reference: 'Ephesians 2:8' },
  { query: 'peace', reference: 'John 14:27' },
]

/** Hero demo: a request goes in, the verse lands on a screen styled like /display. */
export default function VerseConsole() {
  const [active, setActive] = useState(REQUESTS[0])

  return (
    <div className={styles.console}>
      <figure className={styles.screen} aria-live="polite" aria-atomic="true">
        <div key={active.reference} className={styles.screenBody}>
          <figcaption className={styles.reference}>{active.reference}</figcaption>
          <blockquote className={styles.verse}>&ldquo;{VERSES[active.reference]}&rdquo;</blockquote>
        </div>
      </figure>
      <div className={styles.controller}>
        <div className={styles.field} aria-hidden="true">
          <Search size={16} />
          <span>{active.query}</span>
        </div>
        <p className={styles.controllerLabel} id="try-label">Try a search</p>
        <div className={styles.chips} role="group" aria-labelledby="try-label">
          {REQUESTS.map((request) => (
            <button
              key={request.query}
              type="button"
              className={styles.chip}
              aria-pressed={request.query === active.query}
              onClick={() => setActive(request)}
            >
              {request.query}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
