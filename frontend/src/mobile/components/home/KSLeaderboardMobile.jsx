import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FaCrown, FaCamera, FaCoffee } from 'react-icons/fa'
import api from '../../../lib/api'
import { getMemberFlavor } from '../../../shared/memberFlavors'

const getInitials = (name) => {
  if (!name) return 'KS'
  const parts = name.trim().split(/\s+/)
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  return name.slice(0, 2).toUpperCase()
}

const KSLeaderboardMobile = ({ members = [], labels = {} }) => {
  const [leaderboard, setLeaderboard] = useState([])
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState('all')
  const [memberId, setMemberId] = useState('all')

  const fetchLeaderboard = async () => {
    try {
      setLoading(true)
      const res = await api.get(`/leaderboard?period=${period}&member_id=${memberId}&cheki_type=all`)
      if (res.data?.success) {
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
      console.error('KSLeaderboardMobile fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLeaderboard()
  }, [period, memberId])

  const displayMembers = members.filter((m) => m.member_id !== 'group')
  const topFan = leaderboard[0] || null
  const restFans = leaderboard.slice(1)

  return (
    <section className="relative overflow-hidden bg-[var(--bg-surface-alt)] py-12">
      <div className="mx-auto w-full max-w-md px-4">
        <h2
          className="font-display font-black tracking-[-0.02em] text-[var(--text-primary)]"
          style={{ fontSize: 'clamp(2.25rem, 10vw, 3.25rem)', lineHeight: 1.02 }}
        >
          {labels?.leaderboard_title || 'Top Cheki Regulars'}
        </h2>
        <p className="mt-2 text-base leading-relaxed text-[var(--text-secondary)]">
          {labels?.leaderboard_desc || 'Podium cangkir kolektor cheki Kohi Sekai.'}
        </p>

        {/* Pill Filters */}
        <div className="mt-4 flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'Semua' },
            { id: 'month', label: 'Bulan Ini' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setPeriod(item.id)}
              className={`min-h-[38px] rounded-full px-4 text-xs font-bold ${
                period === item.id
                  ? 'bg-[var(--bg-contrast-band)] text-[var(--text-on-dark)] dark:bg-[var(--primary)] dark:text-[var(--on-primary)]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] dark:bg-[var(--surface)]'
              }`}
            >
              {item.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setMemberId('all')}
            className={`min-h-[38px] rounded-full px-4 text-xs font-bold ${
              memberId === 'all'
                ? 'bg-[var(--accent-primary)] text-[var(--on-primary)]'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] dark:bg-[var(--surface)]'
            }`}
          >
            Semua Member
          </button>

          {displayMembers.map((m, idx) => {
            const fl = getMemberFlavor(m, idx)
            const active = String(memberId) === String(m.member_id)
            return (
              <button
                key={m.member_id}
                type="button"
                onClick={() => setMemberId(m.member_id)}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 text-xs font-bold ${
                  active
                    ? 'bg-[var(--bg-contrast-band)] text-[var(--text-on-dark)] dark:bg-[var(--primary)] dark:text-[var(--on-primary)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-primary)] dark:bg-[var(--surface)]'
                }`}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: m.color || fl.accent }} aria-hidden="true" />
                {m.nama_panggung}
              </button>
            )
          })}
        </div>

        <div className="mt-5">
          {loading ? (
            <div className="rounded-[28px] bg-[var(--bg-surface)] p-6 text-center text-sm text-[var(--text-secondary)] dark:bg-[var(--surface)]">
              Menyeduh papan peringkat...
            </div>
          ) : leaderboard.length === 0 ? (
            <div className="rounded-[28px] bg-[var(--bg-surface)] p-6 text-center shadow-[0_10px_24px_rgba(42,22,14,0.08)] dark:bg-[var(--surface)]">
              <p className="text-base font-medium text-[var(--text-secondary)]">
                Belum ada catatan cheki pada periode ini.
              </p>
              <Link
                to="/shop"
                className="mt-4 inline-flex min-h-[42px] items-center rounded-full bg-[var(--accent-primary)] px-6 text-xs font-bold text-[var(--on-primary)]"
              >
                Pesan Tiket Cheki
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {topFan && (
                <div className="relative overflow-hidden rounded-t-[28px] rounded-b-[40px] bg-[var(--bg-surface)] p-6 text-center shadow-[0_16px_36px_rgba(42,22,14,0.12)] dark:bg-[var(--surface)]">
                  <div className="absolute inset-x-0 top-0 h-2.5 bg-[var(--accent-gold)]" aria-hidden="true" />

                  <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-gold)] px-3.5 py-1 text-xs font-bold text-[#2A160E]">
                    <FaCrown aria-hidden="true" />
                    Peringkat #1
                  </span>

                  <div className="mx-auto mt-3 flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-[var(--bg-contrast-band)] font-display text-lg font-bold text-[var(--text-on-dark)]">
                    {topFan.avatarUrl ? (
                      <img src={topFan.avatarUrl} alt={topFan.name} className="h-full w-full object-cover" />
                    ) : (
                      getInitials(topFan.name)
                    )}
                  </div>

                  <h3 className="mt-3 font-display text-2xl font-bold text-[var(--text-primary)]">
                    {topFan.name}
                  </h3>
                  {topFan.oshiName && (
                    <p className="mt-0.5 text-sm font-semibold text-[var(--accent-primary)]">
                      Oshi: {topFan.oshiName}
                    </p>
                  )}

                  <div className="mt-4 inline-flex items-baseline gap-2 rounded-full bg-[var(--bg-surface-alt)] px-5 py-1.5 dark:bg-[var(--background)]">
                    <FaCamera className="text-xs text-[var(--accent-primary)]" aria-hidden="true" />
                    <span className="font-display text-2xl font-black text-[var(--text-primary)]">{topFan.chekiCount}</span>
                    <span className="text-xs font-semibold text-[var(--text-secondary)]">Cheki</span>
                  </div>
                </div>
              )}

              {restFans.length > 0 && (
                <div className="space-y-2.5">
                  {restFans.map((entry, idx) => (
                    <div
                      key={`${entry.name}-${idx}`}
                      className="flex items-center justify-between gap-3 rounded-[20px] bg-[var(--bg-surface)] px-4 py-3 shadow-[0_6px_16px_rgba(42,22,14,0.07)] dark:bg-[var(--surface)]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--bg-surface-alt)] font-mono text-xs font-bold text-[var(--text-primary)] dark:bg-[var(--background)]">
                          <FaCoffee className="mr-0.5 text-[10px] text-[var(--accent-primary)]" aria-hidden="true" />
                          {idx + 2}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[var(--text-primary)]">{entry.name}</p>
                          {entry.oshiName && (
                            <p className="text-xs text-[var(--text-secondary)]">Oshi: {entry.oshiName}</p>
                          )}
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-[var(--bg-surface-alt)] px-3 py-1 text-xs font-bold text-[var(--text-primary)] dark:bg-[var(--background)]">
                        {entry.chekiCount} Cheki
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default KSLeaderboardMobile
