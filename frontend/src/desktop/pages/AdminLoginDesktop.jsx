import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { kohiToast } from '../../components/ui/KohiToast'
import TurnstileWidget from '../../components/ui/TurnstileWidget'
import CoffeePatternBg from '../../components/ui/CoffeePatternBg'
import api from '../../lib/api'
import { getAssetPath } from '../../lib/pathUtils'
import { FaSpinner, FaEye, FaEyeSlash, FaArrowLeft, FaUser, FaLock } from 'react-icons/fa'
import { touchAdminSession } from '../../lib/authSession'

const AdminLogin = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  })
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [logoClickCount, setLogoClickCount] = useState(0)
  const [turnstileToken, setTurnstileToken] = useState(null)
  const [turnstileResetKey, setTurnstileResetKey] = useState(0)
  const [isTransitioning, setIsTransitioning] = useState(false)

  useEffect(() => {
    const root = document.documentElement
    root.classList.remove('light')
    root.classList.add('dark')
    root.setAttribute('data-theme', 'dark')
    document.body.classList.remove('light-theme')
    document.body.classList.add('dark-theme')

    return () => {
      const savedTheme = localStorage.getItem('ks-theme')
      if (savedTheme === 'light') {
        root.classList.remove('dark')
        root.classList.add('light')
        root.setAttribute('data-theme', 'light')
        document.body.classList.remove('dark-theme')
        document.body.classList.add('light-theme')
      }
    }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (formData.username?.trim() === 'GS123' && formData.password === 'GS321') {
      try {
        setLoading(true)
        localStorage.setItem('is_guest_mode', 'true')
        localStorage.setItem('admin_token', 'demo_guest_token_rb_2026')
        localStorage.setItem('admin_user', JSON.stringify({
          id: 'guest-demo-user',
          username: 'GS123',
          full_name: 'Guest Tester (Demo)',
          role: 'guest'
        }))
        touchAdminSession()

        kohiToast.success('Login guest berhasil! Semua fitur bisa dicoba aman tanpa ubah database.')
        setIsTransitioning(true)
        setTimeout(() => navigate('/admin'), 450)
        return
      } finally {
        setLoading(false)
      }
    }

    if (!turnstileToken) {
      kohiToast.error('Selesaikan verifikasi Cloudflare Turnstile dulu ya.')
      return
    }

    setLoading(true)

    try {
      const response = await api.post('/auth/login', {
        ...formData,
        turnstileToken
      })
      
      if (response.data.success) {
        localStorage.removeItem('is_guest_mode')
        localStorage.setItem('admin_token', response.data.token)
        localStorage.setItem('admin_user', JSON.stringify(response.data.user))
        touchAdminSession()
        
        kohiToast.success(`Login berhasil! Halo, ${response.data.user.full_name || response.data.user.username}`)
        setIsTransitioning(true)
        setTimeout(() => navigate('/admin'), 450)
      }
    } catch (error) {
      console.error('Login error:', error)
      kohiToast.error(error.response?.data?.error || error.message || 'Username atau password salah')
      setTurnstileResetKey(prev => prev + 1)
      setTurnstileToken(null)
    } finally {
      setLoading(false)
    }
  }

  const handleQuickGuestLogin = () => {
    setFormData({ username: 'GS123', password: 'GS321' })
    localStorage.setItem('is_guest_mode', 'true')
    localStorage.setItem('admin_token', 'demo_guest_token_rb_2026')
    localStorage.setItem('admin_user', JSON.stringify({
      id: 'guest-demo-user',
      username: 'GS123',
      full_name: 'Guest Tester (Demo)',
      role: 'guest'
    }))
    touchAdminSession()

    kohiToast.success('Masuk sebagai Guest (GS123). Mode simulasi aktif, database aman.')
    setIsTransitioning(true)
    setTimeout(() => navigate('/admin'), 450)
  }

  const handleLogoClick = () => {
    const nextCount = logoClickCount + 1
    if (nextCount >= 3) {
      setLogoClickCount(0)
      handleQuickGuestLogin()
    } else {
      setLogoClickCount(nextCount)
      setTimeout(() => {
        setLogoClickCount(0)
      }, 1500)
    }
  }

  return (
    <div className="ks-zine admin-layout min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col lg:flex-row overflow-x-clip">
      <header className="lg:hidden bg-[var(--bg-contrast-band)] border-b border-[var(--border-card)] px-5 py-4 flex items-center justify-between">
        <button
          type="button"
          onClick={handleLogoClick}
          className="flex items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-[var(--accent-action)]"
          title="Kohi Sekai"
        >
          <img
            src={getAssetPath('/images/logos/logo.png')}
            alt="Kohi Sekai Logo"
            className="h-9 w-auto object-contain"
          />
        </button>
        <span className="ks-mono-label text-[var(--accent-text)]">
          ADMIN PORTAL
        </span>
      </header>

      <motion.aside
        animate={{ width: isTransitioning ? '256px' : '46%' }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="hidden lg:flex relative shrink-0 bg-[var(--bg-contrast-band)] border-r border-[var(--border-card)] flex-col items-center justify-center p-12 overflow-hidden select-none"
      >
        <CoffeePatternBg variant="roast-grid" />

        <motion.div
          animate={{ opacity: isTransitioning ? 0 : 1, scale: isTransitioning ? 0.94 : 1 }}
          transition={{ duration: 0.25 }}
          className="relative z-10 flex flex-col items-center text-center max-w-sm"
        >
          <div
            onClick={handleLogoClick}
            className="w-80 h-32 mb-6 flex items-center justify-center cursor-pointer transition-transform active:scale-95"
            title="Kohi Sekai"
          >
            <img
              src={getAssetPath('/images/logos/logo.png')}
              alt="Kohi Sekai Logo"
              className="w-full h-full object-contain"
            />
          </div>

          <span className="ks-mono-label text-[var(--accent-text)] mb-2">
            MANAGEMENT SYSTEM
          </span>

          <h2 className="ks-zine-display text-4xl text-[var(--text-on-dark)]">
            KOHI SEKAI ADMIN
          </h2>

          <p className="text-sm text-[var(--text-on-dark-muted)] mt-3 leading-relaxed">
            Kelola jadwal panggung, 2-Shot Cheki, katalog merch, FAQ, dan leaderboard fans dari satu panel.
          </p>
        </motion.div>

        <motion.div
          animate={{ opacity: isTransitioning ? 0 : 1 }}
          transition={{ duration: 0.2 }}
          className="absolute bottom-8 left-10 right-10 z-10 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between ks-mono-label text-[var(--text-on-dark-muted)]"
        >
          <span>KOHI SEKAI</span>
          <span>YOGYAKARTA</span>
        </motion.div>
      </motion.aside>

      <motion.main
        animate={{ opacity: isTransitioning ? 0 : 1 }}
        transition={{ duration: 0.25 }}
        className="relative flex-1 bg-[var(--bg-canvas)] flex items-center justify-center p-5 sm:p-10"
      >
        <CoffeePatternBg variant="linen-drift" />

        <div className="relative z-10 w-full max-w-[440px] bg-[var(--bg-surface)] border border-[var(--border-card)] rounded-[4px] p-6 sm:p-8">
          <div className="mb-6 pb-5 border-b border-[var(--border-subtle)]">
            <span className="ks-mono-label text-[var(--accent-text)] block mb-1.5">
              RESTRICTED ACCESS
            </span>
            <h1 className="ks-zine-display text-4xl text-[var(--text-primary)]">
              ADMIN LOGIN
            </h1>
            <p className="text-xs text-[var(--text-secondary)] mt-1.5">
              Masuk dengan akun admin Kohi Sekai yang aktif.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-username" className="ks-mono-label block text-[var(--text-secondary)] mb-2">
                USERNAME
              </label>
              <div className="relative">
                <FaUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] text-xs pointer-events-none" />
                <input
                  id="admin-username"
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className="w-full h-11 pl-10 pr-4 bg-[var(--bg-canvas)] border border-[var(--border-card)] text-[var(--text-primary)] rounded-[4px] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-action)] transition-colors text-base sm:text-sm"
                  placeholder="Masukkan username"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className="ks-mono-label block text-[var(--text-secondary)] mb-2">
                PASSWORD
              </label>
              <div className="relative">
                <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] text-xs pointer-events-none" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full h-11 pl-10 pr-12 bg-[var(--bg-canvas)] border border-[var(--border-card)] text-[var(--text-primary)] rounded-[4px] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-action)] transition-colors text-base sm:text-sm"
                  placeholder="Masukkan password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  className="absolute right-0 top-0 h-11 w-11 flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                >
                  {showPassword ? <FaEyeSlash className="text-sm" /> : <FaEye className="text-sm" />}
                </button>
              </div>
            </div>

            <div className="pt-1">
              <span className="ks-mono-label block text-[var(--text-secondary)] mb-2">
                VERIFIKASI KEAMANAN
              </span>
              <TurnstileWidget
                onVerify={(token) => setTurnstileToken(token)}
                resetKey={turnstileResetKey}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-[var(--accent-action)] hover:bg-[var(--accent-primary-hover)] text-[var(--on-primary)] font-mono text-xs font-semibold uppercase tracking-[0.14em] rounded-[4px] transition-colors flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
            >
              {loading ? (
                <>
                  <FaSpinner className="animate-spin text-sm" />
                  <span>MEMERIKSA...</span>
                </>
              ) : (
                <span>MASUK PANEL</span>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="text-[var(--text-secondary)] hover:text-[var(--accent-text)] font-mono text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors inline-flex items-center gap-2 min-h-[44px]"
            >
              <FaArrowLeft className="text-[11px]" />
              <span>KEMBALI KE WEBSITE</span>
            </button>
          </div>
        </div>
      </motion.main>
    </div>
  )
}

export default AdminLogin

