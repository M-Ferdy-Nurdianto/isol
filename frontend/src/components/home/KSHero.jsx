import { motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router-dom'
import { assetUrl, checkoutUrl, eventParts, eventTitle } from '../home-v2/homeUtils'
import { HeroBackdrop } from './SectionBackdrops'

const KSHero = ({ config = {}, events = [], members = [], groupPhoto = {} }) => {
  const reduceMotion = useReducedMotion()
  const nextEvent = events[0] || null
  const next = eventParts(nextEvent)

  const rawTitle = String(config?.title || 'KOHI SEKAI').trim()
  const titleWords = rawTitle.split(/\s+/).filter(Boolean)
  const firstWord = titleWords[0] || 'KOHI'
  const restWords = titleWords.slice(1).join(' ')
  const subtitle = String(
    config?.subtitle ||
      groupPhoto?.overlay_desc ||
      'Tiga rasa, satu dunia. Kohi Sekai hadir membawa energi idol yang hangat, kuat, dan penuh semangat.'
  ).trim()
  const tagline = String(config?.tagline || '').trim()

  const photo = assetUrl(groupPhoto?.url, '/images/members/group.webp')

  const reveal = (delay = 0) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] },
        }

  return (
    <section
      className="relative overflow-hidden bg-[var(--bg-canvas)] py-8 lg:py-12"
      aria-label="Panggung Kohi Sekai"
    >
      <HeroBackdrop />

      <div className="ks-shell relative z-10">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="flex flex-col justify-between gap-6 lg:col-span-5">
            <div>
              {tagline ? (
                <motion.p
                  {...reveal(0)}
                  className="ks-mono-label text-[var(--accent-text)]"
                >
                  {tagline}
                  {members.length > 0 ? ` · ${members.length} MEMBERS` : ''}
                </motion.p>
              ) : null}

              <motion.h1
                {...reveal(0.06)}
                className="ks-zine-display mt-3 text-[var(--text-primary)]"
                style={{ fontSize: 'clamp(3.6rem, 6.8vw, 6.2rem)', lineHeight: 0.86 }}
              >
                <span className="block">{firstWord}</span>
                {restWords ? (
                  <span className="block text-[var(--accent-text)]">{restWords}</span>
                ) : null}
              </motion.h1>

              <motion.p
                {...reveal(0.12)}
                className="mt-4 max-w-md text-sm leading-relaxed text-[var(--text-secondary)] lg:text-base"
              >
                {subtitle}
              </motion.p>

              <motion.div {...reveal(0.18)} className="mt-5 flex flex-wrap gap-3">
                <Link to="/shop" className="ks-zine-btn ks-zine-btn-solid">
                  Lihat Jadwal →
                </Link>
                <Link to="/about" className="ks-zine-btn ks-zine-btn-outline">
                  Kenali Kami
                </Link>
              </motion.div>
            </div>

            {nextEvent && next ? (
              <motion.div {...reveal(0.24)}>
                <Link
                  to={checkoutUrl(nextEvent)}
                  className="group grid w-full grid-cols-[auto_1fr_auto] items-stretch overflow-hidden rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-colors hover:bg-[var(--bg-surface-alt)]"
                  aria-label={`Pesan tiket ${eventTitle(nextEvent)}`}
                >
                  <div className="flex flex-col items-center justify-center border-r border-dashed border-[var(--border-strong)] bg-[var(--bg-surface-alt)] px-4 py-3 text-center">
                    <span className="ks-zine-display text-3xl leading-none tabular-nums text-[var(--accent-text)]">
                      {next.day}
                    </span>
                    <span className="mt-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--text-secondary)]">
                      {next.shortMonth} {next.year}
                    </span>
                  </div>

                  <div className="flex min-w-0 flex-col justify-center px-4 py-3">
                    <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--accent-text)]">
                      Next Stage
                    </span>
                    <div className="mt-0.5 truncate text-sm font-bold text-[var(--text-primary)] sm:text-base">
                      {eventTitle(nextEvent)}
                    </div>
                    <div className="mt-0.5 truncate text-xs font-medium text-[var(--text-secondary)]">
                      {[nextEvent.lokasi || 'Lokasi menyusul', nextEvent.jam || nextEvent.event_time ? `${nextEvent.jam || nextEvent.event_time} WIB` : null]
                        .filter(Boolean)
                        .join(' · ')}
                    </div>
                  </div>

                  <div className="flex items-center px-4 text-xs font-bold uppercase tracking-[0.08em] text-[var(--accent-text)]">
                    Pesan →
                  </div>
                </Link>
              </motion.div>
            ) : null}
          </div>

          <motion.div {...reveal(0.14)} className="lg:col-span-7">
            <div className="overflow-hidden rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <div className="aspect-[16/10] overflow-hidden bg-[var(--bg-surface-alt)]">
                <img
                  src={photo}
                  alt={groupPhoto?.overlay_text || 'Foto grup Kohi Sekai'}
                  width="1280"
                  height="800"
                  fetchpriority="high"
                  className="h-full w-full object-cover object-[center_20%]"
                  onError={(e) => {
                    e.currentTarget.onerror = null
                    e.currentTarget.src = '/images/members/group.webp'
                  }}
                />
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-[var(--border-subtle)] px-5 py-3">
                <span className="ks-mono-label truncate text-[var(--text-primary)]">
                  {groupPhoto?.overlay_text || 'KOHI SEKAI'}
                </span>
                <Link
                  to="/about"
                  className="shrink-0 text-xs font-bold text-[var(--accent-text)] hover:underline"
                >
                  Profil Grup →
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default KSHero
