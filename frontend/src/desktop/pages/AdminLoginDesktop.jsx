import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { kohiToast } from '../../components/ui/KohiToast'
import TurnstileWidget from '../../components/ui/TurnstileWidget'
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
    document.documentElement.classList.add('dark')
    document.body.classList.add('dark-theme')
    return () => {
      const savedTheme = localStorage.getItem('ks-theme')
      if (savedTheme === 'light') {
        document.documentElement.classList.remove('dark')
        document.documentElement.classList.add('light')
        document.body.classList.remove('dark-theme')
        document.body.classList.add('light-theme')
      }
    }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()

    // CHECK FOR GUEST PLAYGROUND CREDENTIALS (GS123 / GS321)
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
      // Submit Login Credentials with Turnstile token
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
      // Reset count after 1.5 seconds if user stops clicking
      setTimeout(() => {
        setLogoClickCount(0)
      }, 1500)
    }
  }

  return (
    <div className="admin-layout min-h-screen bg-[var(--background)] text-[var(--text-primary)] flex overflow-hidden">
      {/* Left Panel: Brand Identity -> Animates into Sidebar width on login */}
      <motion.div
        animate={{ width: isTransitioning ? '256px' : '50%' }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative shrink-0 bg-[#14100D] border-r border-[var(--border)] flex flex-col items-center justify-center p-12 overflow-hidden select-none"
      >
        {/* Diagonal Repeating Watermark */}
        <motion.div
          animate={{ opacity: isTransitioning ? 0 : 0.025 }}
          transition={{ duration: 0.25 }}
          aria-hidden="true"
          className="absolute inset-0 flex flex-wrap items-center justify-center gap-x-14 gap-y-12 -rotate-12 scale-125 pointer-events-none"
        >
          {Array.from({ length: 36 }).map((_, i) => (
            <span
              key={i}
              className="text-xl font-black tracking-[0.25em] uppercase text-[var(--text-primary)] whitespace-nowrap"
            >
              KOHI SEKAI
            </span>
          ))}
        </motion.div>

        {/* Center Brand (Logo sudah memuat tulisan Kohi Sekai) */}
        <motion.div
          animate={{ opacity: isTransitioning ? 0 : 1, scale: isTransitioning ? 0.92 : 1 }}
          transition={{ duration: 0.25 }}
          className="relative z-10 flex flex-col items-center text-center"
        >
          <div
            onClick={handleLogoClick}
            className="w-96 h-36 mb-5 flex items-center justify-center cursor-pointer transition-transform active:scale-95 group"
            title="Kohi Sekai"
          >
            <img
              src={getAssetPath('/images/logos/logo.png')}
              alt="Kohi Sekai Logo"
              className="w-full h-full object-contain group-hover:brightness-110 transition-all"
            />
          </div>

          <span className="text-xs font-bold tracking-[0.3em] text-[var(--primary)] uppercase">
            Panel Admin
          </span>

          <p className="text-xs text-[var(--text-secondary)] max-w-xs mt-3 leading-relaxed">
            Kelola sesi 2-Shot Cheki, merch, dan leaderboard fans di sini.
          </p>
        </motion.div>

        {/* Bottom Copyright */}
        <motion.div
          animate={{ opacity: isTransitioning ? 0 : 1 }}
          transition={{ duration: 0.2 }}
          className="absolute bottom-10 left-12 z-10 text-[11px] text-[var(--text-secondary)]/60 font-medium"
        >
          Kohi Sekai
        </motion.div>
      </motion.div>

      {/* Right Panel: Login Form */}
      <motion.div
        animate={{ opacity: isTransitioning ? 0 : 1 }}
        transition={{ duration: 0.25 }}
        className="flex-1 bg-[var(--background)] flex items-center justify-center p-10"
      >
        <div className="w-full max-w-[420px] bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-8 shadow-2xl">
          <div className="mb-6">
            <h1 className="text-2xl font-black tracking-tight text-[var(--text-primary)]">
              Masuk Admin
            </h1>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Login pakai akun admin kamu.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">
                Username
              </label>
              <div className="relative">
                <FaUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]/70 text-sm pointer-events-none" />
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-[var(--background)] border border-[var(--border)] text-[var(--text-primary)] rounded-xl placeholder-[var(--text-secondary)]/50 focus:outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] transition-all text-sm"
                  placeholder="Username"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]/70 text-sm pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full pl-10 pr-11 py-3 bg-[var(--background)] border border-[var(--border)] text-[var(--text-primary)] rounded-xl placeholder-[var(--text-secondary)]/50 focus:outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] transition-all text-sm"
                  placeholder="Password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                  tabIndex="-1"
                >
                  {showPassword ? <FaEyeSlash className="text-base" /> : <FaEye className="text-base" />}
                </button>
              </div>
            </div>

            {/* Cloudflare Turnstile Verification */}
            <div className="pt-1">
              <TurnstileWidget
                onVerify={(token) => setTurnstileToken(token)}
                resetKey={turnstileResetKey}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[var(--primary)] text-[#1A1512] font-black py-3.5 px-4 rounded-xl hover:bg-[#F0A868] transition-all flex justify-center items-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed mt-2"
            >
              {loading ? (
                <>
                  <FaSpinner className="animate-spin text-base" />
                  <span>Sebentar...</span>
                </>
              ) : (
                <span>Masuk</span>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[var(--border)]">
            <button
              onClick={() => navigate('/')}
              className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-medium text-xs transition-colors inline-flex items-center gap-2"
            >
              <FaArrowLeft className="text-[11px]" />
              <span>Balik ke website</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default AdminLogin


