import { Link } from 'react-router-dom'
import { socialIcon, socialLabel } from '../../../components/home-v2/socialUtils'

const NAV = [
  { name: 'Home', href: '/' },
  { name: 'About', href: '/about' },
  { name: 'Shop', href: '/shop' },
  { name: 'Music', href: '/music' },
]

export default function MobileFooter({ config = {} }) {
  const footer = config.footer_settings || {}
  const socials = Array.isArray(config.social_links)
    ? config.social_links.filter((item) => item && item.url)
    : []
  const year = new Date().getFullYear()

  return (
    <footer className="relative overflow-hidden bg-[var(--bg-contrast-band)] px-5 pt-10 text-[var(--text-on-dark)]" style={{ paddingBottom: 'calc(96px + env(safe-area-inset-bottom, 0px))' }}>
      <Link to="/" className="font-display text-xl font-black tracking-[-0.03em]" aria-label="Kohi Sekai, beranda">
        KOHI SEKAI
      </Link>
      <p className="mt-3 max-w-[34ch] text-sm leading-relaxed text-[var(--text-on-dark-muted)]">
        {footer.brand_description || 'Idol group asal Yogyakarta. Tiga rasa di satu panggung.'}
      </p>

      <nav aria-label="Navigasi footer" className="mt-5 flex flex-wrap gap-x-4 gap-y-1">
        {NAV.map((item) => (
          <Link key={item.href} to={item.href} className="inline-flex min-h-[44px] items-center text-sm font-bold text-[var(--text-on-dark)]/75">
            {item.name}
          </Link>
        ))}
      </nav>

      <div className="mt-4 flex flex-wrap gap-3">
        {socials.map((entry) => {
          const Icon = socialIcon(entry.platform)
          return (
            <a
              key={`${entry.platform}-${entry.url}`}
              href={entry.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={socialLabel(entry)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--text-on-dark)]/25 text-[var(--text-on-dark)]/75"
            >
              {Icon ? <Icon size={14} aria-hidden="true" /> : <span aria-hidden="true">•</span>}
            </a>
          )
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--text-on-dark)]/15 pt-4 text-[11px] font-semibold text-[var(--text-on-dark)]/45">
        <p>{footer.copyright_text || `© ${year} Kohi Sekai. All rights reserved.`}</p>
        <Link to="/admin/login" className="inline-flex min-h-[44px] items-center">Login Staff</Link>
      </div>

      <p className="mt-2 whitespace-nowrap font-display text-[22vw] font-black leading-[0.72] tracking-[-0.06em] text-[var(--text-on-dark)]/[0.06]" aria-hidden="true">
        KOHI SEKAI
      </p>
    </footer>
  )
}
