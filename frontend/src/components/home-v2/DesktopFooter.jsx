import { Link } from 'react-router-dom'
import { socialLabel } from './socialUtils'

const PAGES = [
  ['Home', '/'],
  ['About Us', '/about'],
  ['Shop', '/shop'],
  ['Music', '/music'],
]

const FALLBACK_SOCIALS = [
  ['Instagram', 'https://instagram.com/kohisekai'],
  ['TikTok', 'https://tiktok.com/@kohisekai'],
  ['YouTube', 'https://youtube.com/@kohisekai'],
  ['X', 'https://x.com/kohisekai'],
]

const linkClass =
  'inline-block rounded-md py-1.5 text-sm font-semibold text-[var(--text-on-dark-muted)] dark:text-[var(--text-secondary)] transition-colors hover:text-[var(--primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--primary)]'

function formatSocialLabel(entry) {
  const label = socialLabel(entry)
  const lower = label.toLowerCase()
  if (lower === 'instagram') return 'Instagram'
  if (lower === 'tiktok') return 'TikTok'
  if (lower === 'youtube') return 'YouTube'
  if (lower === 'spotify') return 'Spotify'
  if (lower === 'whatsapp') return 'WhatsApp'
  if (lower === 'x') return 'X'
  return label.charAt(0).toUpperCase() + label.slice(1)
}

export default function DesktopFooter({ config = {} }) {
  const footer = config.footer_settings || {}
  const cmsSocials = Array.isArray(config.social_links)
    ? config.social_links
        .filter((item) => item && item.url)
        .map((item) => [formatSocialLabel(item), item.url])
    : []
  const socials = cmsSocials.length > 0 ? cmsSocials : FALLBACK_SOCIALS
  const year = new Date().getFullYear()

  return (
    <footer className="relative z-10 border-t border-[var(--border)] bg-[var(--bg-contrast-band)] text-[var(--text-on-dark)] dark:bg-[var(--surface)] dark:text-[var(--text-primary)]">
      <div className="ks-shell pb-8 pt-16 lg:pt-20">
        <div className="grid gap-12 md:grid-cols-[1fr_auto_auto] md:gap-24">
          <div className="max-w-md">
            <Link
              to="/"
              className="inline-block font-display text-3xl font-black tracking-[-0.03em]"
              aria-label="Kohi Sekai, beranda"
            >
              KOHI <span className="text-[var(--primary)]">SEKAI</span>
            </Link>
            <p className="mt-4 text-base leading-relaxed text-[var(--text-on-dark-muted)] dark:text-[var(--text-secondary)]">
              {footer.brand_description || 'Seperti kopi, kami hadir untuk beri tambahan energi.'}
            </p>
          </div>

          <nav aria-label="Halaman">
            <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-[var(--text-on-dark-muted)] dark:text-[var(--text-secondary)]">
              Halaman
            </h2>
            <ul>
              {PAGES.map(([label, to]) => (
                <li key={to}>
                  <Link to={to} className={linkClass}>{label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Kanal resmi">
            <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-[var(--text-on-dark-muted)] dark:text-[var(--text-secondary)]">
              Kanal Resmi
            </h2>
            <ul>
              {socials.map(([label, href]) => (
                <li key={`${label}-${href}`}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-[var(--text-on-dark)]/15 dark:border-[var(--border)] pt-6 text-sm text-[var(--text-on-dark-muted)] dark:text-[var(--text-secondary)] sm:flex-row sm:items-center sm:justify-between">
          <p>{footer.copyright_text || `© ${year} Kohi Sekai. All rights reserved.`}</p>
          <div className="flex items-center gap-4">
            <a
              href={footer.creator_url || 'https://instagram.com/ikifer'}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              {footer.creator_text ? `Site by ${footer.creator_text}` : 'Site by @ikifer'}
            </a>
            <Link to="/admin/login" className={linkClass}>Login Staff</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
