import React, { useEffect, useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { FaSpinner, FaCheckCircle, FaExclamationCircle, FaArrowRight, FaSignInAlt } from 'react-icons/fa'
import CoffeePatternBg from '../../components/ui/CoffeePatternBg'
import { useFanAuth } from '../../context/FanAuthContext'
import { kohiToast } from '../../components/ui/KohiToast'
import api from '../../lib/api'

const KSMagicLoginPage = () => {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const navigate = useNavigate()
  const { setSession } = useFanAuth()

  const [status, setStatus] = useState('verifying')
  const [errorMessage, setErrorMessage] = useState('')
  const [userName, setUserName] = useState('')

  useEffect(() => {
    let isMounted = true

    const verifyToken = async () => {
      if (!token) {
        if (isMounted) {
          setStatus('error')
          setErrorMessage('Link login tidak lengkap. Pastikan Anda mengklik link lengkap dari email Anda.')
        }
        return
      }

      try {
        const res = await api.post('/auth/magic-login', { token })
        if (!isMounted) return

        if (res.data?.success && res.data?.token && res.data?.user) {
          const user = res.data.user
          const authToken = res.data.token

          localStorage.setItem('ks_fan_token', authToken)
          localStorage.setItem('ks_fan_user', JSON.stringify(user))
          setSession(authToken, user)

          setUserName(user.nama || 'Fan')
          setStatus('success')
          kohiToast.success(`Selamat datang, ${user.nama || 'Fan'}! Anda berhasil masuk.`)

          setTimeout(() => {
            if (isMounted) {
              window.location.href = '/profile'
            }
          }, 300)
        } else {
          throw new Error(res.data?.error || 'Gagal memproses sesi login.')
        }
      } catch (err) {
        if (!isMounted) return
        console.error('[Magic Login Error]:', err)
        setStatus('error')
        const serverError = err.response?.data?.error || err.message || 'Link login tidak valid atau sudah kadaluarsa.'
        setErrorMessage(serverError)
      }
    }

    verifyToken()

    return () => {
      isMounted = false
    }
  }, [token, setSession, navigate])

  return (
    <div className="ks-zine min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-x-clip">
      <CoffeePatternBg variant="roast-grid" />

      <div className="relative z-10 max-w-md w-full bg-[var(--bg-surface)] border border-[var(--border-card)] rounded-[4px] overflow-hidden">
        <div className="bg-[var(--bg-surface-alt)] border-b border-[var(--border-subtle)] p-6 sm:p-7">
          <span className="ks-mono-label text-[var(--accent-text)] block mb-1.5">
            KOHI SEKAI / MAGIC LOGIN
          </span>
          <h1 className="ks-zine-display text-3xl sm:text-4xl text-[var(--text-primary)]">
            AKTIVASI FAN ID
          </h1>
        </div>

        <div className="p-6 sm:p-8">
          {status === 'verifying' && (
            <div className="py-4 space-y-4">
              <div className="w-12 h-12 rounded-[4px] bg-[var(--bg-canvas)] border border-[var(--border-card)] flex items-center justify-center text-[var(--accent-text)]">
                <FaSpinner className="text-xl animate-spin" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[var(--text-primary)]">
                  Menghubungkan akun kamu...
                </h2>
                <p className="text-sm text-[var(--text-secondary)] mt-1 leading-relaxed">
                  Tunggu sebentar, sistem sedang memverifikasi link login 1-klik dari email kamu.
                </p>
              </div>
            </div>
          )}

          {status === 'success' && (
            <div className="py-2 space-y-5">
              <div className="w-12 h-12 rounded-[4px] bg-[var(--bg-canvas)] border border-[var(--success)] flex items-center justify-center text-[var(--success)]">
                <FaCheckCircle className="text-xl" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[var(--text-primary)]">
                  Berhasil Login
                </h2>
                <p className="text-sm text-[var(--text-secondary)] mt-1 leading-relaxed">
                  Halo <strong className="text-[var(--text-primary)]">{userName}</strong>, kamu berhasil masuk. Mengalihkan ke halaman profil...
                </p>
              </div>
              <button
                type="button"
                onClick={() => { window.location.href = '/profile' }}
                className="w-full h-12 px-5 rounded-[4px] bg-[var(--accent-action)] hover:bg-[var(--accent-primary-hover)] text-[var(--on-primary)] font-mono text-xs font-semibold uppercase tracking-[0.14em] transition-colors inline-flex items-center justify-center gap-2"
              >
                <span>BUKA PROFIL</span>
                <FaArrowRight size={12} />
              </button>
            </div>
          )}

          {status === 'error' && (
            <div className="py-2 space-y-5">
              <div className="w-12 h-12 rounded-[4px] bg-[var(--bg-canvas)] border border-[var(--danger)] flex items-center justify-center text-[var(--danger)]">
                <FaExclamationCircle className="text-xl" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[var(--text-primary)]">
                  Link Tidak Dapat Digunakan
                </h2>
                <p className="text-sm text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                  {errorMessage}
                </p>
              </div>
              <div className="space-y-3 pt-1">
                <Link
                  to="/login"
                  className="w-full h-12 px-5 rounded-[4px] bg-[var(--accent-action)] hover:bg-[var(--accent-primary-hover)] text-[var(--on-primary)] font-mono text-xs font-semibold uppercase tracking-[0.14em] transition-colors inline-flex items-center justify-center gap-2"
                >
                  <FaSignInAlt size={13} />
                  <span>LOGIN MANUAL</span>
                </Link>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  Kamu juga bisa masuk memakai email dan password yang tertera di email sambutan.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default KSMagicLoginPage
