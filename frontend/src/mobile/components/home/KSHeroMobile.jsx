import { motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router-dom'
import { FaTicketAlt, FaCalendarAlt } from 'react-icons/fa'
import { getAssetPath } from '../../../lib/pathUtils'
import { RisingSteam } from '../../../components/ui/CoffeePatterns'

const assetUrl = (url, fallback = '/images/members/group.webp') => {
  const value = url && !String(url).includes('placeholder') ? url : fallback
  return String(value).startsWith('http') ? value : getAssetPath(value)
}

const formatEventDate = (event) => {
  if (!event) return ''
  return [event.tanggal, event.bulan, event.tahun].filter(Boolean).join(' ')
}

export default function KSHeroMobile({ config = {}, events = [], members = [], groupPhoto = {} }) {
  const reduceMotion = useReducedMotion()
  const nextEvent = events[0] || null
  const title = String(config?.title || 'Kohi Sekai').trim()
  const titleWords = title.split(/\s+/)
  const firstWord = titleWords.shift() || 'Kohi'
  const restWords = titleWords.join(' ')
  const groupPhotoUrl = assetUrl(groupPhoto?.url)
  const overlayText = String(groupPhoto?.overlay_text || '').trim()
  const overlayDesc = String(groupPhoto?.overlay_desc || '').trim()

  const reveal = (delay = 0) => (
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
        }
  )

  return (
    <section
      className="relative w-full overflow-hidden bg-[var(--bg-canvas)] pb-8"
      style={{ paddingTop: 'calc(72px + env(safe-area-inset-top, 0px))' }}
    >
      <RisingSteam className="absolute right-2 top-16 h-28 w-24 text-[var(--accent-mocha)]" />

      <div className="relative z-10 mx-auto w-full max-w-md px-4">
        {config?.tagline && (
          <motion.span
            {...reveal(0)}
            className="inline-flex rounded-full bg-[var(--bg-surface-alt)] px-3.5 py-1 text-xs font-bold text-[var(--accent-primary-hover)] dark:text-[var(--primary)]"
          >
            {config.tagline}
          </motion.span>
        )}

        <motion.h1
          {...reveal(0.05)}
          className="mt-3 font-display font-black tracking-[-0.03em] text-[var(--text-primary)]"
          style={{ fontSize: 'clamp(3.25rem, 15vw, 4.75rem)', lineHeight: 0.9 }}
        >
          <span className="block">{firstWord}</span>
          {restWords && <span className="block italic text-[var(--accent-primary)]">{restWords}</span>}
        </motion.h1>

        {config?.subtitle && (
          <motion.p
            {...reveal(0.1)}
            className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]"
          >
            {config.subtitle}
          </motion.p>
        )}

        <motion.figure
          {...reveal(0.14)}
          className="mt-5 overflow-hidden rounded-[28px] bg-[var(--bg-surface-alt)] shadow-[0_16px_36px_rgba(42,22,14,0.14)]"
        >
          <img
            src={groupPhotoUrl}
            alt={`Foto panggung grup ${title}`}
            width="1200"
            height="900"
            fetchpriority="high"
            className="aspect-[4/3] w-full object-cover object-[center_22%]"
            onError={(event) => {
              event.currentTarget.onerror = null
              event.currentTarget.src = getAssetPath('/images/members/group.webp')
            }}
          />
        </motion.figure>

        {(overlayText || overlayDesc) && (
          <div className="mt-4 rounded-[20px] bg-[var(--bg-surface)] px-4 py-3.5 shadow-[0_8px_20px_rgba(42,22,14,0.07)] dark:bg-[var(--surface)]">
            {overlayText && (
              <p className="font-display text-base font-bold text-[var(--text-primary)]">
                {overlayText}
              </p>
            )}
            {overlayDesc && (
              <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                {overlayDesc}
              </p>
            )}
          </div>
        )}

        {nextEvent && (
          <motion.div {...reveal(0.18)} className="mt-4">
            <Link
              to={`/checkout?eventId=${nextEvent.id}`}
              className="flex w-full items-center justify-between gap-3 rounded-[24px] bg-[var(--bg-surface)] px-4 py-3.5 shadow-[0_10px_24px_rgba(42,22,14,0.09)] dark:bg-[var(--surface)]"
            >
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-cherry)] px-3 py-0.5 text-[11px] font-bold text-white">
                  <FaTicketAlt aria-hidden="true" />
                  Jadwal Terdekat
                </span>
                <span className="mt-1.5 block truncate text-base font-bold text-[var(--text-primary)]">
                  {nextEvent.nama_event || nextEvent.nama || 'Live Stage'}
                </span>
                <span className="mt-0.5 flex items-center gap-1.5 text-sm text-[var(--text-secondary)]">
                  <FaCalendarAlt className="text-xs text-[var(--accent-primary)]" aria-hidden="true" />
                  {formatEventDate(nextEvent) || 'TBA'}
                </span>
              </div>
              <span className="shrink-0 rounded-full bg-[var(--bg-contrast-band)] px-4 py-2 text-xs font-bold text-[var(--text-on-dark)] dark:bg-[var(--primary)] dark:text-[var(--on-primary)]">
                Tiket
              </span>
            </Link>
          </motion.div>
        )}

        <motion.div {...reveal(0.22)} className="mt-5 grid grid-cols-2 gap-3">
          <Link
            to={config?.cta_1_link || '/shop'}
            className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[var(--accent-primary)] px-4 text-sm font-bold text-[var(--on-primary)] shadow-[0_8px_20px_rgba(184,103,46,0.26)]"
          >
            {config?.cta_1_text || 'Buka Shop'}
          </Link>
          <Link
            to={config?.cta_2_link || '/about'}
            className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[var(--bg-surface-alt)] px-4 text-sm font-bold text-[var(--text-primary)] shadow-[0_6px_16px_rgba(42,22,14,0.08)] dark:bg-[var(--surface)]"
          >
            {config?.cta_2_text || 'Profil Grup'}
          </Link>
        </motion.div>
      </div>
    </section>
  )
}
