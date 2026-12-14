import { Link } from 'react-router-dom'

const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

function parseDateParts(event) {
  if (!event) return { day: '--', month: '' }
  if (event.day || event.month) {
    return {
      day: String(event.day || '--').padStart(2, '0'),
      month: event.month || '',
    }
  }
  if (event.date) {
    const parsed = new Date(event.date)
    if (!Number.isNaN(parsed.getTime())) {
      return {
        day: String(parsed.getDate()).padStart(2, '0'),
        month: MONTHS_ID[parsed.getMonth()] || '',
      }
    }
  }
  return { day: '--', month: '' }
}

export default function HeroActions({
  motto = 'Seperti kopi, kami hadir untuk beri tambahan energi.',
  event,
  chekiTo = '/shop',
  eventTo = '/shop',
}) {
  const { day, month } = parseDateParts(event)

  return (
    <div className="mt-7 flex w-full flex-col gap-5 border-t border-[var(--text-on-dark)]/20 pt-6 lg:flex-row lg:items-center lg:justify-between">
      <p className="ks-body font-medium text-[var(--text-on-dark)] lg:whitespace-nowrap">
        {motto}
      </p>

      <div className="flex flex-wrap items-center gap-3 lg:shrink-0">
        <Link
          to={chekiTo}
          className="ks-btn whitespace-nowrap bg-[#C85A17] text-[#FFFBF7] hover:bg-[#A3440C]"
        >
          Pesan Cheki
        </Link>

        {event ? (
          <Link
            to={eventTo}
            className="inline-flex min-h-[52px] items-center gap-3.5 rounded-[16px] border border-[var(--text-on-dark)]/25 bg-[#231310] px-4 py-2 text-left text-[var(--text-on-dark)] transition-colors hover:border-[var(--text-on-dark)]/60"
            aria-label={`Live berikutnya ${event.title || 'Kohi Sekai'}${event.city ? ` di ${event.city}` : ''}`}
          >
            <div className="flex flex-col items-center justify-center leading-none">
              <span className="font-display text-2xl font-black tabular-nums text-[#E8944A]">
                {day}
              </span>
              {month ? (
                <span className="mt-0.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[var(--text-on-dark)]/75">
                  {month}
                </span>
              ) : null}
            </div>

            <span className="h-7 w-px bg-[var(--text-on-dark)]/20" aria-hidden="true" />

            <div className="min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-on-dark)]/65">
                Live berikutnya
              </span>
              <span className="block max-w-[200px] truncate text-sm font-extrabold leading-tight text-[var(--text-on-dark)]">
                {event.title || 'Live Kohi Sekai'}
              </span>
              {event.city ? (
                <span className="block max-w-[200px] truncate text-xs font-medium text-[var(--text-on-dark)]/75">
                  {event.city}
                </span>
              ) : null}
            </div>
          </Link>
        ) : null}
      </div>
    </div>
  )
}
