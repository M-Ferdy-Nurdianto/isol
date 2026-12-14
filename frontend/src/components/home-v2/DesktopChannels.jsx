import { socialLabel, whatsappLink } from './socialUtils'

function formatSocialName(entry) {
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

function formatDisplayPhone(phone) {
  const raw = String(phone || '').trim()
  if (!raw) return ''
  const digits = raw.replace(/\D/g, '')
  if (digits.startsWith('62') && digits.length >= 10) {
    return `+${digits.slice(0, 2)} ${digits.slice(2, 5)}-${digits.slice(5, 9)}-${digits.slice(9)}`
  }
  return raw
}

export default function DesktopChannels({ config = {} }) {
  const socials = Array.isArray(config.social_links)
    ? config.social_links.filter((item) => item && item.url)
    : []
  const contact = config.faq_cp || {}
  const wa = whatsappLink(contact.phone)
  const displayPhone = formatDisplayPhone(contact.phone)

  return (
    <section id="kanal" className="relative bg-transparent py-20 lg:py-28">
      <div className="ks-shell space-y-20 lg:space-y-24">
        {/* 1. Social Media */}
        <div className="border-t border-[var(--border-subtle)] pt-12 lg:pt-16">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--primary)]">
                Social Media
              </p>
              <h2 className="mt-3 font-display text-[clamp(2rem,3.4vw,3rem)] font-black leading-[1.05] tracking-[-0.03em] text-[var(--text-primary)]">
                Stay updated bareng Kohi Sekai.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
              Info schedule panggung, new release, sampai update merch dan cheki semuanya dishare lewat official social media kita.
            </p>
          </div>

          {socials.length > 0 ? (
            <ul className="mt-10 grid border-t border-[var(--border-subtle)] sm:grid-cols-2 lg:grid-cols-4">
              {socials.map((entry) => (
                <li key={`${entry.platform}-${entry.url}`} className="border-b border-[var(--border-subtle)] sm:odd:pr-6 lg:pr-6">
                  <a
                    href={entry.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block py-5 transition-colors"
                  >
                    <span className="block text-base font-extrabold text-[var(--text-primary)] transition-colors group-hover:text-[var(--primary)]">
                      {formatSocialName(entry)}
                    </span>
                    <span className="mt-1 block truncate text-sm font-medium text-[var(--text-secondary)] transition-colors group-hover:text-[var(--text-primary)]">
                      {entry.label || entry.url.replace(/^https?:\/\//, '')}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-8 border-t border-[var(--border-subtle)] pt-4 text-sm text-[var(--text-secondary)]">
              Social media belum diatur di CMS.
            </p>
          )}
        </div>

        {/* 2. Management & Booking Contact */}
        <div className="border-t border-[var(--border-subtle)] pt-12 lg:pt-16">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--primary)]">
              Management &amp; Booking
            </p>
            <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.25rem)] font-black leading-[1.05] tracking-[-0.03em] text-[var(--text-primary)]">
              Mau booking atau collab bareng Kohi Sekai?
            </h2>
            <p className="ks-body mt-4 text-[var(--text-secondary)]">
              Buat kebutuhan event, performance, brand collab, atau project lainnya, langsung aja hubungi team management kita.
            </p>

            {wa ? (
              <div className="mt-8 pt-2">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                  WhatsApp · {contact.name || 'Admin Kohi Sekai'}
                </p>
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ks-link-line mt-2 inline-flex font-display text-2xl font-black tracking-[-0.02em] text-[var(--text-primary)] transition-colors hover:text-[var(--primary)]"
                >
                  {displayPhone || contact.name || 'Chat via WhatsApp'}
                </a>
                <p className="mt-3 max-w-lg text-sm leading-relaxed text-[var(--text-secondary)]">
                  {contact.note || 'Jangan lupa infoin tanggal, lokasi event, dan detail acaranya ya biar team kita gampang follow up.'}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}
