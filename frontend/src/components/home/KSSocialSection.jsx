import { FaInstagram, FaTiktok, FaYoutube, FaSpotify, FaWhatsapp, FaArrowUpRightFromSquare, FaXTwitter } from 'react-icons/fa6'

const getSocialMeta = (platformRaw = '') => {
  const p = platformRaw.trim().toLowerCase()
  if (p.includes('insta')) return { name: 'Instagram', Icon: FaInstagram }
  if (p.includes('tik')) return { name: 'TikTok', Icon: FaTiktok }
  if (p.includes('you') || p.includes('yt')) return { name: 'YouTube', Icon: FaYoutube }
  if (p === 'x' || p.includes('twit')) return { name: 'X', Icon: FaXTwitter }
  if (p.includes('spot')) return { name: 'Spotify', Icon: FaSpotify }
  if (p.includes('what') || p.includes('wa')) return { name: 'WhatsApp', Icon: FaWhatsapp }
  return { name: platformRaw || 'Sosial', Icon: FaInstagram }
}

const CARD_TONES = [
  'bg-[var(--bg-surface)] text-[var(--text-primary)]',
  'bg-[var(--bg-surface-alt)] text-[var(--text-primary)]',
  'bg-[var(--bg-surface)] text-[var(--text-primary)]',
  'bg-[var(--bg-surface-alt)] text-[var(--text-primary)]',
]

const KSSocialSection = ({ config = {}, labels = {} }) => {
  let rawSocials = []
  if (Array.isArray(config)) {
    rawSocials = config
  } else if (typeof config === 'string') {
    try { rawSocials = JSON.parse(config) } catch (e) { rawSocials = [] }
  } else if (config && Array.isArray(config.social_links)) {
    rawSocials = config.social_links
  } else if (config && typeof config.social_links === 'string') {
    try { rawSocials = JSON.parse(config.social_links) } catch (e) { rawSocials = [] }
  }

  const socials = rawSocials
    .filter((item) => item && item.url && item.url.trim() !== '')
    .map((item) => {
      const meta = getSocialMeta(item.platform)
      const href = item.url.trim()
      let handle = meta.name
      try {
        const parts = new URL(href).pathname.split('/').filter(Boolean)
        if (parts.length > 0) {
          const last = parts[parts.length - 1]
          handle = last.startsWith('@') ? last : `@${last}`
        }
      } catch (e) {
        handle = meta.name
      }
      return { name: meta.name, href, handle, Icon: meta.Icon }
    })

  return (
    <section className="relative overflow-hidden bg-[var(--bg-canvas)] py-16 lg:py-24">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <div className="max-w-2xl">
          <h2
            className="font-display font-black tracking-[-0.02em] text-[var(--text-primary)]"
            style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)', lineHeight: 1.02 }}
          >
            {labels?.social_title || 'Kanal Resmi'}
          </h2>
          {labels?.social_desc && (
            <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
              {labels.social_desc}
            </p>
          )}
        </div>

        <div className="mt-10">
          {socials.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {socials.map((s, i) => {
                const Icon = s.Icon
                const tone = CARD_TONES[i % CARD_TONES.length]
                return (
                  <a
                    key={`${s.name}-${i}`}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`group relative flex min-h-[190px] flex-col justify-between overflow-hidden rounded-[32px] p-6 shadow-[0_14px_34px_rgba(42,22,14,0.09)] transition-transform hover:-translate-y-1 dark:bg-[var(--surface)] ${tone}`}
                  >
                    <div className="flex items-start justify-between">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--on-primary)] shadow-[0_6px_16px_rgba(184,103,46,0.25)] transition-transform group-hover:scale-105">
                        <Icon size={20} aria-hidden="true" />
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-canvas)]/80 px-3 py-1 text-xs font-bold text-[var(--text-secondary)] dark:bg-[var(--background)]">
                        Buka
                        <FaArrowUpRightFromSquare className="text-[10px]" aria-hidden="true" />
                      </span>
                    </div>

                    <div className="mt-6">
                      <h3 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                        {s.name}
                      </h3>
                      <p className="mt-1 truncate text-sm font-semibold text-[var(--accent-primary)]">
                        {s.handle}
                      </p>
                    </div>
                  </a>
                )
              })}
            </div>
          ) : (
            <div className="rounded-[32px] bg-[var(--bg-surface)] px-6 py-12 text-center shadow-[0_12px_28px_rgba(42,22,14,0.08)] dark:bg-[var(--surface)]">
              <p className="text-base text-[var(--text-secondary)]">Kanal resmi belum diatur di CMS.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default KSSocialSection
