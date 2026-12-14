import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { assetUrl, checkoutUrl, eventParts, eventTitle } from './homeUtils'
import HeroActions from './HeroActions'

const TITLE = ['KOHI', 'SEKAI']

const HeroTitle = ({ reduceMotion, mobile = false }) => (
  <h1
    aria-label="Kohi Sekai"
    className={`ks-display text-[var(--text-on-dark)] ${mobile ? '' : 'whitespace-nowrap'}`}
    style={{ fontSize: mobile ? 'clamp(4.6rem, 22vw, 7.5rem)' : 'clamp(3.5rem, 12.2vw, 12rem)' }}
  >
    {TITLE.map((word, wordIndex) => (
      <span
        key={word}
        className={`block overflow-hidden pb-[0.08em] ${mobile ? '' : 'inline-block align-bottom'}`}
        aria-hidden="true"
      >
        <span className="inline-flex">
          {word.split('').map((letter, letterIndex) => {
            const order = wordIndex * 4 + letterIndex
            return (
              <motion.span
                key={`${letter}-${letterIndex}`}
                className="inline-block will-change-transform"
                initial={reduceMotion ? false : { y: '112%' }}
                animate={reduceMotion ? undefined : { y: '0%' }}
                transition={{
                  duration: 0.95,
                  delay: 0.08 + order * 0.045,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                {letter}
              </motion.span>
            )
          })}
        </span>
        {!mobile && wordIndex === 0 ? <span className="inline-block w-[0.18em]" aria-hidden="true" /> : null}
      </span>
    ))}
  </h1>
)

export default function DesktopHero({ config = {}, groupPhoto = {}, nextEvent }) {
  const heroRef = useRef(null)
  const reduceMotion = useReducedMotion()
  const photo = assetUrl(groupPhoto?.url, '/images/members/group.webp')
  const next = eventParts(nextEvent)
  const motto = 'Seperti kopi, kami hadir untuk beri tambahan energi.'

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const photoY = useTransform(scrollYProgress, [0, 1], reduceMotion ? [0, 0] : [0, 96])
  const photoScale = useTransform(scrollYProgress, [0, 1], reduceMotion ? [1, 1] : [1, 1.06])
  const copyY = useTransform(scrollYProgress, [0, 1], reduceMotion ? [0, 0] : [0, 40])

  return (
    <section
      ref={heroRef}
      className="relative h-[100svh] min-h-[660px] w-full overflow-hidden bg-[var(--bg-contrast-band)]"
      aria-label="Panggung Kohi Sekai"
    >
      <motion.div className="absolute inset-0 will-change-transform" style={{ y: photoY, scale: photoScale }}>
        <img
          src={photo}
          alt="Foto panggung grup Kohi Sekai"
          width="1920"
          height="1280"
          fetchpriority="high"
          decoding="async"
          className="h-full w-full object-cover object-[center_26%]"
          onError={(event) => {
            event.currentTarget.onerror = null
            event.currentTarget.src = '/images/members/group.webp'
          }}
        />
      </motion.div>

      <div className="ks-hero-scrim absolute inset-0" aria-hidden="true" />

      <div className="relative z-10 flex h-full flex-col justify-end">
        <motion.div style={{ y: copyY }} className="ks-shell pb-[clamp(40px,7vh,84px)]">
          <motion.p
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="mb-5 max-w-xl text-[15px] font-bold uppercase tracking-[0.18em] text-[var(--text-on-dark)]/85"
          >
            Idol group · Yogyakarta
          </motion.p>

          <HeroTitle reduceMotion={reduceMotion} />

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
            animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="w-full"
          >
            <HeroActions
              motto={motto}
              chekiTo="/shop"
              eventTo={checkoutUrl(nextEvent)}
              event={nextEvent && next ? {
                title: eventTitle(nextEvent),
                day: next.day,
                month: next.shortMonth,
                city: nextEvent.lokasi,
              } : null}
            />
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
