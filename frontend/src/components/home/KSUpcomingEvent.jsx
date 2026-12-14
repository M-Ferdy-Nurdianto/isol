import { motion, useReducedMotion } from 'motion/react'
import { Link, useNavigate } from 'react-router-dom'
import { FaCalendarAlt, FaMapMarkerAlt, FaTicketAlt, FaClock, FaStar } from 'react-icons/fa'
import { CremaContourOverlay } from '../ui/CoffeePatterns'

const ticketCode = (event, index) => {
  const raw = String(event?.id ?? index + 1).replace(/[^a-zA-Z0-9]/g, '').slice(-4)
  return `KS-${(raw || '0001').toUpperCase()}`
}

const KSUpcomingEvent = ({ events = [], config = {}, labels = {} }) => {
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()
  const displayEvents = Array.isArray(events) && events.length > 0 ? events : []

  const handleBookEvent = (evt) => {
    if (!evt?.id) {
      navigate('/shop')
      return
    }
    navigate(`/checkout?eventId=${evt.id}`)
  }

  return (
    <section className="relative overflow-hidden bg-[var(--bg-contrast-band)] py-16 text-[var(--text-on-dark)] lg:py-24 dark:bg-[var(--background)]">
      <CremaContourOverlay />

      <div className="relative z-10 mx-auto max-w-[1400px] px-6 lg:px-10">
        <div className="flex flex-col gap-4 pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              className="font-display font-black tracking-[-0.02em] text-[var(--text-on-dark)]"
              style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)', lineHeight: 1.02 }}
            >
              {labels?.upcoming_title || 'Jadwal Panggung'}
            </h2>
            {labels?.upcoming_desc && (
              <p className="mt-3 max-w-xl text-base leading-relaxed text-[var(--text-on-dark-muted)]">
                {labels.upcoming_desc}
              </p>
            )}
          </div>

          <Link
            to="/shop"
            className="inline-flex min-h-[44px] shrink-0 items-center self-start rounded-full bg-[var(--bg-surface)] px-6 text-sm font-bold text-[var(--text-primary)] shadow-[0_10px_24px_rgba(0,0,0,0.22)] transition-transform hover:-translate-y-0.5 sm:self-auto dark:bg-[var(--surface)] dark:text-[var(--text-primary)]"
          >
            {labels?.upcoming_cta || 'Semua Tiket'}
          </Link>
        </div>

        <div className="mt-4 space-y-6">
          {displayEvents.length === 0 ? (
            <div className="rounded-[32px] bg-[var(--text-on-dark)]/10 px-6 py-14 text-center">
              <FaCalendarAlt className="mx-auto text-3xl text-[var(--accent-gold)]" aria-hidden="true" />
              <p className="mx-auto mt-3 max-w-md whitespace-pre-wrap text-base leading-relaxed text-[var(--text-on-dark-muted)]">
                {config?.empty_text || 'Belum ada jadwal event terdekat.'}
              </p>
            </div>
          ) : (
            displayEvents.map((event, idx) => {
              const isSpecial = Boolean(event.is_special)
              const serial = ticketCode(event, idx)
              const eventName = event.nama_event || event.nama || 'Kohi Sekai Live'
              const priceLabel = event.harga_tiket
                ? `Rp ${Number(event.harga_tiket).toLocaleString('id-ID')}`
                : 'Tiket Cheki Tersedia'

              return (
                <motion.article
                  key={event.id || idx}
                  initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  className="relative grid overflow-visible rounded-[32px] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_20px_48px_rgba(0,0,0,0.28)] lg:grid-cols-12 dark:bg-[var(--surface)]"
                >
                  {/* Semi-circle Ticket Notches (Left & Right on desktop, Top/Bottom tear feel) */}
                  <span
                    aria-hidden="true"
                    className="hidden lg:block absolute -top-3.5 left-[25%] h-7 w-7 -translate-x-1/2 rounded-full bg-[var(--bg-contrast-band)] dark:bg-[var(--background)]"
                  />
                  <span
                    aria-hidden="true"
                    className="hidden lg:block absolute -bottom-3.5 left-[25%] h-7 w-7 -translate-x-1/2 rounded-full bg-[var(--bg-contrast-band)] dark:bg-[var(--background)]"
                  />
                  <span
                    aria-hidden="true"
                    className="hidden lg:block absolute -top-3.5 left-[75%] h-7 w-7 -translate-x-1/2 rounded-full bg-[var(--bg-contrast-band)] dark:bg-[var(--background)]"
                  />
                  <span
                    aria-hidden="true"
                    className="hidden lg:block absolute -bottom-3.5 left-[75%] h-7 w-7 -translate-x-1/2 rounded-full bg-[var(--bg-contrast-band)] dark:bg-[var(--background)]"
                  />

                  {/* Left Date Stub */}
                  <div className="flex flex-row items-center justify-between rounded-t-[32px] border-b-2 border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] px-7 py-6 lg:col-span-3 lg:flex-col lg:items-start lg:justify-between lg:rounded-l-[32px] lg:rounded-tr-none lg:border-b-0 lg:border-r-2 dark:bg-[var(--background)] dark:border-[var(--border)]">
                    <div>
                      <span className="block font-mono text-xs font-bold text-[var(--text-secondary)]">
                        {serial}
                      </span>
                      <div className="mt-2 flex items-baseline gap-2 lg:block">
                        <span className="font-display text-4xl font-black leading-none text-[var(--text-primary)] lg:text-5xl">
                          {String(event.tanggal || '--').padStart(2, '0')}
                        </span>
                        <span className="block text-sm font-bold text-[var(--accent-primary)] lg:mt-1">
                          {event.bulan} {event.tahun}
                        </span>
                      </div>
                    </div>

                    {isSpecial && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-cherry)] px-3.5 py-1 text-xs font-bold text-white">
                        <FaStar aria-hidden="true" />
                        Special Stage
                      </span>
                    )}
                  </div>

                  {/* Center Event Details */}
                  <div className="flex flex-col justify-between p-6 lg:col-span-6 lg:px-9 lg:py-7">
                    <div>
                      <h3 className="font-display text-2xl font-bold leading-tight text-[var(--text-primary)] sm:text-3xl">
                        {eventName}
                      </h3>
                      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-[var(--text-secondary)]">
                        {event.lokasi && (
                          <span className="inline-flex items-center gap-2">
                            <FaMapMarkerAlt className="text-[var(--accent-primary)]" aria-hidden="true" />
                            {event.lokasi}
                          </span>
                        )}
                        {event.jam && (
                          <span className="inline-flex items-center gap-2">
                            <FaClock className="text-[var(--accent-primary)]" aria-hidden="true" />
                            {event.jam}
                          </span>
                        )}
                      </div>
                      {event.deskripsi && (
                        <p className="mt-3 line-clamp-2 text-base leading-relaxed text-[var(--text-secondary)]">
                          {event.deskripsi}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right Tear-Off Action Stub */}
                  <div className="flex flex-row items-center justify-between gap-4 rounded-b-[32px] border-t-2 border-dashed border-[var(--border-subtle)] px-7 py-6 lg:col-span-3 lg:flex-col lg:items-end lg:justify-center lg:rounded-r-[32px] lg:rounded-bl-none lg:border-l-2 lg:border-t-0 dark:border-[var(--border)]">
                    <div className="lg:text-right">
                      <span className="block text-xs font-semibold text-[var(--text-secondary)]">
                        Cheki Pass
                      </span>
                      <span className="mt-0.5 block font-mono text-base font-bold text-[var(--text-primary)]">
                        {priceLabel}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleBookEvent(event)}
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[var(--accent-primary)] px-6 text-sm font-bold text-[var(--on-primary)] shadow-[0_8px_20px_rgba(184,103,46,0.28)] transition-transform hover:-translate-y-0.5 hover:bg-[var(--accent-primary-hover)]"
                    >
                      <FaTicketAlt aria-hidden="true" />
                      Pesan Tiket
                    </button>
                  </div>
                </motion.article>
              )
            })
          )}
        </div>
      </div>
    </section>
  )
}

export default KSUpcomingEvent
