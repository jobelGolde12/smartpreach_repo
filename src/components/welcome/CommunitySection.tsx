import Image from 'next/image'
import { MapPin } from 'lucide-react'
import Reveal from './Reveal'
import styles from './welcome.module.css'

export default function CommunitySection() {
  return (
    <section id="church" className={styles.local} aria-labelledby="church-heading">
      <div className={styles.localHead}>
        <Reveal>
          <p className={styles.localEyebrow}>
            <MapPin size={14} aria-hidden="true" />
            Philippines
          </p>
          <h2 id="church-heading" className={styles.h2}>Made for the church here</h2>
        </Reveal>
        <Reveal delay={0.08}>
          <p className={`${styles.lead} ${styles.localLead}`}>
            SmartPreach is made for preachers and screen teams in the Philippines. You prepare between a
            jeepney ride and a busy street. When the room fills, the verse goes up on the screen.
          </p>
        </Reveal>
      </div>

      <div className={styles.localMedia}>
        <Reveal className={styles.shotMain}>
          <figure className={styles.shot}>
            <div className={styles.shotFrame}>
              <Image
                src="/images/welcome/welcome-manila-street.jpg"
                alt="A crowded street in Manila, with shop signs, red lanterns and overhead wires"
                fill
                sizes="(min-width: 76rem) 70rem, 100vw"
                className={styles.shotImg}
              />
            </div>
            <figcaption>
              <span className={styles.shotPlace}>Manila</span>
              A busy street on a weekday.
            </figcaption>
          </figure>
        </Reveal>

        <Reveal delay={0.1} className={styles.shotSecond}>
          <figure className={styles.shot}>
            <div className={styles.shotFrame}>
              <Image
                src="/images/welcome/welcome-food-stall.jpg"
                alt="A red street food stall with plastic stools under large trees"
                fill
                sizes="(min-width: 76rem) 35rem, (min-width: 48rem) 50vw, 100vw"
                className={styles.shotImg}
              />
            </div>
            <figcaption>
              <span className={styles.shotPlace}>Street food</span>
              A corner stall in the shade.
            </figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  )
}
