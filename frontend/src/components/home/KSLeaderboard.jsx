import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import api from '../../lib/api'
import { getMemberFlavor } from '../../shared/memberFlavors'
import {
  buildDesktopPodiumSlots,
  buildRankFourToTen,
  CHEKI_TYPE_OPTIONS,
  getInitials,
  getRankTheme,
  normalizeLeaderboardRows,
  PERIOD_OPTIONS,
} from '../../shared/leaderboardUtils'
import { LeaderboardBackdrop } from './SectionBackdrops'
import PodiumStatsBox from './PodiumStatsBox'

const PodiumCard = ({ entry, rank, reduceMotion }) => {
  const isFirst = rank === 1
  const theme = getRankTheme(rank)
  const heightClass = isFirst
    ? 'md:min-h-[312px] md:-translate-y-3'
    : rank === 2
      ? 'md:min-h-[280px]'
      : 'md:min-h-[264px]'

  if (!entry) {
    return (
      <div
        className={`relative flex flex-col items-center justify-between rounded-[6px] border border-dashed border-[var(--border-card)] bg-[var(--bg-surface)] p-6 text-center opacity-80 ${heightClass}`}
      >
        <div className="mt-1 flex flex-col items-center">
          <span
            className="inline-flex items-center rounded-[4px] border px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.08em]"
            style={{
              borderColor: theme.border,
              backgroundColor: theme.bg,
              color: theme.sub,
            }}
          >
            Top #{rank}
          </span>

          <div className="mt-4 flex h-16 w-16 items-center justify-center rounded-full border border-dashed border-[var(--border-card)] bg-[var(--bg-canvas)] font-display text-2xl font-extrabold text-[var(--text-muted)]">
            &ndash;
          </div>

          <h3 className="mt-3.5 font-display text-2xl font-extrabold uppercase leading-tight text-[var(--text-secondary)]">
            Open Spot
          </h3>
          <p className="mt-1.5 text-xs text-[var(--text-muted)]">No cheki recorded yet</p>
        </div>

        <PodiumStatsBox empty className="mt-5" />
      </div>
    )
  }

  const oshiLabel = entry.memberName || entry.oshiName || ''
  const flavor = getMemberFlavor(oshiLabel, rank - 1)

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.4, delay: (rank - 1) * 0.06 }}
      className={`relative flex flex-col items-center justify-between rounded-[6px] border p-6 text-center ${heightClass}`}
      style={{
        backgroundColor: theme.bg,
        borderColor: theme.border,
      }}
    >
      <div className="mt-1 flex flex-col items-center">
        <span
          className="inline-flex items-center rounded-[4px] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.08em]"
          style={{
            backgroundColor: theme.badgeBg,
            color: theme.badgeFg,
          }}
        >
          Top #{rank}
        </span>

        <div className="mt-4 flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-[var(--bg-contrast-band)] font-display text-xl font-extrabold text-[var(--text-on-dark)]">
          {entry.avatarUrl ? (
            <img src={entry.avatarUrl} alt={entry.name} className="h-full w-full object-cover" />
          ) : (
            getInitials(entry.name)
          )}
        </div>

        <h3 className="mt-3.5 font-display text-2xl font-extrabold uppercase leading-tight text-[var(--text-primary)]">
          {entry.name}
        </h3>

        {oshiLabel ? (
          <span
            className="mt-2 inline-block rounded-[4px] px-2.5 py-0.5 text-xs font-bold"
            style={{ backgroundColor: flavor.color, color: flavor.ink }}
          >
            Oshi: {oshiLabel}
          </span>
        ) : null}
      </div>

      <PodiumStatsBox chekiCount={entry.chekiCount} points={entry.points} className="mt-5" />
    </motion.div>
  )
}

const KSLeaderboard = ({ members = [], labels = {}, initialLeaderboard = null }) => {
  const reduceMotion = useReducedMotion()
  const [leaderboard, setLeaderboard] = useState(() =>
    Array.isArray(initialLeaderboard) ? normalizeLeaderboardRows(initialLeaderboard) : []
  )
  const [loading, setLoading] = useState(!Array.isArray(initialLeaderboard))
  const [period, setPeriod] = useState('all')
  const [memberId, setMemberId] = useState('all')
  const [chekiType, setChekiType] = useState('all')

  useEffect(() => {
    let mounted = true
    const fetchLeaderboard = async () => {
      try {
        setLoading(true)
        const res = await api.get(
          `/leaderboard?period=${period}&member_id=${memberId}&cheki_type=${chekiType}`
        )
        if (!mounted) return
        if (res.data?.success) {
          setLeaderboard(normalizeLeaderboardRows(res.data.data || []))
        }
      } catch (err) {
        console.error('Leaderboard fetch error:', err)
      } finally {
        if (mounted) setLoading(false)
      }
    }

    fetchLeaderboard()
    return () => {
      mounted = false
    }
  }, [period, memberId, chekiType])

  const displayMembers = Array.isArray(members)
    ? members.filter((m) => m.member_id !== 'group')
    : []

  const podiumSlots = buildDesktopPodiumSlots(leaderboard)
  const rankFourToTen = buildRankFourToTen(leaderboard)

  return (
    <section
      id="barista"
      className="relative overflow-hidden border-t border-[var(--border-section)] bg-[var(--bg-canvas)] py-16 lg:py-24"
      aria-label="Leaderboard Barista"
    >
      <LeaderboardBackdrop />

      <div className="ks-shell relative z-10">
        <div className="mb-8 border-b border-[var(--border-section)] pb-5">
          <h2 className="ks-zine-title">
            {!labels?.leaderboard_title || /^papan\s+peringkat$/i.test(labels.leaderboard_title)
              ? 'Leaderboard'
              : labels.leaderboard_title}
          </h2>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
            {labels?.leaderboard_desc ||
              'Podium apresiasi untuk para kolektor cheki resmi Kohi Sekai.'}
          </p>
        </div>

        <div className="mb-10 flex flex-col gap-3 rounded-[6px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter member">
            <button
              type="button"
              onClick={() => setMemberId('all')}
              className={`min-h-[40px] rounded-[4px] px-4 text-xs font-bold uppercase tracking-[0.06em] transition-colors ${
                memberId === 'all'
                  ? 'bg-[var(--accent-action)] text-[var(--on-primary)]'
                  : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              All Members
            </button>
            {displayMembers.map((m, idx) => {
              const flavor = getMemberFlavor(m, idx)
              const active = String(memberId) === String(m.member_id)
              return (
                <button
                  key={m.member_id}
                  type="button"
                  onClick={() => setMemberId(m.member_id)}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-[4px] px-4 text-xs font-bold uppercase tracking-[0.06em] transition-colors ${
                    active
                      ? 'bg-[var(--accent-action)] text-[var(--on-primary)]'
                      : 'bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-alt)]'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
                    style={{ backgroundColor: flavor.color }}
                    aria-hidden="true"
                  />
                  {m.nama_panggung}
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter waktu">
              {PERIOD_OPTIONS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPeriod(item.id)}
                  className={`min-h-[40px] rounded-[4px] px-3.5 text-xs font-bold transition-colors ${
                    period === item.id
                      ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                      : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter tipe cheki">
              {CHEKI_TYPE_OPTIONS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setChekiType(item.id)}
                  className={`min-h-[40px] rounded-[4px] px-3.5 text-xs font-bold transition-colors ${
                    chekiType === item.id
                      ? 'bg-[var(--accent-action)] text-[var(--on-primary)]'
                      : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <div aria-busy="true" aria-label="Loading leaderboard">
            <div className="grid items-end gap-5 md:grid-cols-3 lg:gap-6">
              {[2, 1, 3].map((rank) => {
                const heightClass =
                  rank === 1
                    ? 'md:min-h-[312px] md:-translate-y-3'
                    : rank === 2
                      ? 'md:min-h-[280px]'
                      : 'md:min-h-[264px]'
                return (
                  <div
                    key={`podium-skel-${rank}`}
                    className={`flex flex-col items-center justify-between rounded-[6px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-6 ${heightClass}`}
                  >
                    <div className="mt-1 flex w-full flex-col items-center">
                      <div className="h-6 w-20 rounded-[4px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                      <div className="mt-4 h-16 w-16 rounded-full bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                      <div className="mt-3.5 h-6 w-32 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                      <div className="mt-2 h-4 w-20 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                    </div>
                    <div className="mt-5 h-[58px] w-full rounded-[4px] bg-[var(--bg-canvas)] motion-safe:animate-pulse" />
                  </div>
                )
              })}
            </div>

            <div className="mt-8 overflow-hidden rounded-[6px] border border-[var(--border-card)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)]">
              {[4, 5, 6, 7, 8, 9, 10].map((rank) => (
                <div
                  key={`rank-skel-${rank}`}
                  className="flex items-center justify-between gap-4 px-5 py-3.5"
                >
                  <div className="flex items-center gap-3.5">
                    <span className="w-8 shrink-0 font-mono text-xs font-bold tabular-nums text-[var(--text-muted)]">
                      #{rank}
                    </span>
                    <div className="h-4 w-36 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                  </div>
                  <div className="h-4 w-20 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className="grid items-end gap-5 md:grid-cols-3 lg:gap-6">
              {podiumSlots.map(({ entry, rank }) => (
                <PodiumCard
                  key={`podium-${rank}-${entry?.name || 'empty'}`}
                  entry={entry}
                  rank={rank}
                  reduceMotion={reduceMotion}
                />
              ))}
            </div>

            <div className="mt-8 overflow-hidden rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)]">
              {rankFourToTen.map(({ rank, entry }) => {
                if (!entry) {
                  return (
                    <div
                      key={`rank-row-${rank}`}
                      className="flex items-center justify-between gap-4 px-5 py-3 text-[var(--text-muted)]"
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        <span className="w-8 shrink-0 font-mono text-xs font-bold tabular-nums">
                          #{rank}
                        </span>
                        <span className="truncate text-sm">Open spot</span>
                      </div>
                      <span className="shrink-0 font-mono text-xs tabular-nums">&ndash;</span>
                    </div>
                  )
                }

                const oshiLabel = entry.memberName || entry.oshiName || ''
                return (
                  <div
                    key={`rank-row-${rank}`}
                    className="flex items-center justify-between gap-4 px-5 py-3.5"
                  >
                    <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-0.5">
                      <span className="w-8 shrink-0 font-mono text-xs font-bold tabular-nums text-[var(--accent-text)]">
                        #{rank}
                      </span>
                      <span className="truncate text-sm font-bold text-[var(--text-primary)] sm:text-base">
                        {entry.name}
                      </span>
                      {oshiLabel ? (
                        <span className="text-xs text-[var(--text-secondary)]">
                          Oshi: {oshiLabel}
                        </span>
                      ) : null}
                    </div>

                    <div className="flex shrink-0 items-baseline gap-1.5 whitespace-nowrap font-mono text-xs tabular-nums">
                      <span className="font-bold text-[var(--text-primary)]">
                        {entry.chekiCount} Cheki
                      </span>
                      {entry.points !== undefined && entry.points !== null ? (
                        <>
                          <span className="text-[var(--text-muted)]" aria-hidden="true">
                            &middot;
                          </span>
                          <span className="text-[var(--text-secondary)]">{entry.points} Poin</span>
                        </>
                      ) : null}
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </section>
  )
}

export default KSLeaderboard
