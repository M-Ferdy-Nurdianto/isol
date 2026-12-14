import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { Link } from 'react-router-dom'
import { FaTicketAlt, FaCalendarAlt } from 'react-icons/fa'
import { getAssetPath } from '../../lib/pathUtils'
import { CoffeeCupRing, RisingSteam } from '../ui/CoffeePatterns'

const assetUrl = (url, fallback = '/images/members/group.webp') => {
  const value = url && !String(url).includes('placeholder') ? url : fallback
  return String(value).startsWith('http') ? value : getAssetPath(value)
}

const formatEventDate = (event) => {
  if (!event) return ''
  return [event.tanggal, event.bulan, event.tahun].filter(Boolean).join(' ')
}

const KSHero = ({ config = {}, events = [], members = [], groupPhoto = {} }) => {
  const reduceMotion = useReducedMotion()
  const heroRef = useRef(null)
  const nextEvent = events[0] || null
  const title = String(config?.title || 'Kohi Sekai').trim()
  const titleWords = title.split(/\s+/)
  const firstWord = titleWords.shift() || 'Kohi'
  const restWords = titleWords.join(' ')
  const groupPhotoUrl = assetUrl(groupPhoto?.url)
  const overlayText = String(groupPhoto?.overlay_text || '').trim()
  const overlayDesc = String(groupPhoto?.overlay_desc || '').trim()

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const imageY = useTransform(scrollYProgress, [0, 1], reduceMotion ? [0, 0] : [0, 44])
  const imageScale = useTransform(scrollYProgress, [0, 1], reduceMotion ? [1, 1] : [1, 1.04])

  const reveal = (delay = 0) => (
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 20 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] },
        }
  )

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden bg-[var(--bg-canvas)] pt-24 pb-12 lg:pt-28 lg:pb-16"
    >
      {/* Subtle Cafe Background Motifs */}
      <CoffeeCupRing className="absolute -right-12 top-20 h-64 w-64 text-[var(--accent-primary)]" />
      <RisingSteam className="absolute left-6 top-24 h-40 w-32 text-[var(--accent-mocha)]" />

      <div className="relative z-10 mx-auto max-w-[1400px] px-6 lg:px-10">
        {/* Display Title + Editorial Intro */}
        <div className="grid items-end gap-8 pb-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {config?.tagline && (
              <motion.span
                {...reveal(0)}
                className="mb-4 inline-flex items-center rounded-full bg-[var(--bg-surface-alt)] px-4 py-1.5 text-sm font-semibold text-[var(--accent-primary-hover)] dark:text-[var(--primary)]"
              >
                {config.tagline}
              </motion.span>
            )}

            <motion.h1
              {...reveal(0.06)}
              className="font-display font-black tracking-[-0.03em] text-[var(--text-primary)]"
              style={{ fontSize: 'clamp(4rem, 12vw, 11rem)', lineHeight: 0.9 }}
            >
              <span className="block">{firstWord}</span>
              {restWords && (
                <span className="block italic text-[var(--accent-primary)]">{restWords}</span>
              )}
            </motion.h1>
          </div>

          <motion.div {...reveal(0.14)} className="lg:col-span-4 lg:pb-3">
            {config?.subtitle && (
              <p className="text-base leading-relaxed text-[var(--text-secondary)]">
                {config.subtitle}
              </p>
            )}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to={config?.cta_1_link || '/shop'}
                className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[var(--accent-primary)] px-7 text-sm font-bold text-[var(--on-primary)] shadow-[0_10px_24px_rgba(184,103,46,0.28)] transition-transform hover:-translate-y-0.5 hover:bg-[var(--accent-primary-hover)]"
              >
                {config?.cta_1_text || 'Pesan Cheki & Merch'}
              </Link>
              <Link
                to={config?.cta_2_link || '/about'}
                className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[var(--bg-surface-alt)] px-7 text-sm font-bold text-[var(--text-primary)] shadow-[0_6px_18px_rgba(42,22,14,0.08)] transition-transform hover:-translate-y-0.5"
              >
                {config?.cta_2_text || 'Kenali Member'}
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Full-bleed Rounded Group Photograph */}
        <motion.div
          {...reveal(0.1)}
          className="relative overflow-hidden rounded-[36px] bg-[var(--bg-surface-alt)] shadow-[0_24px_54px_rgba(42,22,14,0.16)]"
        >
          <motion.div style={{ y: imageY, scale: imageScale }} className="will-change-transform">
            <img
              src={groupPhotoUrl}
              alt={`Foto panggung grup ${title}`}
              width="1600"
              height="900"
              fetchpriority="high"
              className="aspect-[16/9] max-h-[72vh] w-full object-cover object-[center_22%]"
              onError={(event) => {
                event.currentTarget.onerror = null
                event.currentTarget.src = getAssetPath('/images/members/group.webp')
              }}
            />
          </motion.div>
        </motion.div>

        {/* Warm Caption & Next Stage Pill Stub */}
        <motion.div
          {...reveal(0.2)}
          className="mt-6 flex flex-col justify-between gap-5 lg:flex-row lg:items-center"
        >
          <div className="min-w-0 flex-1">
            {overlayText && (
              <p className="font-display text-xl font-bold text-[var(--text-primary)]">
                {overlayText}
              </p>
            )}
            {overlayDesc && (
              <p className="mt-1 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)]">
                {overlayDesc}
              </p>
            )}
            {!overlayText && !overlayDesc && members.length > 0 && (
              <p className="text-base font-semibold text-[var(--text-secondary)]">
                {members.map((m) => m.nama_panggung).filter(Boolean).join(' · ')}
              </p>
            )}
          </div>

          {nextEvent && (
            <Link
              to={`/checkout?eventId=${nextEvent.id}`}
              className="group inline-flex shrink-0 items-center gap-4 rounded-[28px] bg-[var(--bg-surface)] px-5 py-3.5 shadow-[0_12px_28px_rgba(42,22,14,0.10)] transition-transform hover:-translate-y-0.5 dark:bg-[var(--surface)]"
            >
              <span className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-cherry)] px-3.5 py-1.5 text-xs font-bold text-white">
                <FaTicketAlt aria-hidden="true" />
                Jadwal Terdekat
              </span>
              <span className="text-left">
                <span className="block text-base font-bold text-[var(--text-primary)]">
                  {nextEvent.nama_event || nextEvent.nama}
                </span>
                <span className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                  <FaCalendarAlt className="text-xs text-[var(--accent-primary)]" aria-hidden="true" />
                  {formatEventDate(nextEvent)}
                  {nextEvent.lokasi && ` · ${nextEvent.lokasi}`}
                </span>
              </span>
            </Link>
          )}
        </motion.div>
      </div>
    </section>
  )
}

export default KSHero
