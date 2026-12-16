import { FaWhatsapp, FaEnvelope } from 'react-icons/fa'
import { assetUrl } from '../home-v2/homeUtils'
import {
  formatSocialName,
  normalizeSocialUrl,
  parseSocialLinks,
  socialIcon,
  whatsappLink,
} from '../home-v2/socialUtils'

function formatDisplayPhone(phone) {
  const raw = String(phone || '').trim()
  if (!raw) return ''
  const digits = raw.replace(/\D/g, '')
  if (digits.startsWith('62') && digits.length >= 10) {
    return `+${digits.slice(0, 2)} ${digits.slice(2, 5)}-${digits.slice(5, 9)}-${digits.slice(9)}`
  }
  return raw
}

function resolveHandle(entry) {
  if (entry?.label) return String(entry.label).trim()
  try {
    const parsed = new URL(normalizeSocialUrl(entry?.url))
    const seg = parsed.pathname.replace(/^\/+|\/+$/g, '').split('/')[0]
    if (!seg) return ''
    return seg.startsWith('@') ? seg : `@${seg}`
  } catch {
    return ''
  }
}

const KSSocialSection = ({ config = {}, labels = {} }) => {
  const socials = parseSocialLinks(config.social_links)
    .map((item) => ({ ...item, href: normalizeSocialUrl(item?.url) }))
    .filter((item) => item && item.href)
  const contact = config.faq_cp || {}
  const wa = whatsappLink(contact.phone)
  const displayPhone = formatDisplayPhone(contact.phone)
  const contactEmail = String(contact.email || '').trim()
  const instagramUrl =
    socials.find((s) => String(s?.platform || '').toLowerCase().includes('insta'))?.href || ''

  const groupPhotoUrl = assetUrl(
    config?.group_photo?.url || config?.about_us?.images?.[0],
    '/images/members/group.webp'
  )

  return (
    <section id="kanal" className="border-t border-[var(--border-section)] bg-[var(--bg-canvas)] py-16 lg:py-24" aria-label="Official Contact and Social Media">
      <div className="ks-shell">
        <div className="overflow-hidden rounded-[6px] bg-[var(--bg-contact-banner)] p-6 sm:p-10 lg:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <span className="inline-block text-xs font-bold uppercase tracking-[0.14em] text-[var(--contact-banner-kicker)]">
                Official Contact
              </span>
              <h2
                className="ks-zine-display mt-3 text-[var(--text-primary)]"
                style={{ fontSize: 'clamp(2.1rem, 4.3vw, 3.6rem)', lineHeight: 0.96 }}
              >
                {String(labels?.contact_title || '').trim() || 'Ingin bekerja sama dengan Kohi Sekai?'}
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {String(labels?.contact_desc || '').trim() ||
                  'Untuk keperluan event, booking panggung, atau kolaborasi, silakan hubungi tim manajemen Kohi Sekai.'}
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="aspect-[16/10] overflow-hidden rounded-[6px] bg-[var(--bg-surface)] sm:aspect-[4/3]">
                <img
                  src={groupPhotoUrl}
                  alt={config?.group_photo?.overlay_text || 'Kohi Sekai Official Group'}
                  width="800"
                  height="600"
                  loading="lazy"
                  className="h-full w-full object-cover object-[center_22%]"
                  onError={(e) => {
                    e.currentTarget.onerror = null
                    e.currentTarget.src = '/images/members/group.webp'
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-[var(--border-subtle)] pt-12 lg:mt-14 lg:pt-14">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <span className="block text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent-text)]">
                Management{contact.name ? ` · ${contact.name}` : ''}
              </span>

              <h3 className="ks-zine-display mt-3 max-w-2xl text-3xl leading-[0.98] text-[var(--text-primary)] sm:text-4xl">
                Hubungi manajemen Kohi Sekai untuk kebutuhan event, booking, dan kolaborasi.
              </h3>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {contact.note ||
                  'Tim manajemen kami siap membantu koordinasi jadwal tampil, penampilan festival, kerja sama brand, dan keperluan media.'}
              </p>

              <div className="mt-7 flex flex-col items-start gap-4">
                {wa ? (
                  <div className="flex flex-wrap items-center gap-5">
                    <a
                      href={wa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ks-zine-display inline-flex min-h-[44px] items-center border-b-2 border-[var(--text-primary)] pb-1 text-3xl tabular-nums text-[var(--text-primary)] transition-colors hover:border-[var(--accent-text)] hover:text-[var(--accent-text)] sm:text-4xl"
                    >
                      {displayPhone}
                    </a>

                    <a
                      href={wa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ks-zine-btn ks-zine-btn-solid"
                    >
                      <FaWhatsapp size={15} aria-hidden="true" />
                      Chat via WhatsApp
                    </a>
                  </div>
                ) : null}

                {contactEmail ? (
                  <a
                    href={`mailto:${contactEmail}`}
                    className="inline-flex min-h-[44px] items-center gap-2.5 border-b-2 border-[var(--border-strong)] pb-1 text-lg font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-text)] hover:text-[var(--accent-text)] sm:text-xl"
                  >
                    <FaEnvelope size={16} aria-hidden="true" />
                    {contactEmail}
                  </a>
                ) : null}

                {!wa && !contactEmail && instagramUrl ? (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ks-zine-btn ks-zine-btn-solid"
                  >
                    DM Instagram Resmi
                  </a>
                ) : null}
              </div>

              <p className="mt-5 max-w-xl text-xs leading-relaxed text-[var(--text-muted)]">
                Sertakan tanggal dan kota acara, jenis kerja sama, serta perkiraan jadwal agar tim kami bisa segera menindaklanjuti.
              </p>
            </div>

            <div className="lg:col-span-5">
              <span className="block text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent-text)]">
                Social Media
              </span>

              <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                {labels?.social_desc ||
                  'Ikuti update panggung, konten behind the scenes, dan aktivitas harian Kohi Sekai.'}
              </p>

              {socials.length > 0 ? (
                <ul className="mt-5 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
                  {socials.map((entry) => {
                    const Icon = socialIcon(entry.platform)
                    const name = formatSocialName(entry)
                    const handle = resolveHandle(entry)

                    return (
                      <li key={`${entry.platform}-${entry.url}`}>
                        <a
                          href={entry.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex min-h-[56px] items-center justify-between gap-4 py-3 text-[var(--text-primary)] transition-colors hover:text-[var(--accent-text)]"
                          aria-label={`${name} ${handle}`.trim()}
                        >
                          <span className="flex min-w-0 items-center gap-3.5">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors group-hover:bg-[var(--accent-action)] group-hover:text-[var(--on-primary)]">
                              {Icon ? <Icon size={15} aria-hidden="true" /> : <span aria-hidden="true">@</span>}
                            </span>
                            <span className="min-w-0">
                              <span className="block text-sm font-bold leading-tight">{name}</span>
                              {handle ? (
                                <span className="block truncate text-xs text-[var(--text-muted)]">
                                  {handle}
                                </span>
                              ) : null}
                            </span>
                          </span>

                          <span
                            className="shrink-0 text-sm font-bold text-[var(--text-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent-text)]"
                            aria-hidden="true"
                          >
                            ↗
                          </span>
                        </a>
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <p className="mt-5 text-sm text-[var(--text-secondary)]">
                  Link social media belum diatur di CMS.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default KSSocialSection
