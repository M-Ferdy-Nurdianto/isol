import { socialIcon, socialLabel, whatsappLink } from '../../../components/home-v2/socialUtils'

export default function MobileChannels({ config = {} }) {
  const socials = Array.isArray(config.social_links)
    ? config.social_links.filter((item) => item && item.url)
    : []
  const contact = config.faq_cp || {}
  const wa = whatsappLink(contact.phone)

  return (
    <section id="kanal" className="bg-[var(--bg-canvas)] px-5 pb-14 pt-6">
      <div className="border-t border-[var(--border-subtle)] pt-8">
        <h2 className="ks-title">Kanal resmi</h2>
        <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
          Jadwal panggung, rilis, dan kabar cheki diumumkan lewat kanal ini.
        </p>

        <ul className="mt-5 border-t border-[var(--border-subtle)]">
          {socials.map((entry) => {
            const Icon = socialIcon(entry.platform)
            return (
              <li key={`${entry.platform}-${entry.url}`}>
                <a
                  href={entry.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[56px] items-center gap-3 border-b border-[var(--border-subtle)] py-3"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border-card)] text-[var(--text-primary)]">
                    {Icon ? <Icon size={14} aria-hidden="true" /> : <span aria-hidden="true">•</span>}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-extrabold text-[var(--text-primary)]">{socialLabel(entry)}</span>
                    <span className="block truncate text-xs font-semibold text-[var(--text-secondary)]">
                      {entry.label || entry.url.replace(/^https?:\/\//, '')}
                    </span>
                  </span>
                  <span aria-hidden="true" className="text-[var(--text-secondary)]">↗</span>
                </a>
              </li>
            )
          })}

          {wa ? (
            <li>
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[56px] items-center gap-3 border-b border-[var(--border-subtle)] py-3"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border-card)] text-[var(--text-primary)]">
                  <SocialGlyph platform="whatsapp" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-extrabold text-[var(--text-primary)]">WhatsApp admin</span>
                  <span className="block truncate text-xs font-semibold text-[var(--text-secondary)]">
                    {contact.name || 'Kohi Sekai'}
                  </span>
                </span>
                <span aria-hidden="true" className="text-[var(--text-secondary)]">↗</span>
              </a>
            </li>
          ) : null}
        </ul>

        {socials.length === 0 && !wa ? (
          <p className="mt-4 text-sm text-[var(--text-secondary)]">Kanal resmi belum diatur di CMS.</p>
        ) : null}
      </div>
    </section>
  )
}

function SocialGlyph({ platform }) {
  const Icon = socialIcon(platform)
  if (!Icon) return <span aria-hidden="true">•</span>
  return <Icon size={14} aria-hidden="true" />
}
