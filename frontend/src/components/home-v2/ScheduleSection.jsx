import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { assetUrl, checkoutUrl, eventParts, eventTitle, rupiah } from './homeUtils'

const MONTH_INDEX = {
  januari: 0, jan: 0,
  februari: 1, feb: 1,
  maret: 2, mar: 2,
  april: 3, apr: 3,
  mei: 4,
  juni: 5, jun: 5,
  juli: 6, jul: 6,
  agustus: 7, agu: 7, aug: 7,
  september: 8, sep: 8,
  oktober: 9, okt: 9, oct: 9,
  november: 10, nov: 10,
  desember: 11, des: 11, dec: 11,
}

function parseEventTimestampWIB(event) {
  if (!event) return null

  const timeMatch = String(event.time || event.jam || '').match(/(\d{1,2})[:.](\d{2})/)
  const hh = timeMatch ? String(Math.min(23, Number(timeMatch[1]))).padStart(2, '0') : '10'
  const mm = timeMatch ? String(Math.min(59, Number(timeMatch[2]))).padStart(2, '0') : '00'

  if (event.date) {
    const iso = String(event.date).trim()
    const ts = Date.parse(`${iso}T${hh}:${mm}:00+07:00`)
    if (!Number.isNaN(ts)) return ts
  }

  const day = Number(event.tanggal)
  const year = Number(event.tahun)
  const monthIdx = MONTH_INDEX[String(event.bulan || '').trim().toLowerCase()]
  if (Number.isFinite(day) && Number.isFinite(year) && monthIdx !== undefined) {
    const monthStr = String(monthIdx + 1).padStart(2, '0')
    const dayStr = String(day).padStart(2, '0')
    const ts = Date.parse(`${year}-${monthStr}-${dayStr}T${hh}:${mm}:00+07:00`)
    if (!Number.isNaN(ts)) return ts
  }

  return null
}

function getCountdownParts(targetTs, nowTs) {
  if (!targetTs) return null
  const diff = targetTs - nowTs
  if (diff <= 0) {
    return { passed: true, days: 0, hours: 0, minutes: 0, seconds: 0 }
  }
  const totalSec = Math.floor(diff / 1000)
  return {
    passed: false,
    days: Math.floor(totalSec / 86400),
    hours: Math.floor((totalSec % 86400) / 3600),
    minutes: Math.floor((totalSec % 3600) / 60),
    seconds: totalSec % 60,
  }
}

function EventRow({ event }) {
  const when = eventParts(event)
  return (
    <Link
      to={checkoutUrl(event)}
      className="group grid grid-cols-[78px_1fr_auto] items-center gap-4 border-t border-[var(--text-on-dark)]/15 py-5 text-[var(--text-on-dark)] transition-colors hover:border-[var(--text-on-dark)]/40 sm:grid-cols-[120px_1fr_auto] sm:gap-8"
    >
      <span className="flex items-baseline gap-2">
        <span className="font-display text-2xl font-black leading-none sm:text-3xl">{when?.day}</span>
        <span className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--text-on-dark)]/60">
          {when?.shortMonth} {when?.year}
        </span>
      </span>
      <span className="min-w-0">
        <span className="block truncate text-base font-bold sm:text-lg">{eventTitle(event)}</span>
        <span className="block text-sm text-[var(--text-on-dark)]/60">
          {[event.lokasi || event.city, event.jam || event.time].filter(Boolean).join(' · ') || 'Lokasi menyusul'}
        </span>
      </span>
      <span className="inline-flex min-h-[44px] items-center justify-end gap-2 text-sm font-bold text-[var(--text-on-dark)]/80 group-hover:text-[var(--primary)]">
        Pesan
        <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
          →
        </span>
      </span>
    </Link>
  )
}

export default function ScheduleSection({ events = [], photo, config = {} }) {
  const reduceMotion = useReducedMotion()
  const [now, setNow] = useState(() => Date.now())

  const sortedEvents = useMemo(() => {
    const list = Array.isArray(events) ? [...events] : []
    return list.sort((a, b) => {
      const ta = parseEventTimestampWIB(a) ?? Number.MAX_SAFE_INTEGER
      const tb = parseEventTimestampWIB(b) ?? Number.MAX_SAFE_INTEGER
      return ta - tb
    })
  }, [events])

  const nextEvent = sortedEvents[0] || null
  const rest = sortedEvents.slice(1)
  const when = eventParts(nextEvent)
  const price = rupiah(nextEvent?.harga_tiket)
  const targetTs = useMemo(() => parseEventTimestampWIB(nextEvent), [nextEvent])

  useEffect(() => {
    if (!targetTs) return undefined
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [targetTs])

  const countdown = getCountdownParts(targetTs, now)
  const ticketPhoto = assetUrl(nextEvent?.image_url || photo, '/images/members/group.webp')

  return (
    <section id="jadwal" className="relative overflow-hidden bg-[var(--bg-contrast-band)] py-20 text-[var(--text-on-dark)] lg:py-28">
      <div className="ks-shell">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[var(--text-on-dark)]/20 pb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E8944A]">
              Live Schedule
            </p>
            <h2 className="mt-2 font-display text-3xl font-black tracking-[-0.03em] sm:text-4xl">
              Jadwal Panggung
            </h2>
          </div>
          <Link to="/shop" className="ks-link-line text-sm font-bold text-[var(--text-on-dark)]/80 hover:text-[var(--text-on-dark)]">
            Semua tiket
          </Link>
        </div>

        {nextEvent && when ? (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 28 }}
            whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="mt-10 grid overflow-hidden rounded-[24px] border border-[#3A2E24] bg-[#241E19] lg:grid-cols-[1.05fr_1fr]"
          >
            {/* Left: Stage Photo + Date Overlay */}
            <div className="relative min-h-[300px] overflow-hidden bg-[#1A1512] lg:min-h-[380px]">
              <img
                src={ticketPhoto}
                alt={eventTitle(nextEvent)}
                width="1200"
                height="800"
                loading="lazy"
                className="h-full w-full object-cover object-[center_25%]"
                onError={(e) => {
                  e.currentTarget.onerror = null
                  e.currentTarget.src = '/images/members/group.webp'
                }}
              />
              <div
                className="pointer-events-none absolute inset-0 bg-black/35"
                aria-hidden="true"
              />

              {/* Date Stamp on Photo */}
              <div className="absolute left-6 top-6 rounded-[16px] border border-[#3A2E24] bg-[#1A1512] px-4 py-3 text-center">
                <span className="block font-display text-3xl font-black leading-none tabular-nums text-[#E8944A]">
                  {when.day}
                </span>
                <span className="mt-1 block text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#F5E6D3]">
                  {when.shortMonth} {when.year}
                </span>
              </div>

              <div className="absolute bottom-6 left-6 rounded-full bg-[#C85A17] px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#FFFBF7]">
                Live Terdekat
              </div>
            </div>

            {/* Right: Ticket Stub with Perforation Notches */}
            <div className="relative flex flex-col justify-between gap-6 border-t border-dashed border-[#3A2E24] p-7 lg:border-l lg:border-t-0 lg:p-10">
              {/* Ticket Notches (Takik Sobekan) */}
              <span
                aria-hidden="true"
                className="hidden lg:block absolute -left-3.5 -top-3.5 h-7 w-7 rounded-full bg-[var(--bg-contrast-band)]"
              />
              <span
                aria-hidden="true"
                className="hidden lg:block absolute -bottom-3.5 -left-3.5 h-7 w-7 rounded-full bg-[var(--bg-contrast-band)]"
              />

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#B0A599]">
                  <span>{nextEvent.lokasi || nextEvent.city || 'Lokasi menyusul'}</span>
                  {nextEvent.jam || nextEvent.time ? <span>{nextEvent.jam || nextEvent.time} WIB</span> : null}
                </div>

                <h3 className="mt-3 font-display text-2xl font-black leading-tight tracking-[-0.02em] text-[#F5E6D3] sm:text-3xl">
                  {eventTitle(nextEvent)}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-[#B0A599]">
                  {nextEvent.deskripsi || 'Satu panggung bareng Kohi Sekai. Pesan tiket cheki sekarang dan ketemu langsung di venue.'}
                </p>

                {/* Countdown WIB */}
                {countdown ? (
                  <div className="mt-6">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B0A599]">
                      {countdown.passed ? 'Status Acara' : 'Hitung Mundur (WIB)'}
                    </p>
                    {countdown.passed ? (
                      <p className="mt-2 inline-block rounded-lg border border-[#3A2E24] bg-[#1A1512] px-4 py-2 font-display text-lg font-black text-[#E8944A]">
                        Hari H · Berlangsung
                      </p>
                    ) : (
                      <div className="mt-2 grid grid-cols-4 gap-2.5">
                        {[
                          [countdown.days, 'Hari'],
                          [countdown.hours, 'Jam'],
                          [countdown.minutes, 'Menit'],
                          [countdown.seconds, 'Detik'],
                        ].map(([val, label]) => (
                          <div
                            key={label}
                            className="rounded-xl border border-[#3A2E24] bg-[#1A1512] px-2 py-2.5 text-center"
                          >
                            <span className="block font-display text-xl font-black tabular-nums leading-none text-[#F5E6D3] sm:text-2xl">
                              {String(val).padStart(2, '0')}
                            </span>
                            <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.12em] text-[#B0A599]">
                              {label}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#3A2E24] pt-5">
                <div>
                  <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#B0A599]">
                    Tiket Cheki
                  </span>
                  <span className="font-display text-lg font-black text-[#F5E6D3]">
                    {price ? `Mulai ${price}` : 'Cek di Shop'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    to={checkoutUrl(nextEvent)}
                    className="ks-btn bg-[#C85A17] text-[#FFFBF7] hover:bg-[#A3440C]"
                  >
                    Pesan Cheki
                  </Link>
                  <Link
                    to="/shop"
                    className="ks-btn border border-[#3A2E24] text-[#F5E6D3] hover:border-[#E8944A]"
                  >
                    Semua Tiket
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="pt-12">
            <p className="max-w-xl font-display text-3xl font-black leading-tight text-[var(--text-on-dark)] sm:text-5xl">
              Belum ada jadwal live.
            </p>
            <p className="ks-body mt-4 max-w-md text-[var(--text-on-dark)]/70">
              {config?.empty_text || 'Pantau social media Kohi Sekai untuk info jadwal panggung berikutnya.'}
            </p>
          </div>
        )}

        {rest.length > 0 ? (
          <div className="mt-14">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-[var(--text-on-dark)]/55">
              Jadwal Lainnya
            </p>
            {rest.map((event) => <EventRow key={event.id} event={event} />)}
          </div>
        ) : null}
      </div>
    </section>
  )
}
