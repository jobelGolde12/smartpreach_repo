import type { Metadata } from 'next'
import CapabilityTicker from '@/components/welcome/CapabilityTicker'
import CommunitySection from '@/components/welcome/CommunitySection'
import CtaSection from '@/components/welcome/CtaSection'
import FeatureSection from '@/components/welcome/FeatureSection'
import HeroSection from '@/components/welcome/HeroSection'
import MotionRoot from '@/components/welcome/MotionRoot'
import PulpitToScreen from '@/components/welcome/PulpitToScreen'
import Reveal from '@/components/welcome/Reveal'
import ShortcutsSection from '@/components/welcome/ShortcutsSection'
import SpokenReference from '@/components/welcome/SpokenReference'
import VerseConsole from '@/components/welcome/VerseConsole'
import VerseReveal from '@/components/welcome/VerseReveal'
import WelcomeFooter from '@/components/welcome/WelcomeFooter'
import WelcomeNavbar from '@/components/welcome/WelcomeNavbar'
import { THEMES } from '@/components/welcome/verses'
import styles from '@/components/welcome/welcome.module.css'

export const metadata: Metadata = {
  title: 'Welcome',
  description: 'Find a Bible verse while you preach and put it on the screen for your congregation.',
  alternates: { canonical: '/welcome' },
}

export default function WelcomePage() {
  return (
    <MotionRoot>
      <div className={styles.page}>
        <WelcomeNavbar />

        <main id="main-content" tabIndex={-1}>
          <HeroSection />
          <CapabilityTicker />

          <section id="reveal" className={styles.reveal} aria-labelledby="reveal-heading">
            <Reveal className={styles.revealIntro}>
              <h2 id="reveal-heading" className={styles.h2}>Find it under your hand</h2>
              <p className={styles.lead}>
                The passage comes up while you are still speaking. Sweep the frame below to read one
                the way your congregation will.
              </p>
            </Reveal>
            <VerseReveal />
          </section>

          <section id="ask" className={styles.section} aria-labelledby="ask-heading">
            <Reveal>
              <h2 id="ask-heading" className={styles.h2}>Ask the way it comes to mind</h2>
              <p className={styles.lead}>A reference, a theme, or your own voice. The verse opens while you are still speaking.</p>
            </Reveal>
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
          <CommunitySection />
          <FeatureSection />
          <ShortcutsSection />
          <CtaSection />
        </main>

        <WelcomeFooter />
      </div>
    </MotionRoot>
  )
}
