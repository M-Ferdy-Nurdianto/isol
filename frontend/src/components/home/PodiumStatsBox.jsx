const PodiumStatsBox = ({ chekiCount, points, empty = false, className = '' }) => {
  const valueClass = empty
    ? 'text-[var(--text-muted)]'
    : 'text-[var(--text-primary)]'
  const labelClass = empty
    ? 'text-[var(--text-muted)]'
    : 'text-[var(--text-secondary)]'

  const chekiDisplay = empty ? '—' : chekiCount
  const poinDisplay = empty || points === undefined || points === null ? '—' : points

  return (
    <div
      className={`grid w-full grid-cols-2 divide-x divide-[var(--border-subtle)] rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] tabular-nums ${className}`}
    >
      <div className="flex flex-col items-center justify-center px-2 py-2.5 text-center">
        <span
          className={`whitespace-nowrap font-display text-2xl font-bold leading-none ${valueClass}`}
        >
          {chekiDisplay}
        </span>
        <span
          className={`mt-1 font-mono text-[10px] font-semibold uppercase tracking-widest ${labelClass}`}
        >
          Cheki
        </span>
      </div>

      <div className="flex flex-col items-center justify-center px-2 py-2.5 text-center">
        <span
          className={`whitespace-nowrap font-display text-2xl font-bold leading-none ${valueClass}`}
        >
          {poinDisplay}
        </span>
        <span
          className={`mt-1 font-mono text-[10px] font-semibold uppercase tracking-widest ${labelClass}`}
        >
          Poin
        </span>
      </div>
    </div>
  )
}

export default PodiumStatsBox
