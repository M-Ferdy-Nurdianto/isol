export default function HomeSkeleton() {
  return (
    <div className="min-h-[100svh] bg-[var(--bg-contrast-band)]" role="status" aria-live="polite">
      <div className="ks-shell flex min-h-[100svh] flex-col justify-end pb-24">
        <div className="w-full max-w-3xl animate-pulse">
          <div className="h-4 w-40 rounded-full bg-[var(--text-on-dark)]/15" />
          <div className="mt-6 h-[18vw] min-h-[90px] w-full rounded-[18px] bg-[var(--text-on-dark)]/10" />
          <div className="mt-4 h-[18vw] min-h-[90px] w-4/5 rounded-[18px] bg-[var(--text-on-dark)]/10" />
          <div className="mt-8 h-5 w-full max-w-md rounded-full bg-[var(--text-on-dark)]/10" />
        </div>
        <p className="mt-8 text-sm font-bold uppercase tracking-[0.14em] text-[var(--text-on-dark)]/60">
          Memuat panggung
        </p>
      </div>
    </div>
  )
}
