import { Link } from 'react-router-dom'
import { checkoutUrl, eventParts, eventTitle, rupiah } from '../../../components/home-v2/homeUtils'

export default function MobileSchedule({ events = [], config = {} }) {
  const nextEvent = events[0] || null
  const rest = events.slice(1)
  const when = eventParts(nextEvent)
  const price = rupiah(nextEvent?.harga_tiket)

  return (
    <section id="jadwal" className="bg-[var(--bg-contrast-band)] px-5 py-16 text-[var(--text-on-dark)]">
      <div className="flex items-end justify-between gap-4 border-b border-[var(--text-on-dark)]/20 pb-4">
        <h2 className="font-display text-2xl font-black tracking-[-0.03em]">Jadwal</h2>
        <Link to="/shop" className="min-h-[44px] inline-flex items-center text-sm font-bold text-[var(--text-on-dark)]/70">
          Semua tiket
        </Link>
      </div>

      {nextEvent && when ? (
        <div className="pt-7">
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-[var(--stage-pink)]">Live terdekat</p>
          <div className="mt-4 flex items-end gap-3">
            <span className="ks-display leading-none" style={{ fontSize: 'clamp(6.5rem, 30vw, 9rem)' }} aria-hidden="true">
              {when.day}
            </span>
            <span className="mb-2 flex flex-col">
              <span className="font-display text-xl font-black uppercase tracking-[-0.02em]">{when.month}</span>
              <span className="text-sm font-bold text-[var(--text-on-dark)]/50">{when.year}</span>
            </span>
          </div>

          <h3 className="mt-5 font-display text-2xl font-black leading-tight tracking-[-0.02em]">{eventTitle(nextEvent)}</h3>
          <p className="mt-2 text-base font-semibold text-[var(--text-on-dark)]/70">
            {[nextEvent.lokasi, nextEvent.jam].filter(Boolean).join(' · ') || 'Lokasi menyusul'}
          </p>
          {price ? <p className="mt-1 text-sm font-semibold text-[var(--text-on-dark)]/55">Tiket {price}</p> : null}

          <Link to={checkoutUrl(nextEvent)} className="ks-btn ks-btn-light mt-6 w-full">
            Pesan tiket
          </Link>
        </div>
      ) : (
        <div className="pt-7">
          <p className="font-display text-3xl font-black leading-tight">Belum ada jadwal live.</p>
          <p className="mt-3 text-base font-medium text-[var(--text-on-dark)]/70">
            {config?.empty_text || 'Pantau kanal resmi Kohi Sekai untuk jadwal panggung berikutnya.'}
          </p>
        </div>
      )}

      <div className="mt-10">
        {rest.length > 0 ? (
          rest.map((event) => {
            const item = eventParts(event)
            return (
              <Link
                key={event.id}
                to={checkoutUrl(event)}
                className="flex min-h-[64px] items-center gap-3 border-t border-[var(--text-on-dark)]/15 py-3"
              >
                <span className="w-[58px] shrink-0 text-sm font-bold text-[var(--text-on-dark)]/60">
                  {item?.day} {item?.shortMonth}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold">{eventTitle(event)}</span>
                  <span className="block text-xs text-[var(--text-on-dark)]/55">{event.lokasi || 'Lokasi menyusul'}</span>
                </span>
                <span aria-hidden="true" className="text-[var(--text-on-dark)]/50">→</span>
              </Link>
            )
          })
        ) : (
          <p className="border-t border-[var(--text-on-dark)]/15 pt-4 text-sm font-medium text-[var(--text-on-dark)]/50">
            Belum ada jadwal lain.
          </p>
        )}
      </div>
    </section>
  )
}
