import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { checkoutUrl, eventParts, eventTitle, rupiah } from './homeUtils'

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
          {[event.lokasi, event.jam].filter(Boolean).join(' · ') || 'Lokasi menyusul'}
        </span>
      </span>
      <span className="inline-flex min-h-[44px] items-center justify-end gap-2 text-sm font-bold text-[var(--text-on-dark)]/80">
        Pesan
        <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
          →
        </span>
      </span>
    </Link>
  )
}

export default function DesktopSchedule({ events = [], config = {} }) {
  const reduceMotion = useReducedMotion()
  const nextEvent = events[0] || null
  const rest = events.slice(1)
  const when = eventParts(nextEvent)
  const price = rupiah(nextEvent?.harga_tiket)

  return (
    <section id="jadwal" className="relative overflow-hidden bg-[var(--bg-contrast-band)] py-20 text-[var(--text-on-dark)] lg:py-28">
      <div className="ks-shell">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[var(--text-on-dark)]/20 pb-6">
          <h2 className="font-display text-3xl font-black tracking-[-0.03em] sm:text-4xl">Jadwal</h2>
          <Link to="/shop" className="ks-link-line text-sm font-bold text-[var(--text-on-dark)]/80 hover:text-[var(--text-on-dark)]">
            Semua tiket
          </Link>
        </div>

        {nextEvent && when ? (
          <div className="grid gap-10 pt-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 lg:pt-14">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 26 }}
              whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-[var(--stage-pink)]">Live terdekat</p>
              <div className="mt-5 flex items-end gap-4 sm:gap-6">
                <span
                  className="ks-display block text-[var(--text-on-dark)]"
                  style={{ fontSize: 'clamp(8rem, 17vw, 17rem)' }}
                  aria-hidden="true"
                >
                  {when.day}
                </span>
                <span className="mb-[0.8rem] flex flex-col gap-1 sm:mb-[1.4rem]">
                  <span className="font-display text-2xl font-black uppercase tracking-[-0.02em] sm:text-4xl">
                    {when.month}
                  </span>
                  <span className="text-base font-bold text-[var(--text-on-dark)]/50">{when.year}</span>
                </span>
              </div>

              <h3 className="mt-8 font-display text-2xl font-black leading-tight tracking-[-0.02em] sm:text-4xl">
                {eventTitle(nextEvent)}
              </h3>
              <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-base font-semibold text-[var(--text-on-dark)]/70">
                <span>{nextEvent.lokasi || 'Lokasi menyusul'}</span>
                {nextEvent.jam ? <span aria-hidden="true">·</span> : null}
                {nextEvent.jam ? <span>{nextEvent.jam}</span> : null}
                {price ? <span aria-hidden="true">·</span> : null}
                {price ? <span>Mulai {price}</span> : null}
              </p>
            </motion.div>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 26 }}
              whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col justify-end gap-6 border-t border-[var(--text-on-dark)]/20 pt-6 lg:border-t-0 lg:pt-0"
            >
              {nextEvent.deskripsi ? (
                <p className="ks-body max-w-md text-[var(--text-on-dark)]/75">{nextEvent.deskripsi}</p>
              ) : (
                <p className="ks-body max-w-md text-[var(--text-on-dark)]/75">
                  Satu panggung, tiga rasa. Pesan tiket cheki dan temui member di lokasi.
                </p>
              )}
              <div className="flex flex-wrap items-center gap-3">
                <Link to={checkoutUrl(nextEvent)} className="ks-btn ks-btn-light">
                  Pesan tiket
                </Link>
                <Link
                  to="/shop"
                  className="ks-btn border border-[var(--text-on-dark)]/30 text-[var(--text-on-dark)] hover:border-[var(--text-on-dark)]"
                >
                  Lihat cheki
                </Link>
              </div>
            </motion.div>
          </div>
        ) : (
          <div className="pt-12">
            <p className="max-w-xl font-display text-3xl font-black leading-tight text-[var(--text-on-dark)] sm:text-5xl">
              Belum ada jadwal live.
            </p>
            <p className="ks-body mt-4 max-w-md text-[var(--text-on-dark)]/70">
              {config?.empty_text || 'Pantau kanal resmi Kohi Sekai untuk jadwal panggung berikutnya.'}
            </p>
          </div>
        )}

        <div className="mt-16">
          {rest.length > 0 ? (
            rest.map((event) => <EventRow key={event.id} event={event} />)
          ) : (
            <p className="border-t border-[var(--text-on-dark)]/15 pt-5 text-sm font-medium text-[var(--text-on-dark)]/50">
              Belum ada jadwal lain.
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
