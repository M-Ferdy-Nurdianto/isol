import { useState, useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router-dom'
import { FaCrown, FaCamera, FaCoffee } from 'react-icons/fa'
import api from '../../lib/api'
import { getMemberFlavor } from '../../shared/memberFlavors'

const getInitials = (name) => {
  if (!name) return 'KS'
  const parts = name.trim().split(/\s+/)
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  return name.slice(0, 2).toUpperCase()
}

const CupPodiumCard = ({ entry, rank, reduceMotion }) => {
  const isFirst = rank === 1
  const flavor = getMemberFlavor(entry.oshiName || '', rank - 1)
  const heightClass = isFirst ? 'md:min-h-[300px] md:-translate-y-4' : rank === 2 ? 'md:min-h-[250px]' : 'md:min-h-[230px]'

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, delay: (rank - 1) * 0.08 }}
      className={`relative flex flex-col items-center justify-between overflow-hidden rounded-t-[36px] rounded-b-[48px] bg-[var(--bg-surface)] p-6 text-center shadow-[0_18px_40px_rgba(42,22,14,0.12)] dark:bg-[var(--surface)] ${heightClass}`}
    >
      {/* Crema Foam Top Rim */}
      <div
        className="absolute inset-x-0 top-0 h-3"
        style={{ backgroundColor: isFirst ? 'var(--accent-gold)' : flavor.accent }}
        aria-hidden="true"
      />

      <div className="mt-2 flex flex-col items-center">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold ${
            isFirst
              ? 'bg-[var(--accent-gold)] text-[#2A160E]'
              : 'bg-[var(--bg-surface-alt)] text-[var(--text-primary)] dark:bg-[var(--background)]'
          }`}
        >
          {isFirst ? <FaCrown aria-hidden="true" /> : <FaCoffee aria-hidden="true" />}
          Peringkat #{rank}
        </span>

        <div className="mt-4 flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-[var(--bg-contrast-band)] font-display text-xl font-bold text-[var(--text-on-dark)] shadow-[0_8px_20px_rgba(42,22,14,0.16)]">
          {entry.avatarUrl ? (
            <img src={entry.avatarUrl} alt={entry.name} className="h-full w-full object-cover" />
          ) : (
            getInitials(entry.name)
          )}
        </div>

        <h3 className="mt-3 font-display text-2xl font-bold text-[var(--text-primary)]">
          {entry.name}
        </h3>
        {entry.oshiName && (
          <p className="mt-1 text-sm font-semibold text-[var(--accent-primary)]">
            Oshi: {entry.oshiName}
          </p>
        )}
      </div>

      <div className="mt-5 inline-flex items-baseline gap-2 rounded-full bg-[var(--bg-surface-alt)] px-5 py-2 dark:bg-[var(--background)]">
        <FaCamera className="text-xs text-[var(--accent-primary)]" aria-hidden="true" />
        <span className="font-display text-2xl font-black text-[var(--text-primary)]">
          {entry.chekiCount}
        </span>
        <span className="text-sm font-semibold text-[var(--text-secondary)]">Cheki</span>
      </div>
    </motion.div>
  )
}

const KSLeaderboard = ({ members = [], labels = {} }) => {
  const reduceMotion = useReducedMotion()
  const [leaderboard, setLeaderboard] = useState([])
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState('all')
  const [memberId, setMemberId] = useState('all')

  const fetchLeaderboard = async () => {
    try {
      setLoading(true)
      const res = await api.get(`/leaderboard?period=${period}&member_id=${memberId}&cheki_type=all`)
      if (res.data.success) {
        const raw = res.data.data || []
        const seen = new Map()
        raw.forEach((entry) => {
          const key = (entry.name || '').trim().toUpperCase()
          const existing = seen.get(key)
          if (!existing || entry.chekiCount > existing.chekiCount) {
            seen.set(key, entry)
          }
        })
        const deduped = Array.from(seen.values())
          .sort((a, b) => b.chekiCount - a.chekiCount)
          .slice(0, 10)
        setLeaderboard(deduped)
      }
    } catch (err) {
      console.error('Leaderboard fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLeaderboard()
  }, [period, memberId])

  const displayMembers = members.filter((m) => m.member_id !== 'group')
  const topThree = leaderboard.slice(0, 3)
  const restFans = leaderboard.slice(3)

  // Arrange podium cleanly: if 1 person -> centered solo cup; if 2 -> 1st & 2nd; if 3 -> 2nd, 1st, 3rd
  const podiumOrder =
    topThree.length === 3
      ? [
          { entry: topThree[1], rank: 2 },
          { entry: topThree[0], rank: 1 },
          { entry: topThree[2], rank: 3 },
        ]
      : topThree.map((entry, idx) => ({ entry, rank: idx + 1 }))

  return (
    <section className="relative overflow-hidden bg-[var(--bg-surface-alt)] py-16 lg:py-24">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
        {/* Header & Pill Filters */}
        <div className="flex flex-col gap-6 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2
              className="font-display font-black tracking-[-0.02em] text-[var(--text-primary)]"
              style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)', lineHeight: 1.02 }}
            >
              {labels?.leaderboard_title || 'Top Cheki Regulars'}
            </h2>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
              {labels?.leaderboard_desc || 'Podium cangkir apresiasi bagi kolektor cheki Kohi Sekai.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'Semua Waktu' },
              { id: 'month', label: 'Bulan Ini' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setPeriod(item.id)}
                className={`min-h-[40px] rounded-full px-5 text-sm font-bold transition-colors ${
                  period === item.id
                    ? 'bg-[var(--bg-contrast-band)] text-[var(--text-on-dark)] dark:bg-[var(--primary)] dark:text-[var(--on-primary)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] dark:bg-[var(--surface)]'
                }`}
              >
                {item.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setMemberId('all')}
              className={`min-h-[40px] rounded-full px-5 text-sm font-bold transition-colors ${
                memberId === 'all'
                  ? 'bg-[var(--accent-primary)] text-[var(--on-primary)]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] dark:bg-[var(--surface)]'
              }`}
            >
              Semua Member
            </button>

            {displayMembers.map((m, idx) => {
              const flavor = getMemberFlavor(m, idx)
              const active = String(memberId) === String(m.member_id)
              return (
                <button
                  key={m.member_id}
                  type="button"
                  onClick={() => setMemberId(m.member_id)}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 text-sm font-bold transition-colors ${
                    active
                      ? 'bg-[var(--bg-contrast-band)] text-[var(--text-on-dark)] dark:bg-[var(--primary)] dark:text-[var(--on-primary)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-primary)] dark:bg-[var(--surface)]'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: m.color || flavor.accent }}
                    aria-hidden="true"
                  />
                  {m.nama_panggung}
                </button>
              )
            })}
          </div>
        </div>

        {/* Cup Podium Area */}
        <div className="mt-4">
          {loading ? (
            <div className="rounded-[32px] bg-[var(--bg-surface)] p-10 text-center text-base text-[var(--text-secondary)] shadow-[0_12px_28px_rgba(42,22,14,0.08)] dark:bg-[var(--surface)]">
              Menyeduh papan peringkat...
            </div>
          ) : leaderboard.length === 0 ? (
            <div className="flex flex-col items-center justify-between gap-5 rounded-[36px] bg-[var(--bg-surface)] p-8 text-center shadow-[0_14px_34px_rgba(42,22,14,0.09)] sm:flex-row sm:text-left dark:bg-[var(--surface)]">
              <div>
                <h3 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                  Cangkir Podium Pertama Menunggu
                </h3>
                <p className="mt-1 text-base text-[var(--text-secondary)]">
                  Pesan tiket cheki di event terdekat dan jadilah regular pertama Kohi Sekai.
                </p>
              </div>
              <Link
                to="/shop"
                className="inline-flex min-h-[48px] shrink-0 items-center rounded-full bg-[var(--accent-primary)] px-7 text-sm font-bold text-[var(--on-primary)] shadow-[0_8px_20px_rgba(184,103,46,0.28)]"
              >
                Pesan Tiket Cheki
              </Link>
            </div>
          ) : (
            <>
              <div
                className={`grid items-end gap-6 ${
                  topThree.length === 1
                    ? 'mx-auto max-w-md grid-cols-1'
                    : topThree.length === 2
                    ? 'mx-auto max-w-3xl md:grid-cols-2'
                    : 'md:grid-cols-3'
                }`}
              >
                {podiumOrder.map(({ entry, rank }) => (
                  <CupPodiumCard key={`${entry.name}-${rank}`} entry={entry} rank={rank} reduceMotion={reduceMotion} />
                ))}
              </div>

              {restFans.length > 0 && (
                <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {restFans.map((entry, idx) => (
                    <div
                      key={`${entry.name}-${idx}`}
                      className="flex items-center justify-between gap-4 rounded-[24px] bg-[var(--bg-surface)] px-5 py-4 shadow-[0_8px_20px_rgba(42,22,14,0.07)] dark:bg-[var(--surface)]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--bg-surface-alt)] font-mono text-xs font-bold text-[var(--text-primary)] dark:bg-[var(--background)]">
                          #{idx + 4}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-base font-bold text-[var(--text-primary)]">
                            {entry.name}
                          </p>
                          {entry.oshiName && (
                            <p className="text-sm text-[var(--text-secondary)]">Oshi: {entry.oshiName}</p>
                          )}
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-[var(--bg-surface-alt)] px-3.5 py-1 text-sm font-bold text-[var(--text-primary)] dark:bg-[var(--background)]">
                        {entry.chekiCount} Cheki
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  )
}

export default KSLeaderboard
