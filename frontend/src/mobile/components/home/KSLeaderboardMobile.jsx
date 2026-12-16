import { useEffect, useState } from 'react'
import api from '../../../lib/api'
import { getMemberFlavor } from '../../../shared/memberFlavors'
import {
  buildMobilePodiumSlots,
  buildRankFourToTen,
  CHEKI_TYPE_OPTIONS,
  getInitials,
  getRankTheme,
  normalizeLeaderboardRows,
  PERIOD_OPTIONS,
} from '../../../shared/leaderboardUtils'
import { LeaderboardBackdrop } from '../../../components/home/SectionBackdrops'
import PodiumStatsBox from '../../../components/home/PodiumStatsBox'

const KSLeaderboardMobile = ({ members = [], labels = {}, initialLeaderboard = null }) => {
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
        console.error('KSLeaderboardMobile fetch error:', err)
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

  const podiumSlots = buildMobilePodiumSlots(leaderboard)
  const rankFourToTen = buildRankFourToTen(leaderboard)

  return (
    <section
      id="barista"
      className="relative overflow-hidden border-t border-[var(--border-section)] bg-[var(--bg-canvas)] px-4 py-16"
      aria-label="Leaderboard Barista"
    >
      <LeaderboardBackdrop />

      <div className="relative z-10">
        <div className="mb-6 border-b border-[var(--border-section)] pb-5">
          <h2 className="ks-zine-title">
            {!labels?.leaderboard_title || /^papan\s+peringkat$/i.test(labels.leaderboard_title)
              ? 'Leaderboard'
              : labels.leaderboard_title}
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
            {labels?.leaderboard_desc ||
              'Podium apresiasi untuk para kolektor cheki resmi Kohi Sekai.'}
          </p>
        </div>

        <div className="space-y-2 rounded-[6px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-2.5">
          <div
            className="grid gap-1.5"
            style={{
              gridTemplateColumns:
                displayMembers.length <= 3
                  ? `repeat(${1 + displayMembers.length}, minmax(0, 1fr))`
                  : 'repeat(2, minmax(0, 1fr))',
            }}
            role="group"
            aria-label="Filter member"
          >
            <button
              type="button"
              onClick={() => setMemberId('all')}
              className={`flex min-h-[44px] items-center justify-center rounded-[4px] border px-1.5 text-center text-[11px] font-bold leading-tight transition-colors ${
                memberId === 'all'
                  ? 'border-[var(--accent-action)] bg-[var(--accent-action)] text-[var(--on-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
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
                  className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-[4px] border px-1.5 text-center text-[11px] font-bold leading-tight transition-colors ${
                    active
                      ? 'border-[var(--accent-action)] bg-[var(--accent-action)] text-[var(--on-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)]'
                  }`}
                >
                  <span
                    className="h-2 w-2 shrink-0 rounded-[2px]"
                    style={{ backgroundColor: flavor.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{m.nama_panggung}</span>
                </button>
              )
            })}
          </div>

          <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="Filter waktu">
            {PERIOD_OPTIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setPeriod(item.id)}
                className={`flex min-h-[44px] items-center justify-center rounded-[4px] border px-1 text-center text-[11px] font-bold leading-tight transition-colors ${
                  period === item.id
                    ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Filter tipe cheki">
            {CHEKI_TYPE_OPTIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setChekiType(item.id)}
                className={`flex min-h-[44px] items-center justify-center rounded-[4px] border px-1.5 text-center text-[11px] font-bold leading-tight transition-colors ${
                  chekiType === item.id
                    ? 'border-[var(--accent-action)] bg-[var(--accent-action)] text-[var(--on-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6">
          {loading ? (
            <div className="space-y-4" aria-busy="true" aria-label="Loading leaderboard">
              <div className="space-y-3">
                {[1, 2, 3].map((rank) => (
                  <div
                    key={`mob-podium-skel-${rank}`}
                    className="rounded-[6px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-4"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="h-12 w-12 shrink-0 rounded-full bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                      <div className="space-y-2">
                        <div className="h-4 w-16 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                        <div className="h-5 w-28 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                      </div>
                    </div>
                    <div className="mt-3.5 h-[56px] w-full rounded-[4px] bg-[var(--bg-canvas)] motion-safe:animate-pulse" />
                  </div>
                ))}
              </div>

              <div className="overflow-hidden rounded-[6px] border border-[var(--border-card)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)]">
                {[4, 5, 6, 7, 8, 9, 10].map((rank) => (
                  <div
                    key={`mob-rank-skel-${rank}`}
                    className="flex items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-7 shrink-0 font-mono text-xs font-bold tabular-nums text-[var(--text-muted)]">
                        #{rank}
                      </span>
                      <div className="h-3.5 w-28 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                    </div>
                    <div className="h-3.5 w-14 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-3">
                {podiumSlots.map(({ rank, entry }) => {
                  const theme = getRankTheme(rank)

                  if (!entry) {
                    return (
                      <div
                        key={`mob-podium-${rank}-empty`}
                        className="rounded-[6px] border border-dashed border-[var(--border-card)] bg-[var(--bg-surface)] p-4 opacity-80"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-dashed border-[var(--border-card)] bg-[var(--bg-canvas)] font-display text-base font-extrabold text-[var(--text-muted)]">
                            &ndash;
                          </div>
                          <div className="min-w-0">
                            <span
                              className="inline-flex items-center rounded-[4px] border px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em]"
                              style={{
                                borderColor: theme.border,
                                backgroundColor: theme.bg,
                                color: theme.sub,
                              }}
                            >
                              Top #{rank}
                            </span>
                            <h3 className="mt-1 text-base font-bold text-[var(--text-secondary)]">
                              Open Spot
                            </h3>
                            <p className="text-[11px] text-[var(--text-muted)]">No cheki recorded yet</p>
                          </div>
                        </div>

                        <PodiumStatsBox empty className="mt-3.5" />
                      </div>
                    )
                  }

                  const oshiLabel = entry.memberName || entry.oshiName || ''
                  return (
                    <div
                      key={`mob-podium-${rank}-${entry.name}`}
                      className="rounded-[6px] border p-4"
                      style={{
                        backgroundColor: theme.bg,
                        borderColor: theme.border,
                      }}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--bg-contrast-band)] font-display text-base font-extrabold text-[var(--text-on-dark)]">
                          {entry.avatarUrl ? (
                            <img src={entry.avatarUrl} alt={entry.name} className="h-full w-full object-cover" />
                          ) : (
                            getInitials(entry.name)
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <span
                            className="inline-flex items-center rounded-[4px] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em]"
                            style={{
                              backgroundColor: theme.badgeBg,
                              color: theme.badgeFg,
                            }}
                          >
                            Top #{rank}
                          </span>
                          <h3 className="mt-1 truncate font-display text-xl font-extrabold uppercase leading-tight text-[var(--text-primary)]">
                            {entry.name}
                          </h3>
                          {oshiLabel ? (
                            <p className="mt-0.5 text-xs font-semibold" style={{ color: theme.sub }}>
                              Oshi: {oshiLabel}
                            </p>
                          ) : null}
                        </div>
                      </div>

                      <PodiumStatsBox
                        chekiCount={entry.chekiCount}
                        points={entry.points}
                        className="mt-3.5"
                      />
                    </div>
                  )
                })}
              </div>

              <div className="overflow-hidden rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)]">
                {rankFourToTen.map(({ rank, entry }) => {
                  if (!entry) {
                    return (
                      <div
                        key={`mob-rank-${rank}`}
                        className="flex items-center justify-between gap-3 px-4 py-2.5 text-[var(--text-muted)]"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="w-7 shrink-0 font-mono text-xs font-bold tabular-nums">
                            #{rank}
                          </span>
                          <span className="truncate text-xs">Open spot</span>
                        </div>
                        <span className="shrink-0 font-mono text-xs">&ndash;</span>
                      </div>
                    )
                  }

                  const oshiLabel = entry.memberName || entry.oshiName || ''
                  return (
                    <div
                      key={`mob-rank-${rank}`}
                      className="flex items-center justify-between gap-3 px-4 py-3"
                    >
                      <div className="flex min-w-0 items-baseline gap-2.5">
                        <span className="w-7 shrink-0 font-mono text-xs font-bold tabular-nums text-[var(--accent-text)]">
                          #{rank}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[var(--text-primary)]">{entry.name}</p>
                          {oshiLabel ? (
                            <p className="truncate text-[11px] text-[var(--text-secondary)]">Oshi: {oshiLabel}</p>
                          ) : null}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-baseline gap-1.5 whitespace-nowrap font-mono text-[11px] tabular-nums">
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
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default KSLeaderboardMobile
