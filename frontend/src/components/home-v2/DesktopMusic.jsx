import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { FaArrowLeft, FaArrowRight, FaPlay } from 'react-icons/fa'
import { platformLabel, youtubeEmbed } from './homeUtils'

function Cover({ item, size = 'normal' }) {
  return (
    <a
      href={item.link}
      target="_blank"
      rel="noopener noreferrer"
      className="group block"
      aria-label={`Buka ${item.title} di ${platformLabel(item.platform)}`}
    >
      <span className="relative block overflow-hidden rounded-[20px] bg-[var(--bg-surface-alt)]">
        {item.thumbnail_url ? (
          <img
            src={item.thumbnail_url}
            alt={`Cover ${item.title}`}
            width="600"
            height="600"
            loading="lazy"
            className={`aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-[1.04] ${
              size === 'small' ? '' : ''
            }`}
          />
        ) : (
          <span className="flex aspect-square w-full items-center justify-center font-display text-3xl font-black text-[var(--text-secondary)]">
            {item.title?.slice(0, 1) || 'K'}
          </span>
        )}
        <span className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg-contrast-band)] text-[var(--text-on-dark)] opacity-0 transition-opacity group-hover:opacity-100">
          <FaPlay size={12} aria-hidden="true" />
        </span>
      </span>
      <span className="mt-3 block truncate text-base font-extrabold text-[var(--text-primary)]">{item.title}</span>
      <span className="mt-0.5 block text-sm font-semibold text-[var(--text-secondary)]">
        {platformLabel(item.platform)}
      </span>
    </a>
  )
}

export default function DesktopMusic({ music = [] }) {
  const reduceMotion = useReducedMotion()
  const railRef = useRef(null)
  const [edges, setEdges] = useState({ start: true, end: false })

  const feature = music.find((item) => String(item.platform).toLowerCase() !== 'youtube') || music[0]
  const video = music.find((item) => String(item.platform).toLowerCase() === 'youtube')
  const railItems = music.filter((item) => item.id !== feature?.id)
  const embed = youtubeEmbed(video?.link)

  const updateEdges = useCallback(() => {
    const node = railRef.current
    if (!node) return
    const max = node.scrollWidth - node.clientWidth
    setEdges({
      start: node.scrollLeft <= 4,
      end: node.scrollLeft >= max - 4,
    })
  }, [])

  useEffect(() => {
    updateEdges()
    const node = railRef.current
    if (!node) return undefined
    node.addEventListener('scroll', updateEdges, { passive: true })
    window.addEventListener('resize', updateEdges)
    return () => {
      node.removeEventListener('scroll', updateEdges)
      window.removeEventListener('resize', updateEdges)
    }
  }, [updateEdges, railItems.length])

  const move = (direction) => {
    const node = railRef.current
    if (!node) return
    node.scrollBy({ left: direction * 520, behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  if (music.length === 0) {
    return (
      <section id="musik" className="bg-transparent py-20 lg:py-28">
        <div className="ks-shell">
          <h2 className="ks-title">Musik</h2>
          <p className="ks-body mt-4 text-[var(--text-secondary)]">Daftar lagu belum tersedia di CMS.</p>
        </div>
      </section>
    )
  }

  return (
    <section id="musik" className="relative bg-transparent py-20 lg:py-28">
      <div className="ks-shell">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[var(--border-subtle)] pb-6">
          <h2 className="ks-title">Musik</h2>
          <Link to="/music" className="ks-link-line text-sm font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
            Semua lagu
          </Link>
        </div>

        <div className={`mt-10 grid gap-10 ${video && embed ? 'lg:grid-cols-[0.85fr_1.15fr] lg:gap-14' : ''}`}>
          {feature ? (
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 24 }}
              whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            >
              <a
                href={feature.link}
                target="_blank"
                rel="noopener noreferrer"
                className="group grid gap-6 sm:grid-cols-[220px_1fr] sm:items-end"
              >
                <span className="relative block overflow-hidden rounded-[28px] bg-[var(--bg-surface-alt)]">
                  {feature.thumbnail_url ? (
                    <img
                      src={feature.thumbnail_url}
                      alt={`Cover ${feature.title}`}
                      width="700"
                      height="700"
                      loading="lazy"
                      className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : null}
                </span>
                <span className="block">
                  <span className="text-sm font-extrabold uppercase tracking-[0.14em] text-[var(--accent-primary)]">
                    Single
                  </span>
                  <span className="mt-2 block font-display text-[clamp(1.8rem,3vw,3rem)] font-black leading-[0.95] tracking-[-0.03em] text-[var(--text-primary)]">
                    {feature.title}
                  </span>
                  <span className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-[var(--text-secondary)]">
                    Dengarkan di {platformLabel(feature.platform)}
                    <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                  </span>
                </span>
              </a>
            </motion.div>
          ) : null}

          {video && embed ? (
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 24 }}
              whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="overflow-hidden rounded-[28px] bg-[var(--bg-contrast-band)]">
                <iframe
                  src={embed}
                  title={video.title}
                  width="1280"
                  height="720"
                  loading="lazy"
                  allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="aspect-video w-full"
                />
              </div>
              <p className="mt-3 text-sm font-semibold text-[var(--text-secondary)]">
                Video · {video.title}
              </p>
            </motion.div>
          ) : null}
        </div>

        {railItems.length > 0 ? (
          <div className="mt-14">
            <div className="flex items-end justify-between gap-4">
              <h3 className="font-display text-xl font-black tracking-[-0.02em] text-[var(--text-primary)]">Lagu lain</h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => move(-1)}
                  disabled={edges.start}
                  aria-label="Geser cover ke kiri"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-card)] text-[var(--text-primary)] transition-colors hover:border-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <FaArrowLeft size={13} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => move(1)}
                  disabled={edges.end}
                  aria-label="Geser cover ke kanan"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-card)] text-[var(--text-primary)] transition-colors hover:border-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <FaArrowRight size={13} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div ref={railRef} className="ks-rail mt-5 pb-2">
              {railItems.map((item) => (
                <div key={item.id || item.link} className="w-[220px] shrink-0 sm:w-[250px]">
                  <Cover item={item} />
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}
