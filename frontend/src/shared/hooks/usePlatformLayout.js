import { useState, useEffect } from 'react'
import { Capacitor } from '@capacitor/core'

const MOBILE_BREAKPOINT = 768

export function usePlatformLayout() {
  const checkIsMobile = () => {
    if (typeof window === 'undefined') return false
    if (Capacitor.isNativePlatform()) {
      return true
    }
    return window.innerWidth <= MOBILE_BREAKPOINT
  }

  const [isMobile, setIsMobile] = useState(checkIsMobile)

  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      setIsMobile(true)
      return
    }

    const handleResize = () => {
      const nextIsMobile = window.innerWidth <= MOBILE_BREAKPOINT
      setIsMobile(prev => (prev !== nextIsMobile ? nextIsMobile : prev))
    }

    window.addEventListener('resize', handleResize)
    handleResize()

    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  return {
    isMobile,
    isDesktop: !isMobile,
    isNative: Capacitor.isNativePlatform()
  }
}

export default usePlatformLayout
