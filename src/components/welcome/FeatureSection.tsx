import Link from 'next/link'
import { ArrowRight, Bookmark, ChartColumn, ListMusic, ListTree, Presentation, type LucideIcon } from 'lucide-react'
import Reveal from './Reveal'
import styles from './welcome.module.css'
import chrome from './chrome.module.css'

const PREPARATION: { name: string; icon: LucideIcon; detail: string; href?: string; link?: string }[] = [
  { name: 'Sermon outlines', icon: ListTree, detail: 'Build nested points, attach verses to them, and export the outline as Markdown.' },
  { name: 'Playlists', icon: ListMusic, detail: 'Line up verses in the order you will preach them, for one service or a series.', href: '/?view=playlists', link: 'Open playlists' },
  { name: 'Favorites and collections', icon: Bookmark, detail: 'Keep the passages you return to, grouped and tagged.' },
  { name: 'PowerPoint decks', icon: Presentation, detail: 'Present a .pptx with speaker notes and a black-screen key. The file stays in your browser.', href: '/presentations', link: 'Open presentations' },
  { name: 'Analytics', icon: ChartColumn, detail: 'See which verses and searches come up most, and export them as CSV.', href: '/analytics', link: 'Open analytics' },
]

export default function FeatureSection() {
  return (
    <section id="prepare" className={styles.section} aria-labelledby="prepare-heading">
      <Reveal>
        <h2 id="prepare-heading" className={styles.h2}>Ready before Sunday</h2>
      </Reveal>
      <ul className={styles.rows}>
        {PREPARATION.map(({ name, icon: Icon, detail, href, link }, i) => (
          <Reveal as="li" key={name} delay={i * 0.05} className={chrome.feature}>
            <h3 className={chrome.name}>
              <span className={chrome.icon}><Icon size={18} aria-hidden="true" /></span>
              {name}
            </h3>
            <div>
              <p>{detail}</p>
              {href && (
                <Link href={href} className={`${styles.textLink} ${chrome.link}`}>
                  {link}
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              )}
            </div>
          </Reveal>
        ))}
      </ul>
    </section>
  )
}
