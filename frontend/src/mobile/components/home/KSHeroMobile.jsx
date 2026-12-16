import { Link } from 'react-router-dom'
import { assetUrl, checkoutUrl, eventParts, eventTitle } from '../../../components/home-v2/homeUtils'
import { HeroBackdrop } from '../../../components/home/SectionBackdrops'

export default function KSHeroMobile({ config = {}, events = [], members = [], groupPhoto = {} }) {
  const nextEvent = events[0] || null
  const next = eventParts(nextEvent)

  const rawTitle = String(config?.title || 'KOHI SEKAI').trim()
  const titleWords = rawTitle.split(/\s+/).filter(Boolean)
  const firstWord = titleWords[0] || 'KOHI'
  const restWords = titleWords.slice(1).join(' ')
  const subtitle = String(
    config?.subtitle ||
      groupPhoto?.overlay_desc ||
      'Tiga rasa, satu dunia. Kohi Sekai hadir membawa energi idol yang hangat, kuat, dan penuh semangat.'
  ).trim()
  const tagline = String(config?.tagline || '').trim()

  const photo = assetUrl(groupPhoto?.url, '/images/members/group.webp')

  return (
    <section className="relative overflow-hidden bg-[var(--bg-canvas)] px-4 pb-10 pt-7" aria-label="Panggung Kohi Sekai">
      <HeroBackdrop />

      <div className="relative z-10">
        {tagline ? (
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--accent-text)]">
            {tagline}
            {members.length > 0 ? ` · ${members.length} Members` : ''}
          </p>
        ) : null}

        <h1
          className="ks-zine-display mt-3 text-[var(--text-primary)]"
          style={{ fontSize: 'clamp(3.6rem, 18vw, 5.2rem)', lineHeight: 0.86 }}
        >
          <span className="block">{firstWord}</span>
          {restWords ? <span className="block text-[var(--accent-text)]">{restWords}</span> : null}
        </h1>

        <p className="mt-3.5 text-sm leading-relaxed text-[var(--text-secondary)]">
          {subtitle}
        </p>

        <div className="mt-5 overflow-hidden rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="aspect-[16/10] overflow-hidden bg-[var(--bg-surface-alt)]">
            <img
              src={photo}
              alt={groupPhoto?.overlay_text || 'Foto grup Kohi Sekai'}
              width="960"
              height="600"
              fetchpriority="high"
              className="h-full w-full object-cover object-top"
              onError={(e) => {
                e.currentTarget.onerror = null
                e.currentTarget.src = '/images/members/group.webp'
              }}
            />
          </div>
          <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-4 py-1">
            <span className="text-xs font-bold uppercase tracking-[0.06em] text-[var(--text-primary)]">
              {groupPhoto?.overlay_text || 'KOHI SEKAI'}
            </span>
            <Link to="/about" className="inline-flex min-h-[44px] items-center px-1 text-xs font-bold text-[var(--accent-text)]">
              Profil →
            </Link>
          </div>
        </div>

        <div className="mt-5 flex gap-2.5">
          <Link to="/shop" className="ks-zine-btn ks-zine-btn-solid flex-1">
            Lihat Jadwal →
          </Link>
          <Link to="/about" className="ks-zine-btn ks-zine-btn-outline flex-1">
            Kenali Kami
          </Link>
        </div>

        {nextEvent && next ? (
          <Link
            to={checkoutUrl(nextEvent)}
            className="mt-4 grid grid-cols-[auto_1fr_auto] items-stretch overflow-hidden rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
            aria-label={`Pesan tiket ${eventTitle(nextEvent)}`}
          >
            <div className="flex flex-col items-center justify-center border-r border-dashed border-[var(--border-strong)] bg-[var(--bg-surface-alt)] px-4 py-3 text-center">
              <span className="ks-zine-display text-2xl leading-none tabular-nums text-[var(--accent-text)]">
                {next.day}
              </span>
              <span className="mt-0.5 text-[10px] font-bold uppercase text-[var(--text-secondary)]">
                {next.shortMonth}
              </span>
            </div>
            <div className="min-w-0 px-3.5 py-2.5">
              <span className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--accent-text)]">
                Next Stage · {next.year}
              </span>
              <span className="mt-0.5 block truncate text-sm font-bold text-[var(--text-primary)]">
                {eventTitle(nextEvent)}
              </span>
              <span className="block truncate text-xs text-[var(--text-secondary)]">
                {nextEvent.lokasi || 'Lokasi menyusul'}
              </span>
            </div>
            <div className="flex items-center px-3.5 text-xs font-bold text-[var(--accent-text)]">
              →
            </div>
          </Link>
        ) : null}
      </div>
    </section>
  )
}
