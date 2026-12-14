import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'

/**
 * Subtle warm paper grain across public pages (opacity ~4.5%, pointer-events-none).
 */
export function PaperGrainOverlay() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] opacity-[0.045] mix-blend-multiply dark:opacity-[0.03] dark:mix-blend-soft-light"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
      }}
    />
  )
}

/**
 * Organic latte-pour wave divider between full-width sections.
 */
export function LatteWaveDivider({
  fillClass = 'fill-[var(--bg-surface-alt)]',
  bgClass = 'bg-[var(--bg-canvas)]',
  flip = false,
  variant = 'a',
}) {
  const pathA =
    'M0,48 C220,104 440,-8 720,44 C980,94 1220,14 1440,52 L1440,120 L0,120 Z'
  const pathB =
    'M0,62 C260,12 520,102 820,42 C1080,-6 1280,82 1440,36 L1440,120 L0,120 Z'

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative w-full overflow-hidden leading-none select-none ${bgClass}`}
    >
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className={`block h-10 w-full sm:h-16 lg:h-20 ${fillClass} ${flip ? 'rotate-180' : ''}`}
      >
        <path d={variant === 'b' ? pathB : pathA} />
      </svg>
    </div>
  )
}

/**
 * Coffee cup ring stain that draws itself upon entering the viewport (pathLength).
 */
export function CoffeeCupRing({ className = '' }) {
  const reduceMotion = useReducedMotion()

  return (
    <svg
      viewBox="0 0 180 180"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <motion.circle
        cx="90"
        cy="90"
        r="68"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        initial={reduceMotion ? false : { pathLength: 0, opacity: 0 }}
        whileInView={reduceMotion ? undefined : { pathLength: 1, opacity: 0.12 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.path
        d="M 44 46 C 72 22, 126 26, 148 64 C 164 92, 148 136, 114 152"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        initial={reduceMotion ? false : { pathLength: 0, opacity: 0 }}
        whileInView={reduceMotion ? undefined : { pathLength: 1, opacity: 0.08 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 1.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  )
}

/**
 * Gently flowing latte art line pattern.
 */
export function LatteArtSwirl({ className = '' }) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.svg
      viewBox="0 0 360 180"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      animate={reduceMotion ? undefined : { y: [0, -6, 0] }}
      transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
    >
      <path
        d="M12 96 C 68 24, 134 156, 198 78 C 246 20, 304 128, 348 56"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.1"
      />
      <path
        d="M28 124 C 90 54, 152 164, 214 96 C 262 44, 310 132, 348 84"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.07"
      />
    </motion.svg>
  )
}

/**
 * Single coffee bean SVG glyph.
 */
function BeanGlyph({ className = '' }) {
  return (
    <svg viewBox="0 0 40 52" fill="none" className={className} aria-hidden="true">
      <ellipse cx="20" cy="26" rx="15" ry="22" fill="currentColor" opacity="0.1" />
      <path
        d="M20 6 C14 18, 26 34, 20 46"
        stroke="var(--bg-canvas)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

/**
 * Parallax coffee beans driven by Lenis scroll progress.
 * Fewer elements on mobile (<md), stopped on prefers-reduced-motion.
 */
export function ParallaxCoffeeBeans() {
  const containerRef = useRef(null)
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll()

  const ySlow = useTransform(scrollYProgress, [0, 1], reduceMotion ? [0, 0] : [0, -90])
  const yMedium = useTransform(scrollYProgress, [0, 1], reduceMotion ? [0, 0] : [0, -170])
  const yFast = useTransform(scrollYProgress, [0, 1], reduceMotion ? [0, 0] : [0, -240])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden text-[var(--text-primary)]"
    >
      <motion.div style={{ y: ySlow }} className="absolute left-[4%] top-[24%] w-9 rotate-[-18deg]">
        <BeanGlyph />
      </motion.div>
      <motion.div style={{ y: yMedium }} className="hidden md:block absolute right-[6%] top-[38%] w-11 rotate-[24deg]">
        <BeanGlyph />
      </motion.div>
      <motion.div style={{ y: yFast }} className="hidden md:block absolute left-[10%] top-[68%] w-8 rotate-[32deg]">
        <BeanGlyph />
      </motion.div>
      <motion.div style={{ y: ySlow }} className="absolute right-[8%] top-[78%] w-10 rotate-[-28deg]">
        <BeanGlyph />
      </motion.div>
    </div>
  )
}

/**
 * Subtle rising steam wisps for Hero & Footer.
 */
export function RisingSteam({ className = '' }) {
  const reduceMotion = useReducedMotion()

  return (
    <div aria-hidden="true" className={`pointer-events-none select-none overflow-hidden ${className}`}>
      <motion.svg
        viewBox="0 0 120 140"
        fill="none"
        className="h-full w-full"
        animate={reduceMotion ? undefined : { y: [6, -10, 6], opacity: [0.06, 0.13, 0.06] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path
          d="M32 132 C18 98, 46 70, 30 34 C22 18, 28 8, 36 4"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M64 136 C48 100, 78 68, 62 30 C54 14, 62 6, 70 2"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M94 128 C80 96, 106 72, 92 40"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </motion.svg>
    </div>
  )
}

/**
 * Slowly drifting crema contour lines for dark espresso sections.
 */
export function CremaContourOverlay({ className = '' }) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.svg
      viewBox="0 0 1200 400"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full select-none text-[var(--accent-gold)] ${className}`}
      animate={reduceMotion ? undefined : { x: [-12, 12, -12] }}
      transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
    >
      <path
        d="M-60 90 C 220 20, 480 170, 760 80 C 980 10, 1140 130, 1280 70"
        stroke="currentColor"
        strokeWidth="1.5"
        opacity="0.11"
      />
      <path
        d="M-60 220 C 260 150, 540 310, 840 200 C 1020 135, 1160 240, 1280 190"
        stroke="currentColor"
        strokeWidth="1.2"
        opacity="0.08"
      />
      <path
        d="M-60 330 C 240 270, 560 390, 900 310 C 1080 265, 1180 340, 1280 315"
        stroke="currentColor"
        strokeWidth="1.2"
        opacity="0.07"
      />
    </motion.svg>
  )
}
