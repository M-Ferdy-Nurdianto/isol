import CoffeePatternBg from '../ui/CoffeePatternBg'

export function HeroBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="ks-bg-paper-grain" />
      <svg
        viewBox="0 0 600 600"
        fill="none"
        className="ks-aroma-arcs absolute -right-24 -top-24 h-[480px] w-[480px] opacity-[0.18] dark:opacity-[0.20]"
      >
        <path
          d="M520 80 C 380 120, 320 260, 180 310 C 80 345, 40 460, 20 560"
          stroke="var(--accent-primary)"
          strokeWidth="1.5"
        />
        <path
          d="M560 150 C 420 190, 360 320, 220 370 C 120 405, 80 500, 60 590"
          stroke="var(--text-secondary)"
          strokeWidth="1"
        />
        <path
          d="M590 230 C 460 270, 410 380, 280 430"
          stroke="var(--accent-primary)"
          strokeWidth="1"
          strokeDasharray="6 8"
        />
      </svg>
    </div>
  )
}

export function ScheduleBackdrop() {
  return <CoffeePatternBg variant="kinetic-band" />
}

export function MembersRibbonBackdrop() {
  return <CoffeePatternBg variant="ribbon-flow" />
}

export function MusicVinylBackdrop({ coverUrl = null }) {
  return <CoffeePatternBg variant="vinyl-ripples" coverUrl={coverUrl} />
}

export function LinenArchBackdrop() {
  return <CoffeePatternBg variant="linen-drift" />
}

export function LeaderboardBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="ks-bg-podium-dots" />
      <svg
        viewBox="0 0 800 500"
        fill="none"
        className="ks-vinyl-ripple absolute left-1/2 top-1/2 h-[540px] w-[840px] -translate-x-1/2 -translate-y-1/2 opacity-[0.13] dark:opacity-[0.11]"
      >
        <circle cx="400" cy="250" r="130" stroke="var(--accent-primary)" strokeWidth="1.2" />
        <circle cx="400" cy="250" r="210" stroke="var(--text-secondary)" strokeWidth="1" strokeDasharray="6 8" />
        <circle cx="400" cy="250" r="290" stroke="var(--accent-primary)" strokeWidth="1" />
      </svg>
    </div>
  )
}

export function FaqLedgerBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="ks-bg-faq-ledger" />
    </div>
  )
}

export function AboutHeroBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="ks-bg-paper-grain" />
      <svg
        viewBox="0 0 560 560"
        fill="none"
        className="ks-aroma-arcs absolute -left-28 top-12 h-[440px] w-[440px] opacity-[0.13] dark:opacity-[0.11]"
      >
        <circle cx="280" cy="280" r="220" stroke="var(--accent-primary)" strokeWidth="1.2" strokeDasharray="10 8" />
        <circle cx="280" cy="280" r="155" stroke="var(--text-secondary)" strokeWidth="1" />
      </svg>
    </div>
  )
}
