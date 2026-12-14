import { useMemo } from 'react'
import { FaWhatsapp, FaInstagram, FaHeadset } from 'react-icons/fa'
import { CremaContourOverlay } from '../ui/CoffeePatterns'

const KSContactSection = ({ config = {} }) => {
  const cpData = useMemo(() => {
    let name = 'Admin Kohi Sekai'
    let phone = ''
    let note = ''
    try {
      const cp = typeof config?.faq_cp === 'string' ? JSON.parse(config.faq_cp) : config?.faq_cp
      if (cp?.name) name = cp.name
      if (cp?.phone) phone = cp.phone
      if (cp?.note) note = cp.note
    } catch {
      // keep default
    }
    return { name, phone, note }
  }, [config])

  const instagramUrl = useMemo(() => {
    let links = []
    try {
      links = typeof config?.social_links === 'string' ? JSON.parse(config.social_links) : config?.social_links
    } catch {
      links = []
    }
    const ig = Array.isArray(links)
      ? links.find((item) => String(item.platform).toLowerCase().includes('insta') && item.url)
      : null
    return ig?.url || ''
  }, [config])

  const cleanPhone = cpData.phone.replace(/[^0-9]/g, '')
  if (!cleanPhone && !instagramUrl) return null

  return (
    <section className="relative bg-[var(--bg-canvas)] py-14 lg:py-20">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <div className="relative overflow-hidden rounded-[36px] bg-[var(--bg-contrast-band)] p-7 text-[var(--text-on-dark)] shadow-[0_22px_50px_rgba(42,22,14,0.18)] sm:p-12 dark:bg-[var(--surface)]">
          <CremaContourOverlay />

          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-[var(--text-on-dark)]/10 px-4 py-1.5 text-xs font-bold text-[var(--accent-gold)]">
                <FaHeadset aria-hidden="true" />
                Narahubung Resmi
              </span>
              <h2 className="mt-3 font-display text-3xl font-black leading-tight text-[var(--text-on-dark)] sm:text-4xl">
                {cpData.name}
              </h2>
              {cleanPhone && (
                <p className="mt-2 font-mono text-base font-bold text-[var(--accent-gold)]">
                  +{cleanPhone}
                </p>
              )}
              {cpData.note && (
                <p className="mt-2 text-base leading-relaxed text-[var(--text-on-dark-muted)]">
                  {cpData.note}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-3 lg:shrink-0">
              {cleanPhone && (
                <a
                  href={`https://wa.me/${cleanPhone}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full bg-[var(--accent-primary)] px-7 text-sm font-bold text-[var(--on-primary)] shadow-[0_10px_24px_rgba(184,103,46,0.3)] transition-transform hover:-translate-y-0.5 hover:bg-[var(--accent-primary-hover)]"
                >
                  <FaWhatsapp className="text-lg" aria-hidden="true" />
                  Chat WhatsApp
                </a>
              )}
              {instagramUrl && (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full bg-[var(--text-on-dark)]/12 px-7 text-sm font-bold text-[var(--text-on-dark)] transition-colors hover:bg-[var(--text-on-dark)] hover:text-[var(--bg-contrast-band)]"
                >
                  <FaInstagram className="text-lg" aria-hidden="true" />
                  DM Instagram
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default KSContactSection
