'use client'

import { useState } from 'react'
import { Pause, Play } from 'lucide-react'
import styles from './welcome.module.css'
import chrome from './chrome.module.css'

const CAPABILITIES = [
  'Reference search',
  'Theme search',
  'Spoken reference',
  'Fullscreen',
  'Second screen',
  'Playlists',
  'Outlines',
  'PowerPoint decks',
  'Analytics',
]

export default function CapabilityTicker() {
  const [paused, setPaused] = useState(false)

  return (
    <div className={chrome.tickerWrap}>
      <div className={styles.ticker}>
        <div className={styles.tickerTrack} style={paused ? { animationPlayState: 'paused' } : undefined}>
          {[0, 1].map((copy) => (
            <ul key={copy} className={styles.tickerList} aria-hidden={copy === 1 ? 'true' : undefined}>
              {CAPABILITIES.map((item) => <li key={item}>{item}</li>)}
            </ul>
          ))}
        </div>
      </div>
      <button
        type="button"
        className={chrome.pause}
        aria-label={paused ? 'Play the scrolling list' : 'Pause the scrolling list'}
        onClick={() => setPaused((value) => !value)}
      >
        {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
      </button>
    </div>
  )
}
