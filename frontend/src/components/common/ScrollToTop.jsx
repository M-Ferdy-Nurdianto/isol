import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * ScrollToTop — Automatically scrolls the page to the top on every route change.
 * Place this component inside <Router> so it has access to the router context.
 */
export default function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    if (window.__lenis) {
      window.__lenis.scrollTo(0, { immediate: true })
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
  }, [pathname])

  return null
}
