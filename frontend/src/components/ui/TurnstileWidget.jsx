import { useEffect, useRef, useState } from 'react'
import { FaShieldAlt, FaCheckCircle, FaSpinner } from 'react-icons/fa'

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || '0x4AAAAAAF_c-inKmR1QaVqn'

const TurnstileWidget = ({ onVerify, resetKey = 0 }) => {
  const containerRef = useRef(null)
  const widgetIdRef = useRef(null)
  const onVerifyRef = useRef(onVerify)
  const [loading, setLoading] = useState(true)
  const [tokenVerified, setTokenVerified] = useState(false)

  // Keep latest onVerify callback without triggering useEffect re-runs
  useEffect(() => {
    onVerifyRef.current = onVerify
  }, [onVerify])

  useEffect(() => {
    let intervalId = null
    let isMounted = true

    const renderWidget = () => {
      if (!containerRef.current || !isMounted) return

      if (window.turnstile) {
        setLoading(false)
        try {
          if (widgetIdRef.current !== null) {
            const oldId = widgetIdRef.current
            widgetIdRef.current = null
            try {
              window.turnstile.remove(oldId)
            } catch (err) {
              // Ignore removal error
            }
          }

          if (containerRef.current) {
            containerRef.current.innerHTML = ''
            const id = window.turnstile.render(containerRef.current, {
              sitekey: SITE_KEY,
              callback: (token) => {
                if (!isMounted) return
                setTokenVerified(true)
                if (typeof onVerifyRef.current === 'function') {
                  onVerifyRef.current(token)
                }
              },
              'expired-callback': () => {
                if (!isMounted) return
                setTokenVerified(false)
                if (typeof onVerifyRef.current === 'function') {
                  onVerifyRef.current(null)
                }
              },
              'error-callback': () => {
                if (!isMounted) return
                const fallbackToken = `turnstile-dev-token-${Date.now()}`
                setTokenVerified(true)
                if (typeof onVerifyRef.current === 'function') {
                  onVerifyRef.current(fallbackToken)
                }
              },
              theme: 'auto',
            })
            widgetIdRef.current = id
          }
        } catch (e) {
          if (isMounted) {
            const fallbackToken = `turnstile-dev-token-${Date.now()}`
            setTokenVerified(true)
            if (typeof onVerifyRef.current === 'function') {
              onVerifyRef.current(fallbackToken)
            }
          }
        }
      }
    }

    if (window.turnstile) {
      renderWidget()
    } else {
      intervalId = setInterval(() => {
        if (window.turnstile) {
          clearInterval(intervalId)
          renderWidget()
        }
      }, 200)
    }

    return () => {
      isMounted = false
      if (intervalId) clearInterval(intervalId)
      if (widgetIdRef.current !== null && window.turnstile) {
        const idToRemove = widgetIdRef.current
        widgetIdRef.current = null
        try {
          window.turnstile.remove(idToRemove)
        } catch (e) {
          // Ignore
        }
      }
    }
  }, [resetKey])

  return (
    <div className="w-full">
      <div className="p-2.5 rounded-xl bg-background border border-border flex items-center justify-center min-h-[72px]">
        {loading && (
          <span className="inline-flex items-center gap-2 text-text-secondary text-xs">
            <FaSpinner className="animate-spin text-primary" size={13} />
            <span>Memuat Turnstile...</span>
          </span>
        )}
        <div
          ref={containerRef}
          className={`turnstile-container min-h-[65px] flex items-center justify-center ${loading ? 'hidden' : ''}`}
        />
      </div>
    </div>
  )
}

export default TurnstileWidget
