import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import Reveal from './Reveal'
import styles from './welcome.module.css'
import chrome from './chrome.module.css'

export default function CtaSection() {
  return (
    <section className={styles.close} aria-labelledby="close-heading">
      <Reveal className={styles.closeBody}>
        <h2 id="close-heading">Open it before the service starts.</h2>
        <Link href="/" className={`${styles.primary} ${chrome.link}`}>
          Open SmartPreach
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
        <a href="#ask" className={styles.textLink}>Try a search first</a>
      </Reveal>
    </section>
  )
}
