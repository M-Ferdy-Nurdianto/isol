import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { FaTimes } from 'react-icons/fa'
import { getAssetPath } from '../../lib/pathUtils'

const isValidArticleImage = (url) => {
  if (!url) return false
  const raw = String(url).trim().toLowerCase()
  if (
    !raw ||
    raw.includes('placeholder') ||
    raw.includes('unsplash.com') ||
    raw.includes('pexels.com') ||
    raw.includes('microphone') ||
    raw.includes('mic-')
  ) {
    return false
  }
  return true
}

const resolveArticleImage = (url) => {
  const raw = String(url).trim()
  return raw.startsWith('http') ? raw : getAssetPath(raw)
}

const COVER_PALETTES = [
  { bg: '#E9D8C3', accent: '#B8672E', ink: '#2A160E' },
  { bg: '#2A160E', accent: '#C79A52', ink: '#FFFCF7' },
  { bg: '#F4EAE0', accent: '#9E2B35', ink: '#2A160E' },
  { bg: '#E8DDD0', accent: '#68493A', ink: '#2A160E' },
]

function CoffeeArticleCover({ index = 0, category = 'Warta' }) {
  const palette = COVER_PALETTES[index % COVER_PALETTES.length]
  const variant = index % 3

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden p-5"
      style={{ backgroundColor: palette.bg, color: palette.ink }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 320 200" fill="none" className="absolute inset-0 h-full w-full opacity-25">
        {variant === 0 && (
          <>
            <circle cx="240" cy="70" r="56" stroke={palette.accent} strokeWidth="4" />
            <circle cx="240" cy="70" r="36" stroke={palette.ink} strokeWidth="1.5" strokeDasharray="6 6" />
            <path d="M-20 150 C 60 90, 140 190, 240 120 C 280 92, 310 110, 340 96" stroke={palette.accent} strokeWidth="3" />
          </>
        )}
        {variant === 1 && (
          <>
            <path d="M0 60 C 90 10, 180 120, 320 40" stroke={palette.accent} strokeWidth="3.5" />
            <path d="M0 110 C 100 60, 190 170, 320 90" stroke={palette.ink} strokeWidth="2" />
            <ellipse cx="75" cy="145" rx="22" ry="30" fill={palette.accent} opacity="0.4" />
          </>
        )}
        {variant === 2 && (
          <>
            <circle cx="80" cy="100" r="64" stroke={palette.accent} strokeWidth="3" />
            <path d="M180 40 C 220 80, 220 120, 280 160" stroke={palette.ink} strokeWidth="2.5" />
            <circle cx="250" cy="60" r="18" fill={palette.accent} opacity="0.45" />
          </>
        )}
      </svg>
      <span className="relative z-10 rounded-full bg-[var(--bg-surface)]/90 px-4 py-1.5 font-display text-sm font-bold text-[#2A160E] shadow-sm">
        {category}
      </span>
    </div>
  )
}

const formatStamp = (value) => {
  if (!value) return 'Terbaru'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Terbaru'
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}

const KSNewsSection = ({ news = [], config = {}, labels = {} }) => {
  const [selectedNews, setSelectedNews] = useState(null)
  const reduceMotion = useReducedMotion()
  const closeButtonRef = useRef(null)

  const displayNews = config?.news_items?.length > 0
    ? [...config.news_items].reverse().slice(0, 9)
    : (Array.isArray(news) && news.length > 0 ? [...news].reverse().slice(0, 9) : [])

  const featured = displayNews[0] || null
  const rest = displayNews.slice(1, 5)
  const title = config?.news_title || labels?.news_label || 'Warta & Rilis'
  const description = labels?.news_desc || ''

  useEffect(() => {
    if (!selectedNews) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setSelectedNews(null)
    }
    window.addEventListener('keydown', onKeyDown)
    closeButtonRef.current?.focus()
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedNews])

  const renderMedia = (item, idx, fallbackToGroup = false) => {
    if (isValidArticleImage(item?.image_url)) {
      return (
        <img
          src={resolveArticleImage(item.image_url)}
          alt={item.title || 'Berita Kohi Sekai'}
          width="900"
          height="562"
          loading="lazy"
          className="h-full w-full object-cover object-[center_24%] transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          onError={(event) => {
            event.currentTarget.onerror = null
            event.currentTarget.src = getAssetPath('/images/members/group.webp')
          }}
        />
      )
    }
    if (fallbackToGroup) {
      return (
        <img
          src={getAssetPath('/images/members/group.webp')}
          alt={item?.title || 'Kohi Sekai'}
          width="900"
          height="562"
          loading="lazy"
          className="h-full w-full object-cover object-[center_24%] transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      )
    }
    return <CoffeeArticleCover index={idx} category={item?.category || 'Warta'} />
  }

  return (
    <section className="relative overflow-hidden bg-[var(--bg-canvas)] py-16 lg:py-24">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <div className="flex flex-col gap-3 pb-8 sm:flex-row sm:items-end sm:justify-between">
          <h2
            className="font-display font-black tracking-[-0.02em] text-[var(--text-primary)]"
            style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)', lineHeight: 1.02 }}
          >
            {title}
          </h2>
          {description && (
            <p className="max-w-sm text-base leading-relaxed text-[var(--text-secondary)]">
              {description}
            </p>
          )}
        </div>

        {displayNews.length > 0 ? (
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Featured Magazine Cover Story */}
            <article className={rest.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'}>
              <button
                type="button"
                onClick={() => setSelectedNews(featured)}
                className="group block w-full overflow-hidden rounded-[36px] bg-[var(--bg-surface)] p-4 text-left shadow-[0_18px_44px_rgba(42,22,14,0.10)] transition-transform hover:-translate-y-1 sm:p-6 dark:bg-[var(--surface)]"
              >
                <div className="aspect-[16/10] w-full overflow-hidden rounded-[24px] bg-[var(--bg-surface-alt)]">
                  {renderMedia(featured, 0, true)}
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <span className="rounded-full bg-[var(--accent-cherry)] px-4 py-1 text-xs font-bold text-white">
                    {featured.category || 'Sorotan Utama'}
                  </span>
                  <span className="text-sm font-medium text-[var(--text-secondary)]">
                    {formatStamp(featured.published_at || featured.date)}
                  </span>
                </div>

                <h3 className="mt-3 font-display text-2xl font-bold leading-snug text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-primary)] sm:text-4xl">
                  {featured.title}
                </h3>

                {featured.content && (
                  <p className="mt-3 line-clamp-3 text-base leading-relaxed text-[var(--text-secondary)]">
                    {featured.content}
                  </p>
                )}

                <span className="mt-5 inline-flex items-center rounded-full bg-[var(--bg-surface-alt)] px-5 py-2 text-sm font-bold text-[var(--text-primary)] dark:bg-[var(--background)]">
                  Baca Selengkapnya
                </span>
              </button>
            </article>

            {/* Secondary Magazine Cards */}
            {rest.length > 0 && (
              <div className="flex flex-col gap-5 lg:col-span-5">
                {rest.map((item, idx) => (
                  <article key={item.id || idx}>
                    <button
                      type="button"
                      onClick={() => setSelectedNews(item)}
                      className="group flex w-full items-center gap-4 rounded-[28px] bg-[var(--bg-surface)] p-4 text-left shadow-[0_10px_28px_rgba(42,22,14,0.08)] transition-transform hover:-translate-y-0.5 dark:bg-[var(--surface)]"
                    >
                      <div className="h-24 w-28 shrink-0 overflow-hidden rounded-[18px] bg-[var(--bg-surface-alt)]">
                        {renderMedia(item, idx + 1, false)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[var(--accent-primary)]">
                          <span>{item.category || 'Berita'}</span>
                          <span className="text-[var(--text-secondary)]">
                            · {formatStamp(item.published_at || item.date)}
                          </span>
                        </div>
                        <h4 className="mt-1 font-display text-lg font-bold leading-snug text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-primary)]">
                          {item.title}
                        </h4>
                        {item.content && (
                          <p className="mt-1 line-clamp-2 text-sm text-[var(--text-secondary)]">
                            {item.content}
                          </p>
                        )}
                      </div>
                    </button>
                  </article>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-[32px] bg-[var(--bg-surface)] px-6 py-14 text-center shadow-[0_12px_28px_rgba(42,22,14,0.08)] dark:bg-[var(--surface)]">
            <p className="text-base font-medium text-[var(--text-secondary)]">
              Belum ada rilis berita terbaru.
            </p>
          </div>
        )}
      </div>

      {/* Editorial Article Reader Modal */}
      <AnimatePresence>
        {selectedNews && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            onClick={() => setSelectedNews(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="news-modal-title"
          >
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              data-lenis-prevent
              className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-[36px] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_24px_60px_rgba(0,0,0,0.35)] dark:bg-[var(--surface)]"
            >
              <div className="sticky top-0 z-10 flex items-center justify-between bg-[var(--bg-surface)]/95 px-6 py-4 dark:bg-[var(--surface)]">
                <span className="rounded-full bg-[var(--bg-surface-alt)] px-4 py-1.5 text-xs font-bold text-[var(--accent-primary)] dark:bg-[var(--background)]">
                  {selectedNews.category || 'Warta Kohi Sekai'} · {formatStamp(selectedNews.published_at || selectedNews.date)}
                </span>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setSelectedNews(null)}
                  aria-label="Tutup artikel"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg-surface-alt)] text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-contrast-band)] hover:text-[var(--text-on-dark)] dark:bg-[var(--background)]"
                >
                  <FaTimes />
                </button>
              </div>

              <div className="p-6 pt-2 sm:p-8 sm:pt-2">
                <div className="aspect-[16/9] w-full overflow-hidden rounded-[24px] bg-[var(--bg-surface-alt)]">
                  {renderMedia(selectedNews, 0, true)}
                </div>
                <h3 id="news-modal-title" className="mt-6 font-display text-2xl font-bold leading-tight text-[var(--text-primary)] sm:text-3xl">
                  {selectedNews.title}
                </h3>
                <div className="mt-4 whitespace-pre-line text-base leading-relaxed text-[var(--text-secondary)]">
                  {selectedNews.content}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

export default KSNewsSection
