import { useEffect } from 'react'
import Lenis from 'lenis'

/**
 * Enables Lenis smooth scrolling on public pages only.
 * Admin routes and reduced-motion users keep native scroll.
 */
export function useLenis(enabled = true) {
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return undefined

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    if (reduceMotion) return undefined

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.4,
      anchors: true,
    })
    window.__lenis = lenis

    let frame
    const raf = (time) => {
      lenis.raf(time)
      frame = requestAnimationFrame(raf)
    }
    frame = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(frame)
      if (window.__lenis === lenis) delete window.__lenis
      lenis.destroy()
    }
  }, [enabled])
}

export default useLenis
