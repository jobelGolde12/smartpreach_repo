import type { Metadata } from 'next'
import Link from 'next/link'
import { BookOpen, Play } from 'lucide-react'
import VerseConsole from '@/components/welcome/VerseConsole'
import VerseReveal from '@/components/welcome/VerseReveal'
import SpokenReference from '@/components/welcome/SpokenReference'
import PulpitToScreen from '@/components/welcome/PulpitToScreen'
import { TRANSLATIONS } from '@/lib/translations'
import styles from '@/components/welcome/welcome.module.css'

export const metadata: Metadata = {
  title: 'Welcome',
  description: 'Find a Bible verse while you preach and put it on the screen for your congregation.',
  alternates: { canonical: '/welcome' },
}

const THEMES = ['love', 'faith', 'hope', 'grace', 'peace', 'salvation', 'prayer', 'strength', 'wisdom']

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

const PREPARATION: { name: string; detail: string; href?: string; link?: string }[] = [
  { name: 'Sermon outlines', detail: 'Build nested points, attach verses to them, and export the outline as Markdown.' },
  { name: 'Playlists', detail: 'Line up verses in the order you will preach them, for one service or a series.', href: '/?view=playlists', link: 'Open playlists' },
  { name: 'Favorites and collections', detail: 'Keep the passages you return to, grouped and tagged.' },
  { name: 'PowerPoint decks', detail: 'Present a .pptx with speaker notes and a black-screen key. The file stays in your browser.', href: '/presentations', link: 'Open presentations' },
  { name: 'Analytics', detail: 'See which verses and searches come up most, and export them as CSV.', href: '/analytics', link: 'Open analytics' },
]

const SHORTCUTS = [
  { keys: ['/', 'Ctrl K'], action: 'Jump to search' },
  { keys: ['←', '→'], action: 'Previous or next verse' },
  { keys: ['F'], action: 'Fullscreen' },
  { keys: ['B'], action: 'Black screen, in a PowerPoint deck' },
  { keys: ['?'], action: 'All shortcuts' },
]

function OpenApp() {
  return (
    <Link href="/" className={styles.primary}>
      Open SmartPreach
    </Link>
  )
}

export default function WelcomePage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <span className={styles.brand}>
          <span className={styles.mark}>
            <BookOpen size={16} aria-hidden="true" />
          </span>
          SmartPreach
        </span>
        <nav className={styles.nav} aria-label="Welcome sections">
          <a href="#ask">Try it</a>
          <a href="#pulpit-to-screen">How it works</a>
          <a href="#prepare">Before Sunday</a>
        </nav>
        <OpenApp />
      </header>

      <main id="main-content" tabIndex={-1}>
        <section className={styles.hero} aria-labelledby="hero-heading">
          <div className={styles.heroStage}>
            <h1 id="hero-heading" className={styles.headline}>
              <span className={`${styles.line} ${styles.sans}`}>Find the</span>
              <span className={`${styles.line} ${styles.serif}`}>Verse</span>
              <span className={`${styles.line} ${styles.sans}`}>Show it</span>
              <span className={`${styles.line} ${styles.serif}`}>On screen</span>
            </h1>
            <picture className={styles.cutout}>
              <source media="(min-width: 48rem)" srcSet="/welcome/hero-cutout.webp" />
              <img
                src="/welcome/hero-cutout-600.webp"
                width={600}
                height={751}
                alt="An open Bible on a wooden lectern beside a gooseneck microphone and a presentation clicker, with a projector screen casting a blue beam behind them"
                fetchPriority="high"
              />
            </picture>
          </div>
          <div className={styles.support}>
            <div>
              <p>SmartPreach looks up Scripture while you preach and shows it large enough for the whole room.</p>
              <a href="#pulpit-to-screen" className={styles.outline}>See how it reaches the screen</a>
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

        <div className={styles.ticker}>
          <div className={styles.tickerTrack}>
            {[0, 1].map((copy) => (
              <ul
                key={copy}
                className={styles.tickerList}
                aria-hidden={copy === 1 ? 'true' : undefined}
              >
                {CAPABILITIES.map((item) => <li key={item}>{item}</li>)}
              </ul>
            ))}
          </div>
        </div>

        <section id="reveal" className={styles.reveal} aria-labelledby="reveal-heading">
          <div className={styles.revealIntro}>
            <h2 id="reveal-heading" className={styles.h2}>Find it under your hand</h2>
            <p className={styles.lead}>
              The passage comes up while you are still speaking. Sweep the frame below to read one
              the way your congregation will.
            </p>
          </div>
          <VerseReveal />
        </section>

        <section id="ask" className={styles.section} aria-labelledby="ask-heading">
          <div>
            <h2 id="ask-heading" className={styles.h2}>Ask the way it comes to mind</h2>
            <p className={styles.lead}>A reference, a theme, or your own voice. The verse opens while you are still speaking.</p>
          </div>
          <div>
            <VerseConsole />
            <dl className={`${styles.rows} ${styles.askDemo}`}>
              <div>
                <dt>A reference</dt>
                <dd className={styles.big}>John 3:16</dd>
              </div>
              <div>
                <dt>A theme</dt>
                <dd>
                  <p className={styles.themes}>{THEMES.join(', ')}</p>
                </dd>
              </div>
              <div>
                <dt>Your voice</dt>
                <dd>
                  <SpokenReference />
                  <p className={styles.note}>Voice search needs a browser that supports speech recognition.</p>
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <PulpitToScreen />

        <section id="prepare" className={styles.section} aria-labelledby="prepare-heading">
          <h2 id="prepare-heading" className={styles.h2}>Ready before Sunday</h2>
          <ul className={styles.rows}>
            {PREPARATION.map((item) => (
              <li key={item.name}>
                <h3>{item.name}</h3>
                <div>
                  <p>{item.detail}</p>
                  {item.href && <Link href={item.href} className={styles.textLink}>{item.link}</Link>}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section id="shortcuts" className={styles.section} aria-labelledby="live-heading">
          <div>
            <h2 id="live-heading" className={styles.h2}>Hands on the keys, eyes on the room</h2>
            <p className={styles.lead}>
              Read in {TRANSLATIONS.map((t) => t.abbr).join(', ')}, or two side by side. Choose light or dark,
              and set the verse size and typeface in Settings. There is no account to create.
            </p>
          </div>
          <table className={styles.keys}>
            <caption className="sr-only">Keyboard shortcuts</caption>
            <tbody>
              {SHORTCUTS.map((shortcut) => (
                <tr key={shortcut.action}>
                  <th scope="row">{shortcut.action}</th>
                  <td>{shortcut.keys.map((key) => <kbd key={key}>{key}</kbd>)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className={styles.close} aria-labelledby="close-heading">
          <h2 id="close-heading">Open it before the service starts.</h2>
          <OpenApp />
        </section>
      </main>

      <footer className={styles.footer}>
        <span>SmartPreach</span>
        <Link href="/settings" className={styles.textLink}>Settings</Link>
      </footer>
    </div>
  )
}
