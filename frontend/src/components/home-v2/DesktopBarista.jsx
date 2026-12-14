import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { FaCrown } from 'react-icons/fa'

function rankLabel(rank) {
  return `#${rank}`
}

export default function DesktopBarista({ leaderboard = [] }) {
  const reduceMotion = useReducedMotion()
  const top = leaderboard.slice(0, 3)

  return (
    <section id="barista" className="relative bg-transparent py-20 lg:py-28">
      <div className="ks-shell grid gap-12 lg:grid-cols-[1fr_0.9fr] lg:gap-20">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 22 }}
          whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-xl"
        >
          <p className="inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-[0.14em] text-[var(--stage-pink)]">
            <span className="ks-stage-dot" aria-hidden="true" />
            Barista
          </p>
          <h2 className="ks-title mt-4">Untuk Barista</h2>
          <p className="ks-body mt-5 text-[var(--text-secondary)]">
            Barista adalah nama untuk penggemar Kohi Sekai. Buat akun, kumpulkan poin dari cheki, lalu naik di papan Top Cheki.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/login?mode=register" className="ks-btn ks-btn-primary">
              Gabung jadi Barista
            </Link>
            <Link
              to="/profile"
              className="ks-btn ks-btn-ghost"
            >
              Lihat profil Barista
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 22 }}
          whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="flex items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
            <h3 className="font-display text-2xl font-black tracking-[-0.02em]">Top Cheki</h3>
            <span className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--text-secondary)]">
              Semua waktu
            </span>
          </div>

          {top.length === 0 ? (
            <p className="mt-6 text-base font-medium text-[var(--text-secondary)]">
              Papan Top Cheki belum terisi. Barista pertama yang mencatat cheki akan muncul di sini.
            </p>
          ) : (
            <ol className="mt-2">
              {top.map((entry, index) => (
                <li
                  key={`${entry.name}-${index}`}
                  className="flex items-center gap-4 border-b border-[var(--border-subtle)] py-4"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--bg-surface-alt)] font-display text-sm font-black text-[var(--text-primary)]">
                    {index === 0 ? <FaCrown size={14} aria-hidden="true" /> : rankLabel(index + 1)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-base font-extrabold text-[var(--text-primary)]">
                      {entry.name}
                    </span>
                    {entry.memberName ? (
                      <span className="block text-sm font-semibold text-[var(--text-secondary)]">
                        Oshi {entry.memberName}
                      </span>
                    ) : null}
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block text-base font-extrabold text-[var(--text-primary)]">
                      {entry.chekiCount} cheki
                    </span>
                    {entry.points !== undefined && entry.points !== null ? (
                      <span className="block text-sm font-semibold text-[var(--text-secondary)]">
                        {entry.points} poin
                      </span>
                    ) : null}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </motion.div>
      </div>
    </section>
  )
}
