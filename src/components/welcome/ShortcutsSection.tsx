import { TRANSLATIONS } from '@/lib/translations'
import Reveal from './Reveal'
import styles from './welcome.module.css'

const SHORTCUTS = [
  { keys: ['/', 'Ctrl K'], action: 'Jump to search' },
  { keys: ['←', '→'], action: 'Previous or next verse' },
  { keys: ['F'], action: 'Fullscreen' },
  { keys: ['B'], action: 'Black screen, in a PowerPoint deck' },
  { keys: ['?'], action: 'All shortcuts' },
]

export default function ShortcutsSection() {
  return (
    <section id="shortcuts" className={styles.section} aria-labelledby="live-heading">
      <Reveal>
        <h2 id="live-heading" className={styles.h2}>Hands on the keys, eyes on the room</h2>
        <p className={styles.lead}>
          Read in {TRANSLATIONS.map((t) => t.abbr).join(', ')}, or two side by side. Choose light or dark,
          and set the verse size and typeface in Settings. There is no account to create.
        </p>
      </Reveal>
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
  )
}
