import Link from 'next/link'
import styles from './welcome.module.css'
import chrome from './chrome.module.css'

const LINKS = [
  { href: '/', label: 'Verse search' },
  { href: '/presentations', label: 'Presentations' },
  { href: '/analytics', label: 'Analytics' },
  { href: '/settings', label: 'Settings' },
]

export default function WelcomeFooter() {
  return (
    <footer className={chrome.footer}>
      <span>SmartPreach</span>
      <nav aria-label="App pages">
        <ul>
          {LINKS.map((link) => (
            <li key={link.href}><Link href={link.href} className={styles.textLink}>{link.label}</Link></li>
          ))}
        </ul>
      </nav>
    </footer>
  )
}
