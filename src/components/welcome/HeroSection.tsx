import Image from 'next/image'
import Link from 'next/link'
import { ArrowDown, Play } from 'lucide-react'
import { TRANSLATIONS } from '@/lib/translations'
import HeroCutout from './HeroCutout'
import { THEMES } from './verses'
import styles from './welcome.module.css'

export default function HeroSection() {
  return (
    <section className={styles.hero} aria-labelledby="hero-heading">
      <div className={styles.heroStage}>
        <div className={styles.heroBg} aria-hidden="true">
          <Image
            src="/welcome/hero-bg.jpeg"
            alt=""
            fill
            priority
            sizes="(min-width: 76rem) 1216px, 100vw"
            className={styles.heroBgImg}
          />
        </div>
        <h1 id="hero-heading" className={styles.headline}>
          <span className={`${styles.line} ${styles.sans}`}>Find the</span>
          <span className={`${styles.line} ${styles.serif}`}>Verse</span>
          <span className={`${styles.line} ${styles.sans}`}>Show it</span>
          <span className={`${styles.line} ${styles.serif}`}>On screen</span>
        </h1>
        <HeroCutout />
      </div>
      <div className={styles.support}>
        <div>
          <p>For preachers and the people running the screen. SmartPreach looks up Scripture while you preach and shows it large enough for the whole room.</p>
          <a href="#pulpit-to-screen" className={styles.outline}>
            See how it reaches the screen
            <ArrowDown size={16} aria-hidden="true" />
          </a>
        </div>
        <div>
          <Link href="/" className={styles.enter}>
            Open SmartPreach
            <span className={styles.enterIcon} aria-hidden="true">
              <Play size={16} fill="currentColor" />
            </span>
          </Link>
        </div>
        <dl className={styles.figures}>
          <div>
            <dt>Public-domain translations</dt>
            <dd>{TRANSLATIONS.length}</dd>
          </div>
          <div>
            <dt>Theme words the search understands</dt>
            <dd>{THEMES.length}</dd>
          </div>
        </dl>
      </div>
    </section>
  )
}
