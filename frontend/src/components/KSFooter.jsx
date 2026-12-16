import { useEffect, useState } from 'react'
import { FaArrowUp } from 'react-icons/fa'
import { Link } from 'react-router-dom'
import api from '../lib/api'
import { formatSocialName, normalizeSocialUrl, parseSocialLinks } from './home-v2/socialUtils'
import CoffeePatternBg from './ui/CoffeePatternBg'

const PAGES = [
  { name: 'Home', href: '/' },
  { name: 'About Us', href: '/about' },
  { name: 'Shop', href: '/shop' },
  { name: 'Music', href: '/music' },
]

const KSFooter = ({ config: propConfig }) => {
  const [fetchedConfig, setFetchedConfig] = useState(null)

  useEffect(() => {
    if (propConfig && Object.keys(propConfig).length > 0) return undefined
    let mounted = true
    api.get('/config').then((res) => {
      if (!mounted) return
      const raw = res.data?.data || {}
      const parsed = {}
      Object.keys(raw).forEach((key) => {
        try {
          parsed[key] = JSON.parse(raw[key])
        } catch {
          parsed[key] = raw[key]
        }
      })
      setFetchedConfig(parsed)
    }).catch(() => { })
    return () => {
      mounted = false
    }
  }, [propConfig])

  const activeConfig = propConfig && Object.keys(propConfig).length > 0 ? propConfig : (fetchedConfig || {})
  const footer = activeConfig.footer_settings || activeConfig || {}
  const socials = parseSocialLinks(activeConfig.social_links)
    .map((item) => ({ ...item, href: normalizeSocialUrl(item?.url) }))
    .filter((item) => item && item.href)
  const year = new Date().getFullYear()
  const creatorHandle = (footer.creator_text || '').trim() || '@ikifer'
  const creatorUrl = normalizeSocialUrl(footer.creator_url) || 'https://instagram.com/ikifer'

  const handleBackToTop = () => {
    if (typeof window !== 'undefined' && window.__lenis?.scrollTo) {
      window.__lenis.scrollTo(0, { duration: 1.05 })
      return
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer
      className="relative z-10 overflow-hidden border-t border-[var(--border-section)] bg-[var(--bg-surface)] pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] pt-10 text-[var(--text-primary)] md:py-10"
      aria-label="Footer Kohi Sekai"
    >
      <CoffeePatternBg variant="footer-liquid" />

      <div className="relative z-10 mx-auto w-full max-w-[1380px] px-4 md:px-6 lg:px-10">
        <div className="grid gap-8 border-b border-[var(--border-subtle)] pb-8 md:grid-cols-[1.45fr_0.8fr_0.8fr_auto] md:items-start">
          <div>
            <Link
              to="/"
              aria-label="Kohi Sekai, beranda"
              className="ks-zine-display inline-flex min-h-[44px] items-center gap-1.5 text-3xl leading-none tracking-[-0.02em] transition-opacity hover:opacity-85 sm:text-4xl"
            >
              <span className="text-[var(--text-primary)]">KOHI</span>
              <span className="text-[var(--accent-primary)]">SEKAI</span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
              {footer.brand_description || 'Seperti kopi, kami hadir untuk beri tambahan energi.'}
            </p>
            {footer.location ? (
              <p className="mt-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                {footer.location}
              </p>
            ) : null}
          </div>

          <nav aria-label="Menu">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
              Menu
            </span>
            <ul className="mt-2 space-y-0.5 text-sm font-medium text-[var(--text-secondary)] md:mt-3.5 md:space-y-1.5">
              {PAGES.map((item) => (
                <li key={item.href}>
                  <Link
                    to={item.href}
                    className="group inline-flex min-h-[44px] items-center gap-1.5 py-1 transition-colors hover:text-[var(--accent-text)] md:min-h-0"
                  >
                    <span>{item.name}</span>
                    <span className="font-mono text-xs opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {socials.length > 0 ? (
            <nav aria-label="Social Media">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                Social Media
              </span>
              <ul className="mt-2 space-y-0.5 text-sm font-medium text-[var(--text-secondary)] md:mt-3.5 md:space-y-1.5">
                {socials.map((entry) => (
                  <li key={`${entry.platform}-${entry.url}`}>
                    <a
                      href={entry.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex min-h-[44px] items-center gap-1.5 py-1 transition-colors hover:text-[var(--accent-text)] md:min-h-0"
                    >
                      <span>{formatSocialName(entry)}</span>
                      <span className="font-mono text-xs opacity-60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" aria-hidden="true">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : <div />}

          <div className="flex items-center justify-between gap-4 md:flex-col md:items-end md:gap-3.5">
            <button
              type="button"
              onClick={handleBackToTop}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] px-4 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-action)] hover:text-[var(--accent-text)]"
            >
              <span>Back to Top</span>
              <FaArrowUp size={10} aria-hidden="true" />
            </button>

            <Link
              to="/admin/login"
              className="inline-flex min-h-[44px] items-center font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--text-muted)] transition-colors hover:text-[var(--accent-text)] md:min-h-0"
            >
              Staff Login
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 pt-5 text-xs font-medium text-[var(--text-muted)]">
          <span>{footer.copyright_text || `© ${year} Kohi Sekai. All rights reserved.`}</span>
          <a
            href={creatorUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center text-xs font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--accent-text)] md:min-h-0"
          >
            Site by {creatorHandle}
          </a>
        </div>
      </div>
    </footer>
  )
}

export default KSFooter
