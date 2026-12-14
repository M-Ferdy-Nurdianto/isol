import { Link } from 'react-router-dom'
import { FaCrown } from 'react-icons/fa'

export default function MobileBarista({ leaderboard = [] }) {
  const top = leaderboard.slice(0, 3)

  return (
    <section id="barista" className="bg-[var(--bg-canvas)] px-5 py-16">
      <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-[var(--stage-pink)]">
        <span className="ks-stage-dot" aria-hidden="true" />
        Barista
      </p>
      <h2 className="ks-title mt-3">Untuk Barista</h2>
      <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
        Barista adalah nama untuk penggemar Kohi Sekai. Buat akun, kumpulkan poin dari cheki, lalu naik di papan Top Cheki.
      </p>

      <Link to="/login?mode=register" className="ks-btn ks-btn-primary mt-6 w-full">
        Gabung jadi Barista
      </Link>

      <div className="mt-10 flex items-end justify-between border-b border-[var(--border-subtle)] pb-3">
        <h3 className="font-display text-xl font-black tracking-[-0.02em]">Top Cheki</h3>
        <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--text-secondary)]">Semua waktu</span>
      </div>

      {top.length === 0 ? (
        <p className="mt-4 text-sm font-medium text-[var(--text-secondary)]">
          Papan Top Cheki belum terisi. Barista pertama yang mencatat cheki akan muncul di sini.
        </p>
      ) : (
        <ol>
          {top.map((entry, index) => (
            <li key={`${entry.name}-${index}`} className="flex items-center gap-3 border-b border-[var(--border-subtle)] py-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--bg-surface-alt)] font-display text-xs font-black text-[var(--text-primary)]">
                {index === 0 ? <FaCrown size={12} aria-hidden="true" /> : `#${index + 1}`}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-extrabold text-[var(--text-primary)]">{entry.name}</span>
                {entry.memberName ? (
                  <span className="block text-xs font-semibold text-[var(--text-secondary)]">Oshi {entry.memberName}</span>
                ) : null}
              </span>
              <span className="shrink-0 text-right">
                <span className="block text-sm font-extrabold text-[var(--text-primary)]">{entry.chekiCount} cheki</span>
                {entry.points !== undefined && entry.points !== null ? (
                  <span className="block text-xs font-semibold text-[var(--text-secondary)]">{entry.points} poin</span>
                ) : null}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
