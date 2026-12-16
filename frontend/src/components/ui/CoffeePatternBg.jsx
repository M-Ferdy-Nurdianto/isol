import { useEffect, useState } from 'react'

const EQ_BARS = [0.45, 0.85, 0.6, 1.0, 0.5, 0.9, 0.4, 0.78, 0.95, 0.55, 0.82, 0.65]

function VinylDiscBackdrop({ coverUrl }) {
  const [imgError, setImgError] = useState(false)

  useEffect(() => {
    setImgError(false)
  }, [coverUrl])

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="ks-vinyl-ripple absolute -right-24 -top-12 h-[340px] w-[340px] opacity-[0.42] dark:opacity-[0.44] sm:-right-24 sm:-top-14 sm:h-[480px] sm:w-[480px]">
        <div className="ks-vinyl-spin relative h-full w-full">
          <svg viewBox="0 0 480 480" fill="none" className="h-full w-full">
            <circle
              cx="240"
              cy="240"
              r="234"
              fill="var(--bg-contrast-band)"
              fillOpacity="0.62"
              stroke="var(--accent-primary)"
              strokeWidth="1.8"
              strokeOpacity="0.7"
            />
            <circle cx="240" cy="240" r="222" stroke="var(--text-on-dark)" strokeWidth="0.9" strokeOpacity="0.18" />
            <circle cx="240" cy="240" r="208" stroke="var(--accent-primary)" strokeWidth="1.2" strokeOpacity="0.28" strokeDasharray="44 18 14 24" />
            <circle cx="240" cy="240" r="194" stroke="var(--text-on-dark)" strokeWidth="0.9" strokeOpacity="0.18" />
            <circle cx="240" cy="240" r="180" stroke="var(--text-on-dark)" strokeWidth="0.9" strokeOpacity="0.14" strokeDasharray="60 32" />
            <circle cx="240" cy="240" r="166" stroke="var(--accent-primary)" strokeWidth="1.1" strokeOpacity="0.24" />
            <circle cx="240" cy="240" r="152" stroke="var(--text-on-dark)" strokeWidth="0.9" strokeOpacity="0.16" />
            <circle cx="240" cy="240" r="138" stroke="var(--text-on-dark)" strokeWidth="0.9" strokeOpacity="0.2" strokeDasharray="28 20" />
            <circle cx="240" cy="240" r="124" stroke="var(--accent-primary)" strokeWidth="1.4" strokeOpacity="0.45" />
            <circle cx="240" cy="240" r="112" fill="var(--bg-surface)" stroke="var(--accent-primary)" strokeWidth="2.2" strokeOpacity="0.85" />
          </svg>

          <div className="absolute left-1/2 top-1/2 h-[43%] w-[43%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full border-2 border-[var(--accent-primary)]/85 bg-[var(--bg-surface-alt)]">
            {coverUrl && !imgError ? (
              <img
                src={coverUrl}
                alt=""
                onError={() => setImgError(true)}
                className="h-full w-full rounded-full object-cover object-center"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-full bg-[var(--bg-surface-alt)]">
                <span className="ks-zine-display text-xl tracking-[0.08em] text-[var(--accent-text)]">
                  KOHI
                </span>
              </div>
            )}

            <div className="absolute left-1/2 top-1/2 h-[15%] w-[15%] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--accent-primary)] bg-[var(--bg-surface)]" />
          </div>
        </div>
      </div>

      <svg
        viewBox="0 0 420 420"
        fill="none"
        className="absolute -bottom-28 -left-24 h-[340px] w-[340px] opacity-[0.14] dark:opacity-[0.16]"
      >
        <g className="ks-vinyl-spin-reverse">
          <circle cx="210" cy="210" r="190" stroke="var(--text-secondary)" strokeWidth="1.2" strokeDasharray="14 14" />
          <circle cx="210" cy="210" r="148" stroke="var(--accent-primary)" strokeWidth="1.3" />
          <circle cx="210" cy="210" r="106" stroke="var(--text-secondary)" strokeWidth="1" strokeDasharray="6 10" />
        </g>
      </svg>
    </div>
  )
}

export default function CoffeePatternBg({ variant = 'roast-grid', watermarkText = 'KOHI SEKAI', coverUrl = null }) {
  if (variant === 'roast-grid') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="ks-bg-roast-grid" />
        <div className="ks-bg-paper-grain" />

        <svg
          viewBox="0 0 1200 680"
          fill="none"
          preserveAspectRatio="none"
          className="ks-aroma-arcs absolute inset-0 h-full w-full opacity-[0.16] dark:opacity-[0.20]"
        >
          <path
            d="M-80 560 C 240 420, 480 260, 820 140 C 980 85, 1120 40, 1280 20"
            stroke="var(--accent-primary)"
            strokeWidth="1.6"
          />
          <path
            d="M-40 640 C 280 500, 540 340, 880 220 C 1030 165, 1150 130, 1280 110"
            stroke="var(--text-secondary)"
            strokeWidth="1.2"
            strokeDasharray="8 10"
          />
          <path
            d="M120 680 C 420 560, 680 420, 1020 300 C 1130 260, 1210 240, 1290 225"
            stroke="var(--accent-primary)"
            strokeWidth="1"
          />
        </svg>

        <div className="ks-watermark-drift absolute inset-x-0 bottom-[-0.12em] select-none overflow-hidden whitespace-nowrap text-center font-display font-extrabold uppercase tracking-[-0.03em] leading-[0.82] text-[var(--accent-primary)] opacity-[0.09] dark:opacity-[0.11]"
          style={{ fontSize: 'clamp(6.2rem, 17vw, 15.5rem)' }}
        >
          {watermarkText}
        </div>
      </div>
    )
  }

  if (variant === 'kinetic-band') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="ks-bg-kinetic-band" />
      </div>
    )
  }

  if (variant === 'ribbon-flow') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <svg
          viewBox="0 0 1440 720"
          preserveAspectRatio="none"
          fill="none"
          className="ks-ribbon-sweep absolute inset-x-[-6%] top-[8%] h-[82%] w-[112%] opacity-[0.68] dark:opacity-[0.42]"
        >
          <path
            d="M-80 250 C 260 55, 560 440, 960 205 C 1200 65, 1380 175, 1540 115"
            stroke="var(--member-latte)"
            strokeWidth="88"
            strokeLinecap="round"
          />
          <path
            d="M-80 430 C 280 240, 620 580, 1020 350 C 1240 220, 1400 320, 1540 270"
            stroke="var(--member-macchiato)"
            strokeWidth="64"
            strokeLinecap="round"
            strokeOpacity="0.78"
          />
        </svg>

        <svg
          viewBox="0 0 1440 720"
          preserveAspectRatio="none"
          fill="none"
          className="ks-ribbon-sweep-reverse absolute inset-x-[-6%] top-[22%] h-[72%] w-[112%] opacity-[0.55] dark:opacity-[0.34]"
        >
          <path
            d="M-80 540 C 320 400, 680 650, 1060 460 C 1270 355, 1410 420, 1540 390"
            stroke="var(--member-affogato)"
            strokeWidth="50"
            strokeLinecap="round"
            strokeOpacity="0.75"
          />
        </svg>
      </div>
    )
  }

  if (variant === 'vinyl-ripples') {
    return <VinylDiscBackdrop coverUrl={coverUrl} />
  }

  if (variant === 'waveform-lines') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <svg
          viewBox="0 0 1440 420"
          fill="none"
          preserveAspectRatio="none"
          className="ks-wave-flow absolute inset-x-0 top-1/2 h-[320px] w-full -translate-y-1/2 opacity-[0.16] dark:opacity-[0.20]"
        >
          <path
            d="M-60 210 Q 120 120 300 210 T 660 210 T 1020 210 T 1380 210 T 1560 210"
            stroke="var(--accent-primary)"
            strokeWidth="1.6"
          />
          <path
            d="M-60 245 Q 150 320 360 245 T 780 245 T 1200 245 T 1560 245"
            stroke="var(--text-secondary)"
            strokeWidth="1.2"
            strokeDasharray="6 8"
          />
          <path
            d="M-60 175 Q 140 95 340 175 T 740 175 T 1140 175 T 1540 175"
            stroke="var(--accent-primary)"
            strokeWidth="1"
          />
        </svg>

        <div className="absolute bottom-0 right-6 flex h-36 items-end gap-2 opacity-[0.15] dark:opacity-[0.19] sm:right-12">
          {EQ_BARS.map((height, i) => (
            <span
              key={i}
              className="ks-eq-bar block w-1.5 rounded-t-[2px] bg-[var(--accent-primary)]"
              style={{
                height: `${Math.round(height * 100)}%`,
                animationDelay: `${i * 0.22}s`,
              }}
            />
          ))}
        </div>
      </div>
    )
  }

  if (variant === 'footer-liquid' || variant === 'footer-roast') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <svg
          viewBox="0 0 1440 240"
          fill="none"
          preserveAspectRatio="none"
          className="ks-liquid-wave-slow absolute -bottom-2 left-0 h-[180px] w-[112%] opacity-[0.45] dark:opacity-[0.55]"
        >
          <path
            d="M0 110 C 260 40, 480 165, 760 115 C 1020 70, 1240 25, 1440 85 L 1440 240 L 0 240 Z"
            fill="var(--bg-surface-alt)"
          />
          <path
            d="M0 110 C 260 40, 480 165, 760 115 C 1020 70, 1240 25, 1440 85"
            stroke="var(--accent-action)"
            strokeWidth="1.2"
            strokeOpacity="0.22"
          />
        </svg>

        <svg
          viewBox="0 0 1440 200"
          fill="none"
          preserveAspectRatio="none"
          className="ks-liquid-wave absolute -bottom-3 left-0 h-[128px] w-[112%] opacity-[0.14] dark:opacity-[0.18]"
        >
          <path
            d="M0 95 C 310 155, 580 35, 910 95 C 1150 140, 1310 70, 1440 105 L 1440 200 L 0 200 Z"
            fill="var(--accent-action)"
          />
        </svg>
      </div>
    )
  }

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="ks-bg-linen-weave" />
      <svg
        viewBox="0 0 420 420"
        fill="none"
        className="ks-aroma-arcs absolute -left-16 bottom-4 h-[340px] w-[340px] opacity-[0.16] dark:opacity-[0.20]"
      >
        <path
          d="M50 400 V 210 A 160 160 0 0 1 370 210 V 400"
          stroke="var(--accent-primary)"
          strokeWidth="1.6"
        />
        <path
          d="M105 400 V 210 A 105 105 0 0 1 315 210 V 400"
          stroke="var(--text-secondary)"
          strokeWidth="1.2"
          strokeDasharray="6 8"
        />
      </svg>
    </div>
  )
}
