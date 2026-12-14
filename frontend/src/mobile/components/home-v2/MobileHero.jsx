import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { assetUrl, eventParts, checkoutUrl } from '../../../components/home-v2/homeUtils'

const WORDS = ['KOHI', 'SEKAI']

export default function MobileHero({ groupPhoto = {}, nextEvent }) {
  const reduceMotion = useReducedMotion()
  const photo = assetUrl(groupPhoto?.url, '/images/members/group.webp')
  const next = eventParts(nextEvent)

  return (
    <section className="relative h-[100svh] min-h-[640px] w-full overflow-hidden bg-[var(--bg-contrast-band)]" aria-label="Panggung Kohi Sekai">
      <img
        src={photo}
        alt="Foto panggung grup Kohi Sekai"
        width="900"
        height="1400"
        fetchpriority="high"
        className="absolute inset-0 h-full w-full object-cover object-[center_22%]"
        onError={(event) => {
          event.currentTarget.onerror = null
          event.currentTarget.src = '/images/members/group.webp'
        }}
      />
      <div className="ks-hero-scrim absolute inset-0" aria-hidden="true" />

      <div
        className="relative z-10 flex h-full flex-col justify-end px-5"
        style={{ paddingBottom: 'calc(96px + env(safe-area-inset-bottom, 0px))' }}
      >
        {nextEvent && next ? (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="mb-5"
          >
            <Link
              to={checkoutUrl(nextEvent)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--text-on-dark)]/35 px-4 py-2 text-left"
            >
              <span className="ks-stage-dot" aria-hidden="true" />
              <span className="text-xs font-bold leading-tight text-[var(--text-on-dark)]">
                Live terdekat
                <span className="block font-medium text-[var(--text-on-dark)]/75">
                  {next.short}
                  {nextEvent.lokasi ? ` · ${nextEvent.lokasi}` : ''}
                </span>
              </span>
            </Link>
          </motion.div>
        ) : null}

        <h1 aria-label="Kohi Sekai" className="ks-display text-[var(--text-on-dark)]" style={{ fontSize: 'clamp(4.6rem, 22vw, 7.5rem)' }}>
          {WORDS.map((word, wordIndex) => (
            <span key={word} className="block overflow-hidden pb-[0.08em]" aria-hidden="true">
              <span className="inline-flex">
                {word.split('').map((letter, letterIndex) => (
                  <motion.span
                    key={`${letter}-${letterIndex}`}
                    className="inline-block"
                    initial={reduceMotion ? false : { y: '112%' }}
                    animate={reduceMotion ? undefined : { y: '0%' }}
                    transition={{
                      duration: 0.9,
                      delay: 0.08 + (wordIndex * 4 + letterIndex) * 0.04,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    {letter}
                  </motion.span>
                ))}
              </span>
            </span>
          ))}
        </h1>

        <motion.p
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="mt-4 max-w-[32ch] text-base font-medium leading-snug text-[var(--text-on-dark)]"
        >
          Seperti kopi, kami hadir untuk beri tambahan energi.
        </motion.p>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.58 }}
          className="mt-6"
        >
          <Link to="/shop" className="ks-btn ks-btn-light w-full">
            Pesan cheki
          </Link>
        </motion.div>
      </div>
    </section>
  )
}
