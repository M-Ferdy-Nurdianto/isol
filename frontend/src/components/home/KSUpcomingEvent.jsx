import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  checkoutUrl,
  eventParts,
  eventTitle,
  getCountdownParts,
  parseEventTimestampWIB,
  rupiah,
} from '../home-v2/homeUtils'
import { formatShortEventDate, getEventGalleryPhotos } from '../../shared/pastEventsUtils'
import EventGalleryModal from '../common/EventGalleryModal'
import { ScheduleBackdrop } from './SectionBackdrops'

const ticketCode = (event, index) => {
  const raw = String(event?.id ?? index + 1).replace(/[^a-zA-Z0-9]/g, '').slice(-4)
  return `KS-${(raw || '0001').toUpperCase()}`
}

const KSUpcomingEvent = ({ events = [], pastEvents = [], config = {}, labels = {} }) => {
  const [now, setNow] = useState(() => Date.now())
  const [galleryEvent, setGalleryEvent] = useState(null)

  const sortedEvents = useMemo(() => {
    const list = Array.isArray(events) ? [...events] : []
    return list.sort((a, b) => {
      const ta = parseEventTimestampWIB(a) ?? Number.MAX_SAFE_INTEGER
      const tb = parseEventTimestampWIB(b) ?? Number.MAX_SAFE_INTEGER
      return ta - tb
    })
  }, [events])

  const primary = sortedEvents[0] || null
  const rest = sortedEvents.slice(1)
  const targetTs = useMemo(() => parseEventTimestampWIB(primary), [primary])

  useEffect(() => {
    if (!targetTs) return undefined
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [targetTs])

  const countdown = getCountdownParts(targetTs, now)
  const when = eventParts(primary)
  const pad = (n) => String(Math.max(0, n ?? 0)).padStart(2, '0')
  const rawTitle = String(labels?.upcoming_title || '').trim()
  const sectionTitle =
    !rawTitle || /^panggung\s+berikutnya$/i.test(rawTitle) ? 'Upcoming Event' : rawTitle
  const sectionCta = 'Semua Jadwal'
  const recentPast = useMemo(() => (Array.isArray(pastEvents) ? pastEvents.slice(0, 3) : []), [pastEvents])

  return (
    <section
      id="jadwal"
      className="relative overflow-hidden border-t border-[var(--border-section)] bg-[var(--bg-contrast-band)] py-16 text-[var(--text-on-dark)] lg:py-24"
    >
      <ScheduleBackdrop />

      <div className="ks-shell relative z-10">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-[#F4EFE6]/16 pb-5">
          <div>
            <h2
              className="ks-zine-display text-[var(--text-on-dark)]"
              style={{ fontSize: 'clamp(2.2rem, 4.6vw, 4rem)' }}
            >
              {sectionTitle}
            </h2>
            {labels?.upcoming_desc ? (
              <p className="mt-2.5 max-w-xl text-sm text-[var(--text-on-dark-muted)]">{labels.upcoming_desc}</p>
            ) : null}
          </div>

          <Link
            to="/shop"
            className="inline-flex min-h-[44px] items-center text-xs font-bold uppercase tracking-[0.08em] text-[#E8944A] transition-opacity hover:opacity-80"
          >
            {sectionCta} →
          </Link>
        </div>

        {!primary || !when ? (
          <div className="rounded-[6px] border border-[#F4EFE6]/12 bg-[#241E19] px-6 py-10">
            <h3 className="ks-zine-display text-3xl text-[#F5E6D3]">Jadwal berikutnya segera diumumkan.</h3>
            <p className="mt-2 max-w-md text-sm text-[#B0A599]">
              {config?.empty_text || 'Pantau social media atau jelajahi arsip panggung terbaru Kohi Sekai di bawah ini.'}
            </p>
          </div>
        ) : (
          <article className="grid overflow-hidden rounded-[6px] bg-[#241E19] text-[#F5E6D3] lg:grid-cols-12">
            {/* Left Boarding Stub: Serial + Date */}
            <div className="flex flex-row items-center justify-between border-b border-dashed border-[#F4EFE6]/15 bg-[#1A1512] p-6 lg:col-span-3 lg:flex-col lg:items-start lg:border-b-0 lg:border-r">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#E8944A]">
                  {ticketCode(primary, 0)}
                </span>
                <div className="mt-2 ks-zine-display text-5xl leading-none tabular-nums text-[#F5E6D3] lg:text-6xl">
                  {when.day}
                </div>
                <div className="mt-1 text-xs font-semibold uppercase tracking-[0.1em] text-[#B0A599]">
                  {when.month} {when.year}
                </div>
              </div>

              <span className="rounded-[4px] bg-[#241E19] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.1em] text-[#F5E6D3]">
                {primary.is_special && primary.theme_name ? primary.theme_name : 'Next Live'}
              </span>
            </div>

            {/* Center Specification: Venue, Time & Countdown */}
            <div className="flex flex-col justify-between gap-6 p-6 lg:col-span-6 lg:p-8">
              <div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold uppercase tracking-[0.08em] text-[#B0A599]">
                  <span>{primary.lokasi || primary.city || 'Lokasi menyusul'}</span>
                  {primary.jam || primary.time || primary.event_time ? (
                    <span>{primary.jam || primary.time || primary.event_time} WIB</span>
                  ) : null}
                </div>

                <h3 className="ks-zine-display mt-2 text-3xl leading-[0.95] text-[#F5E6D3] lg:text-4xl">
                  {eventTitle(primary)}
                </h3>

                {primary.deskripsi ? (
                  <p className="mt-2.5 text-sm leading-relaxed text-[#B0A599]">{primary.deskripsi}</p>
                ) : null}
              </div>

              {countdown ? (
                <div>
                  <span className="mb-2.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#B0A599]">
                    {countdown.passed ? 'Status Event' : 'Countdown (WIB)'}
                  </span>
                  {countdown.passed ? (
                    <div className="inline-block rounded-[4px] bg-[#1A1512] px-3.5 py-2 text-xs font-bold text-[#E8944A]">
                      BERLANGSUNG HARI INI
                    </div>
                  ) : (
                    <div className="grid grid-cols-4 gap-2.5 tabular-nums">
                      {[
                        [pad(countdown.days), 'Hari'],
                        [pad(countdown.hours), 'Jam'],
                        [pad(countdown.minutes), 'Menit'],
                        [pad(countdown.seconds), 'Detik'],
                      ].map(([val, unit]) => (
                        <div key={unit} className="rounded-[4px] bg-[#1A1512] py-2.5 text-center">
                          <span className="block font-display text-2xl font-extrabold leading-none text-[#F5E6D3]">
                            {val}
                          </span>
                          <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.08em] text-[#B0A599]">
                            {unit}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : null}
            </div>

            {/* Right Action Stub */}
            <div className="flex flex-col justify-between gap-4 border-t border-dashed border-[#F4EFE6]/15 bg-[#1A1512] p-6 lg:col-span-3 lg:border-l lg:border-t-0">
              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#B0A599]">
                  Tiket Cheki
                </span>
                <div className="ks-zine-display mt-1 text-2xl tabular-nums text-[#F5E6D3]">
                  {rupiah(primary.harga_tiket) ? `Mulai ${rupiah(primary.harga_tiket)}` : 'Buka di Shop'}
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <Link
                  to={checkoutUrl(primary)}
                  className="ks-zine-btn w-full bg-[#E8944A] text-[#1A1512] hover:bg-[#DDA06A]"
                >
                  Pesan Cheki →
                </Link>
                <Link
                  to="/shop"
                  className="ks-zine-btn w-full bg-[#241E19] text-[#F5E6D3] hover:bg-[#2E251F]"
                >
                  {sectionCta}
                </Link>
              </div>
            </div>
          </article>
        )}

        {rest.length > 0 ? (
          <div className="mt-8 space-y-2.5">
            {rest.map((evt, idx) => {
              const evtWhen = eventParts(evt)
              const timeStr = evt.jam || evt.time || evt.event_time
              return (
                <Link
                  key={evt.id || idx}
                  to={checkoutUrl(evt)}
                  className="grid grid-cols-[90px_1fr_auto] items-center gap-4 rounded-[4px] bg-[#241E19] px-5 py-4 text-[#F5E6D3] transition-colors hover:bg-[#2E251F] sm:grid-cols-[130px_1fr_auto]"
                >
                  <span className="text-xs font-bold tabular-nums text-[#E8944A]">
                    {evtWhen?.dotted || '--'}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold sm:text-base">{eventTitle(evt)}</span>
                    <span className="block truncate text-xs text-[#B0A599]">
                      {[evt.lokasi || 'Lokasi menyusul', timeStr ? `${timeStr} WIB` : null].filter(Boolean).join(' · ')}
                    </span>
                  </span>
                  <span className="text-xs font-bold uppercase tracking-[0.06em] text-[#E8944A]">
                    Pesan →
                  </span>
                </Link>
              )
            })}
          </div>
        ) : null}

        {recentPast.length > 0 ? (
          <div className="mt-10 border-t border-[#F4EFE6]/16 pt-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <span className="ks-mono-label text-[#B0A599]">RECENT STAGES</span>
              <Link
                to="/about#journey"
                className="inline-flex min-h-[44px] items-center text-xs font-bold uppercase tracking-[0.08em] text-[#E8944A] transition-opacity hover:opacity-80"
              >
                Lihat Stage Journey →
              </Link>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              {recentPast.map((evt, idx) => {
                const photos = getEventGalleryPhotos(evt)
                const dateLabel = formatShortEventDate(evt)
                const venue = evt.lokasi || evt.city || 'Indonesia'
                const inner = (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] tabular-nums text-[#E8944A]">
                        {dateLabel}
                      </span>
                      {photos.length > 0 ? (
                        <span className="rounded-[2px] border border-[#E8944A]/40 bg-[#1A1512] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] tabular-nums text-[#E8944A]">
                          {photos.length} Foto
                        </span>
                      ) : (
                        <span className="rounded-[2px] border border-[#F4EFE6]/15 bg-[#1A1512] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#B0A599]">
                          Completed
                        </span>
                      )}
                    </div>
                    <h4 className="ks-zine-display mt-2 truncate text-xl leading-tight text-[#F5E6D3]">
                      {eventTitle(evt)}
                    </h4>
                    <p className="mt-1 truncate text-xs text-[#B0A599]">{venue}</p>
                  </>
                )

                if (photos.length > 0) {
                  return (
                    <button
                      key={evt.id || idx}
                      type="button"
                      onClick={() => setGalleryEvent(evt)}
                      className="min-h-[44px] w-full rounded-[4px] border border-[#F4EFE6]/14 bg-[#241E19] px-4 py-3.5 text-left transition-colors hover:border-[#E8944A] hover:bg-[#2A221C]"
                    >
                      {inner}
                    </button>
                  )
                }

                return (
                  <Link
                    key={evt.id || idx}
                    to="/about#journey"
                    className="block min-h-[44px] rounded-[4px] border border-[#F4EFE6]/14 bg-[#241E19] px-4 py-3.5 text-left transition-colors hover:border-[#F4EFE6]/35 hover:bg-[#2A221C]"
                  >
                    {inner}
                  </Link>
                )
              })}
            </div>
          </div>
        ) : null}
      </div>

      <EventGalleryModal event={galleryEvent} onClose={() => setGalleryEvent(null)} />
    </section>
  )
}

export default KSUpcomingEvent
