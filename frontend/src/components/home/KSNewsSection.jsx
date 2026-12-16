import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FaArrowLeft, FaArrowRight, FaInstagram } from 'react-icons/fa'
import { assetUrl } from '../home-v2/homeUtils'
import { findSocialUrl } from '../home-v2/socialUtils'
import { formatNewsDateTime, resolveNewsTimestamp } from '../../shared/newsUtils'
import { LinenArchBackdrop } from './SectionBackdrops'

const isValidNewsImage = (url) => {
  if (!url) return false
  const raw = String(url).trim().toLowerCase()
  return Boolean(raw && !raw.includes('placeholder'))
}

const resolveInstagramFallback = (config = {}) => {
  return findSocialUrl(config?.social_links, 'insta') || 'https://instagram.com/kohisekai'
}

const KSNewsSection = ({ news = [], config = {}, labels = {} }) => {
  const railRef = useRef(null)
  const dragRef = useRef({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    distance: 0,
    preventClick: false,
  })
  const [isDragging, setIsDragging] = useState(false)
  const [scrollState, setScrollState] = useState({
    start: true,
    end: false,
  })

  const items = useMemo(() => {
    if (Array.isArray(config?.news_items)) {
      return config.news_items
        .filter((item) => item && (String(item.title || '').trim() || String(item.image_url || '').trim()))
        .slice(0, 9)
    }
    if (Array.isArray(news) && news.length > 0) {
      return news.slice(0, 9)
    }
    return []
  }, [config?.news_items, news])

  const fallbackIg = useMemo(() => resolveInstagramFallback(config), [config])
  const rawHeading = String(config?.news_title || labels?.news_label || '').trim()
  const heading = !rawHeading || /^kabar\s+terbaru$/i.test(rawHeading) ? 'News' : rawHeading

  const getCardStep = useCallback(() => {
    const node = railRef.current
    if (!node) return 340
    const firstCard = node.querySelector('[data-news-card]')
    const styles = window.getComputedStyle(node)
    const gap = parseFloat(styles.columnGap || styles.gap || '18') || 18
    if (firstCard) {
      return firstCard.getBoundingClientRect().width + gap
    }
    return Math.max(300, Math.round(node.clientWidth * 0.72))
  }, [])

  const updateScrollState = useCallback(() => {
    const node = railRef.current
    if (!node) return
    const max = Math.max(0, node.scrollWidth - node.clientWidth)
    const hasOverflow = max > 4

    setScrollState({
      start: node.scrollLeft <= 4,
      end: !hasOverflow || node.scrollLeft >= max - 4,
    })
  }, [])

  useEffect(() => {
    updateScrollState()
    const node = railRef.current
    if (!node) return undefined

    node.addEventListener('scroll', updateScrollState, { passive: true })
    window.addEventListener('resize', updateScrollState)

    let ro
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateScrollState)
      ro.observe(node)
    }

    return () => {
      node.removeEventListener('scroll', updateScrollState)
      window.removeEventListener('resize', updateScrollState)
      ro?.disconnect()
    }
  }, [updateScrollState, items.length])

  useEffect(() => {
    const handleMouseMove = (e) => {
      const drag = dragRef.current
      const node = railRef.current
      if (!drag.active || !node) return
      const dx = e.clientX - drag.startX
      drag.distance = Math.max(drag.distance, Math.abs(dx))
      if (drag.distance > 6) {
        drag.preventClick = true
        setIsDragging(true)
      }
      node.scrollLeft = drag.startScrollLeft - dx
    }

    const handleMouseUp = () => {
      const drag = dragRef.current
      if (!drag.active) return
      drag.active = false
      setIsDragging(false)
      window.setTimeout(() => {
        dragRef.current.preventClick = false
        dragRef.current.distance = 0
      }, 0)
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
    window.addEventListener('blur', handleMouseUp)
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
      window.removeEventListener('blur', handleMouseUp)
    }
  }, [])

  const handleMouseDown = (e) => {
    if (e.button !== 0 || !railRef.current) return
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: railRef.current.scrollLeft,
      distance: 0,
      preventClick: false,
    }
  }

  const slideBy = (direction) => {
    const node = railRef.current
    if (!node) return
    node.scrollBy({ left: direction * getCardStep(), behavior: 'smooth' })
  }

  const handleRailKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      slideBy(1)
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      slideBy(-1)
    }
  }

  const desktopCardWidthClass =
    items.length > 3
      ? 'lg:w-[calc((100%-36px)/3.22)]'
      : 'lg:w-[calc((100%-36px)/3)]'

  return (
    <section
      id="kabar"
      className="relative overflow-hidden border-t border-[var(--border-section)] bg-[var(--bg-surface)] py-16 lg:py-24"
      aria-label="News Kohi Sekai"
    >
      <LinenArchBackdrop />

      <div className="ks-shell relative z-10">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-section)] pb-5">
          <h2 className="ks-zine-title">{heading}</h2>

          {items.length > 1 ? (
            <div className="flex items-center gap-2" role="group" aria-label="Navigasi carousel berita">
              <button
                type="button"
                onClick={() => slideBy(-1)}
                disabled={scrollState.start}
                aria-label="Geser berita sebelumnya"
                className="flex h-11 w-11 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-primary)] shadow-sm transition-colors hover:border-[var(--accent-action)] hover:bg-[var(--accent-action)] hover:text-[var(--on-primary)] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <FaArrowLeft size={14} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => slideBy(1)}
                disabled={scrollState.end}
                aria-label="Geser berita berikutnya"
                className="flex h-11 w-11 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-primary)] shadow-sm transition-colors hover:border-[var(--accent-action)] hover:bg-[var(--accent-action)] hover:text-[var(--on-primary)] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <FaArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </div>

        {items.length === 0 ? (
          <div data-testid="news-empty-skeleton">
            <p className="mb-6 text-sm text-[var(--text-secondary)]">
              Belum ada update berita terbaru.
            </p>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
              {[0, 1, 2].map((slot) => (
                <div
                  key={slot}
                  className={
                    slot === 1
                      ? 'hidden sm:block'
                      : slot === 2
                        ? 'hidden lg:block'
                        : 'block'
                  }
                >
                  <div className="flex aspect-[4/5] flex-col items-center justify-center gap-3 rounded-[6px] border border-dashed border-[var(--border-card)] bg-[var(--bg-canvas)] p-6 text-center">
                    <div className="flex h-11 w-11 items-center justify-center rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)]">
                      <FaInstagram size={16} />
                    </div>
                    <span className="ks-mono-label text-[10px] text-[var(--text-muted)]">
                      Menunggu Update
                    </span>
                  </div>
                  <div className="mt-3.5 space-y-2">
                    <div className="h-4 w-4/5 rounded-[2px] bg-[var(--bg-surface-alt)]" />
                    <div className="h-4 w-1/2 rounded-[2px] bg-[var(--bg-surface-alt)]" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            <div
              ref={railRef}
              tabIndex={0}
              role="region"
              aria-roledescription="carousel"
              aria-label="Daftar update berita"
              onMouseDown={handleMouseDown}
              onKeyDown={handleRailKeyDown}
              onDragStart={(e) => e.preventDefault()}
              className={`ks-rail focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-action)] ${isDragging ? 'is-dragging cursor-grabbing' : 'cursor-grab'
                }`}
              data-lenis-prevent
            >
              {items.map((item, idx) => {
                const igHref =
                  String(item?.ig_link || item?.instagram_url || item?.link || item?.url || '').trim() ||
                  fallbackIg
                const imgSrc = isValidNewsImage(item?.image_url)
                  ? assetUrl(item.image_url, '/images/members/group.webp')
                  : assetUrl('/images/members/group.webp')
                const rawDate = resolveNewsTimestamp(item)
                const formattedDate = formatNewsDateTime(item)

                return (
                  <a
                    key={item.id || item.slug || idx}
                    data-news-card
                    href={igHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    draggable={false}
                    onClick={(e) => {
                      if (dragRef.current.preventClick || dragRef.current.distance > 6) {
                        e.preventDefault()
                        e.stopPropagation()
                      }
                    }}
                    className={`group block w-[78vw] max-w-[320px] shrink-0 sm:w-[44vw] sm:max-w-[340px] lg:max-w-none ${desktopCardWidthClass}`}
                    aria-label={`Buka ${item.title || 'berita'} di Instagram`}
                  >
                    <div className="relative aspect-[4/5] overflow-hidden rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)]">
                      <img
                        src={imgSrc}
                        alt={item.title || 'News Kohi Sekai'}
                        width="640"
                        height="800"
                        loading="lazy"
                        draggable={false}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
                        onError={(e) => {
                          e.currentTarget.onerror = null
                          e.currentTarget.src = '/images/members/group.webp'
                        }}
                      />

                      <div
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-[56%]"
                        style={{
                          background:
                            'linear-gradient(to top, rgba(23, 18, 15, 0.94) 0%, rgba(23, 18, 15, 0.58) 54%, rgba(23, 18, 15, 0) 100%)',
                        }}
                        aria-hidden="true"
                      />

                      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-4 sm:p-5">
                        {formattedDate ? (
                          <time
                            dateTime={rawDate}
                            className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-[0.1em] tabular-nums text-[#E8944A]"
                          >
                            {formattedDate}
                          </time>
                        ) : null}
                        <h3 className="line-clamp-2 text-base font-bold leading-snug text-[#F5E6D3] sm:text-lg">
                          {item.title}
                        </h3>
                      </div>
                    </div>
                  </a>
                )
              })}
            </div>
          </>
        )}
      </div>
    </section>
  )
}

export default KSNewsSection
