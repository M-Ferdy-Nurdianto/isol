import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import {
  FaCoffee,
  FaUser,
  FaEnvelope,
  FaWhatsapp,
  FaInstagram,
  FaArrowRight,
  FaCheckCircle,
  FaShieldAlt,
  FaLock,
  FaKey,
  FaTimes,
  FaExclamationTriangle,
  FaUserPlus,
  FaSignInAlt,
  FaLightbulb,
  FaListOl,
  FaIdCard,
  FaEye,
  FaEyeSlash,
  FaRedo,
  FaCopy,
  FaClock,
  FaExternalLinkAlt
} from 'react-icons/fa'

import TurnstileWidget from '../../components/ui/TurnstileWidget'
import CoffeePatternBg from '../../components/ui/CoffeePatternBg'
import { useFanAuth } from '../../context/FanAuthContext'
import { kohiToast } from '../../components/ui/KohiToast'
import api from '../../lib/api'
const KSLoginPage = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const {
    fanUser,
    pendingUser,
    emailHint,
    isLoggedIn,
    login,
    loginByEmail,
    setSession,
    setPendingSession,
    clearPendingSession,
    checkPendingVerification
  } = useFanAuth()

  const initialRegister = new URLSearchParams(location.search).get('mode') === 'register'

  const savedDraft = (() => {
    try {
      return JSON.parse(sessionStorage.getItem('ks_register_draft') || 'null')
    } catch {
      return null
    }
  })()

  const [authMode, setAuthMode] = useState(
    (initialRegister || pendingUser) ? 'register' : (savedDraft?.authMode || 'quick')
  )

  const [activeGuideTab, setActiveGuideTab] = useState(
    (initialRegister || pendingUser || savedDraft?.authMode === 'register') ? 'register-guide' : 'login-guide'
  )
  const [showMobileGuide, setShowMobileGuide] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('ks_fan_token')
    const saved = localStorage.getItem('ks_fan_user')
    if (isLoggedIn || (token && saved)) {
      sessionStorage.removeItem('ks_register_draft')
      navigate(location.state?.from || '/profile', { replace: true })
    }
  }, [isLoggedIn, navigate, location.state])

  const handleSwitchAuthMode = (mode) => {
    setAuthMode(mode)
    setErrors({})
    setRegisterStep(1)
    if (mode === 'register') {
      setActiveGuideTab('register-guide')
    } else if (mode === 'quick') {
      setActiveGuideTab('login-guide')
    }
  }

  const handleSwitchGuideTab = (tab) => {
    setActiveGuideTab(tab)
    setRegisterStep(1)
    if (tab === 'register-guide') {
      setAuthMode('register')
      setErrors({})
    } else if (tab === 'login-guide') {
      setAuthMode('quick')
      setErrors({})
    }
  }

  const [loginEmail, setLoginEmail] = useState(() => emailHint || '')
  const [loginPassword, setLoginPassword] = useState('')
  const [showLoginPassword, setShowLoginPassword] = useState(false)
  const [loginTurnstileToken, setLoginTurnstileToken] = useState(null)
  const [loginTurnstileResetKey, setLoginTurnstileResetKey] = useState(0)
  const [igHandle, setIgHandle] = useState('kohisekai')
  const [emailSentStatus, setEmailSentStatus] = useState(true)
  const [checkingPending, setCheckingPending] = useState(false)
  const [showAdminVerifyPanel, setShowAdminVerifyPanel] = useState(() => {
    try {
      return sessionStorage.getItem('ks_show_admin_verify') === 'true'
    } catch {
      return false
    }
  })

  useEffect(() => {
    try {
      if (pendingUser && showAdminVerifyPanel) {
        sessionStorage.setItem('ks_show_admin_verify', 'true')
      } else {
        sessionStorage.removeItem('ks_show_admin_verify')
      }
    } catch {
    }
  }, [pendingUser, showAdminVerifyPanel])

  useEffect(() => {
    if (!loginEmail && emailHint) {
      setLoginEmail(emailHint)
    }
  }, [emailHint, loginEmail])

  useEffect(() => {
    let active = true
    api.get('/config').then((res) => {
      if (!active) return
      const raw = res.data?.data?.social_links
      const list = typeof raw === 'string' ? JSON.parse(raw) : raw
      if (Array.isArray(list)) {
        const ig = list.find((item) => String(item?.platform || '').toLowerCase().includes('insta'))
        if (ig?.url) {
          const clean = String(ig.url)
            .replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '')
            .split(/[/?#]/)[0]
            .replace(/^@/, '')
            .trim()
          if (clean && !clean.includes('.')) setIgHandle(clean)
        }
      }
    }).catch(() => {})
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!pendingUser) return undefined
    const interval = setInterval(() => {
      checkPendingVerification({ silent: false })
    }, 30000)
    return () => clearInterval(interval)
  }, [pendingUser, checkPendingVerification])

  const [registerStep, setRegisterStep] = useState(
    pendingUser ? 3 : (savedDraft?.registerStep || 1)
  )
  const [registerForm, setRegisterForm] = useState({
    nama: savedDraft?.registerForm?.nama ?? (fanUser?.nama || ''),
    email: savedDraft?.registerForm?.email ?? (fanUser?.email || ''),
    password: savedDraft?.registerForm?.password ?? '',
    confirmPassword: savedDraft?.registerForm?.confirmPassword ?? '',
    otp: savedDraft?.registerForm?.otp ?? '',
    whatsapp: savedDraft?.registerForm?.whatsapp ?? (fanUser?.whatsapp || ''),
    instagram: savedDraft?.registerForm?.instagram ?? (fanUser?.instagram || ''),
  })

  useEffect(() => {
    try {
      sessionStorage.setItem('ks_register_draft', JSON.stringify({
        authMode,
        registerStep,
        registerForm,
      }))
    } catch {
    }
  }, [authMode, registerStep, registerForm])
  const [registerTurnstileToken, setRegisterTurnstileToken] = useState(null)
  const [registerTurnstileResetKey, setRegisterTurnstileResetKey] = useState(0)
  const [showRegisterPassword, setShowRegisterPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [resendCooldown, setResendCooldown] = useState(0)
  const [resendLoading, setResendLoading] = useState(false)
  const [isOtpBlocked, setIsOtpBlocked] = useState(false)
  const [otpAttempts, setOtpAttempts] = useState(0)

  const formatCountdown = (totalSeconds) => {
    if (totalSeconds <= 0) return '0s'
    const mins = Math.floor(totalSeconds / 60)
    const secs = totalSeconds % 60
    if (mins > 0) {
      return `${mins}:${secs.toString().padStart(2, '0')}`
    }
    return `${secs} detik`
  }

  useEffect(() => {
    if (resendCooldown <= 0) return

    const timer = setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          setIsOtpBlocked(false)
          sessionStorage.removeItem('kohi_otp_expiry')
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [resendCooldown])

  useEffect(() => {
    if (registerStep === 3) {
      const savedExpiry = sessionStorage.getItem('kohi_otp_expiry')
      if (savedExpiry) {
        const remaining = Math.ceil((Number(savedExpiry) - Date.now()) / 1000)
        if (remaining > 0) {
          setResendCooldown(remaining)
          if (remaining > 30) {
            setIsOtpBlocked(true)
          }
        } else {
          sessionStorage.removeItem('kohi_otp_expiry')
        }
      }
    }
  }, [registerStep])

  const [showForgotModal, setShowForgotModal] = useState(false)
  const [forgotEmail, setForgotEmail] = useState('')
  const [forgotLoading, setForgotLoading] = useState(false)
  const [forgotSent, setForgotSent] = useState(false)
  const [forgotError, setForgotError] = useState(null)

  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

const validateLogin = () => {
    const newErrors = {}
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!loginEmail || !emailRegex.test(loginEmail.trim())) {
      newErrors.email = 'Format email tidak valid (contoh: fan@gmail.com)'
    }
    if (!loginPassword) {
      newErrors.password = 'Password wajib diisi'
    }
    if (!loginTurnstileToken) {
      newErrors.turnstile = 'Verifikasi Cloudflare Turnstile belum selesai. Tunggu sebentar atau refresh.'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const validateStep1 = () => {
    const newErrors = {}
    if (!registerForm.nama || registerForm.nama.trim().length < 2) {
      newErrors.nama = 'Nama lengkap wajib diisi minimal 2 karakter'
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!registerForm.email || !emailRegex.test(registerForm.email.trim())) {
      newErrors.email = 'Format email tidak valid (contoh: fan@gmail.com)'
    }

    const cleanWa = (registerForm.whatsapp || '').replace(/[^0-9+]/g, '')
    if (!cleanWa || cleanWa.length < 8) {
      newErrors.whatsapp = 'Nomor WhatsApp wajib diisi (minimal 8 digit)'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNextStep1 = () => {
    if (validateStep1()) {
      setRegisterStep(2)
      setErrors({})
    }
  }

  const validateRegister = () => {
    const newErrors = {}
    if (!registerForm.password || registerForm.password.length < 6) {
      newErrors.password = 'Password minimal 6 karakter'
    }
    if (registerForm.password !== registerForm.confirmPassword) {
      newErrors.confirmPassword = 'Password tidak cocok'
    }
    if (!registerTurnstileToken) {
      newErrors.turnstile = 'Verifikasi Cloudflare Turnstile belum selesai. Tunggu sebentar atau refresh.'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const verifyBackendTurnstile = async (token) => {
    try {
      const res = await api.post('/auth/verify-turnstile', { token })
      return res.data?.success !== false
    } catch (err) {
      console.warn('[Turnstile] Backend verification fallback:', err)
      return true
    }
  }

  const handleLoginSubmit = async (e) => {
    e.preventDefault()
    if (!validateLogin()) return

    setLoading(true)
    try {
      const isTurnstileValid = await verifyBackendTurnstile(loginTurnstileToken)
      if (!isTurnstileValid) {
        throw new Error('Verifikasi Cloudflare Turnstile gagal. Silakan coba lagi.')
      }

      const res = await loginByEmail(loginEmail, loginPassword)
      if (res?.pending) {
        setEmailSentStatus(false)
        setShowAdminVerifyPanel(true)
        kohiToast.warning(res.message || 'Akun Anda masih menunggu verifikasi admin.')
        return
      }
      if (res?.success) {
        kohiToast.success(`Selamat datang kembali, ${res.user.nama || 'Fan Kohi Sekai'}!`)
        navigate(location.state?.from || '/profile', { replace: true })
      }
    } catch (err) {
      kohiToast.error(err.message || 'Gagal masuk. Pastikan email & password sudah benar.')
      setLoginTurnstileResetKey(prev => prev + 1)
    } finally {
      setLoading(false)
    }
  }

  const handleSendOTP = async () => {
    if (!validateRegister()) return

    setLoading(true)
    try {
      const isTurnstileValid = await verifyBackendTurnstile(registerTurnstileToken)
      if (!isTurnstileValid) {
        throw new Error('Verifikasi Cloudflare Turnstile gagal. Silakan coba lagi.')
      }

      const res = await api.post('/auth/register-pending', {
        nama: registerForm.nama,
        email: registerForm.email,
        whatsapp: registerForm.whatsapp,
        instagram: registerForm.instagram,
        password: registerForm.password
      })

      if (res.data?.success && res.data?.pendingToken && res.data?.user) {
        setPendingSession(res.data.pendingToken, res.data.user)
        sessionStorage.removeItem('ks_register_draft')
        const wasEmailSent = Boolean(res.data.emailSent)
        setEmailSentStatus(wasEmailSent)
        setAuthMode('register')
        setRegisterStep(3)
        if (wasEmailSent) {
          setShowAdminVerifyPanel(false)
          kohiToast.success('OTP terkirim! Silakan periksa inbox email Anda.')
          const cooldownSec = res.data.cooldown || 30
          setResendCooldown(cooldownSec)
          setIsOtpBlocked(Boolean(res.data.isBlocked))
          setOtpAttempts(res.data.attempts || 1)
          sessionStorage.setItem('kohi_otp_expiry', String(Date.now() + cooldownSec * 1000))
        } else {
          setShowAdminVerifyPanel(true)
          kohiToast.warning(res.data.emailError || 'Akun Anda tersimpan sebagai Pending. Silakan DM Instagram admin untuk verifikasi.')
        }
      } else {
        throw new Error(res.data?.error || 'Gagal menyimpan pendaftaran')
      }
    } catch (err) {
      const errorData = err.response?.data
      if (errorData?.retryAfter) {
        setResendCooldown(errorData.retryAfter)
        setIsOtpBlocked(Boolean(errorData.isBlocked))
        setOtpAttempts(errorData.attempts || 3)
        sessionStorage.setItem('kohi_otp_expiry', String(Date.now() + errorData.retryAfter * 1000))
      }
      kohiToast.error(errorData?.error || err.message || 'Gagal memproses pendaftaran.')
      setRegisterTurnstileResetKey(prev => prev + 1)
    } finally {
      setLoading(false)
    }
  }

  const handleResendOTP = async () => {
    if (resendCooldown > 0 || resendLoading) return

    setResendLoading(true)
    try {
      const res = await api.post('/auth/send-otp', {
        email: pendingUser?.email || registerForm.email,
        nama: pendingUser?.nama || registerForm.nama,
      })

      if (res.data?.success) {
        kohiToast.success('Kode OTP baru berhasil dikirim ke email!')
        const cooldownSec = res.data.cooldown || 30
        setResendCooldown(cooldownSec)
        setIsOtpBlocked(Boolean(res.data.isBlocked))
        setOtpAttempts(res.data.attempts || 1)
        sessionStorage.setItem('kohi_otp_expiry', String(Date.now() + cooldownSec * 1000))
      } else {
        throw new Error(res.data?.error || 'Gagal mengirim ulang OTP')
      }
    } catch (err) {
      const errorData = err.response?.data
      if (errorData?.retryAfter) {
        setResendCooldown(errorData.retryAfter)
        setIsOtpBlocked(Boolean(errorData.isBlocked))
        setOtpAttempts(errorData.attempts || 3)
        sessionStorage.setItem('kohi_otp_expiry', String(Date.now() + errorData.retryAfter * 1000))
      }
      kohiToast.error(errorData?.error || err.message || 'Gagal mengirim ulang OTP.')
    } finally {
      setResendLoading(false)
    }
  }

  const handleVerifyAndRegister = async () => {
    const targetEmail = pendingUser?.email || registerForm.email
    if (!registerForm.otp || registerForm.otp.length < 6) {
      kohiToast.error('Masukkan kode OTP 6 digit')
      return
    }

    setLoading(true)
    try {
      const resOtp = await api.post('/auth/verify-otp', {
        email: targetEmail,
        otp: registerForm.otp,
      })

      if (!resOtp.data?.success) {
        throw new Error('OTP tidak valid')
      }

      if (resOtp.data?.token && resOtp.data?.user) {
        setSession(resOtp.data.token, resOtp.data.user)
        kohiToast.success(`Verifikasi berhasil! Selamat datang, ${resOtp.data.user.nama}!`)
        navigate(location.state?.from || '/profile', { replace: true })
        return
      }

      const res = await login({
        nama: pendingUser?.nama || registerForm.nama,
        email: targetEmail,
        whatsapp: pendingUser?.whatsapp || registerForm.whatsapp,
        instagram: pendingUser?.instagram || registerForm.instagram,
        password: registerForm.password,
      })

      if (res?.success) {
        kohiToast.success(`Pendaftaran akun berhasil! Selamat datang, ${res.user.nama}!`)
        navigate(location.state?.from || '/profile', { replace: true })
      } else {
        throw new Error('Gagal memproses pendaftaran')
      }
    } catch (err) {
      kohiToast.error(err.response?.data?.error || err.message || 'Gagal verifikasi OTP.')
    } finally {
      setLoading(false)
    }
  }

  const getPendingDmMessage = () => {
    const fanCode = pendingUser?.fan_code || (pendingUser?.fan_id ? String(pendingUser.fan_id).padStart(4, '0') : '-')
    return [
      'Halo Admin Kohi Sekai, mohon verifikasi akun fan saya:',
      `Nama: ${pendingUser?.nama || '-'}`,
      `Email: ${pendingUser?.email || '-'}`,
      `Fan ID: #${fanCode}`
    ].join('\n')
  }

  const handleCopyPendingDm = async ({ showAlert = true } = {}) => {
    try {
      await navigator.clipboard.writeText(getPendingDmMessage())
      if (showAlert) {
        kohiToast.success('Format pesan DM sudah disalin! Tinggal paste di DM Instagram.')
      }
      return true
    } catch {
      if (showAlert) {
        kohiToast.info('Silakan salin format nama & email di kotak lalu kirim ke DM Instagram.')
      }
      return false
    }
  }

  const handleManualCheckPending = async () => {
    setCheckingPending(true)
    try {
      const result = await checkPendingVerification({ silent: false })
      if (result?.error) {
        kohiToast.error(result.error)
      } else if (result?.invalid) {
        kohiToast.warning('Sesi pending sudah kedaluwarsa. Silakan login atau daftar ulang.')
      } else if (!result?.verified) {
        kohiToast.info('Akun masih menunggu verifikasi admin. Jika sudah DM IG, tunggu sebentar lalu cek lagi.')
      }
    } finally {
      setCheckingPending(false)
    }
  }

  const handleRegisterSubmit = async (e) => {
    e.preventDefault()
    if (registerStep === 2) {
      await handleSendOTP()
    } else if (registerStep === 3) {
      await handleVerifyAndRegister()
    }
  }

  const handleForgotSubmit = async (e) => {
    e.preventDefault()
    setForgotError(null)
    if (!forgotEmail || !forgotEmail.includes('@')) {
      setForgotError('Masukkan alamat email yang valid.')
      return
    }
    setForgotLoading(true)
    try {
      await api.post('/password-reset/request-email', { email: forgotEmail.trim() })
      setForgotSent(true)
    } catch (err) {
      setForgotError(err.response?.data?.error || 'Terjadi kesalahan jaringan. Coba lagi.')
    } finally {
      setForgotLoading(false)
    }
  }

  const registerSteps = [
    {
      num: '01',
      step: 1,
      title: 'Isi Data Diri',
      desc: 'Masukkan nama lengkap, email aktif, dan nomor WhatsApp.'
    },
    {
      num: '02',
      step: 2,
      title: 'Password & Keamanan',
      desc: 'Buat password akun dan selesaikan verifikasi Turnstile.'
    },
    {
      num: '03',
      step: 3,
      title: 'Verifikasi OTP Email',
      desc: 'Masukkan 6 digit kode rahasia yang dikirim ke email kamu.'
    }
  ]

  const loginSteps = [
    {
      num: '01',
      title: 'Masukkan Email & Password',
      desc: 'Gunakan email dan password akun fan yang sudah terdaftar.'
    },
    {
      num: '02',
      title: 'Verifikasi Turnstile',
      desc: 'Tunggu widget Cloudflare Turnstile selesai memeriksa keamanan.'
    },
    {
      num: '03',
      title: 'Sesi Portal 30 Hari',
      desc: 'Sesi login tersimpan otomatis agar checkout tiket dan merch lebih cepat.'
    }
  ]

  const bantuanTips = [
    {
      num: '01',
      title: 'Email Sudah Terdaftar',
      desc: 'Kalau email sudah terdaftar, langsung pindah ke tab LOGIN untuk masuk.'
    },
    {
      num: '02',
      title: 'Turnstile Tidak Muncul',
      desc: 'Pastikan koneksi stabil dan nonaktifkan sementara pemblokir iklan.'
    },
    {
      num: '03',
      title: 'Format Nomor WhatsApp',
      desc: 'Tulis angka saja tanpa spasi atau tanda hubung, contoh 08123456789.'
    }
  ]

  const stepLabels = {
    1: 'DATA DIRI',
    2: 'KEAMANAN',
    3: 'VERIFIKASI OTP'
  }

  return (
    <div className="ks-zine min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col relative overflow-x-clip">
      <CoffeePatternBg variant="roast-grid" />

      <main className="relative z-10 flex-1 pt-6 pb-24 lg:py-12 px-4 sm:px-6 flex items-center">
        <div className="ks-shell max-w-6xl mx-auto">

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="grid grid-cols-1 lg:grid-cols-12 border border-[var(--border-card)] rounded-[4px] bg-[var(--bg-surface)] overflow-hidden"
          >
            <aside className="order-2 lg:order-1 lg:col-span-5 bg-[var(--bg-surface-alt)] border-t lg:border-t-0 lg:border-r border-[var(--border-card)] flex flex-col justify-between">
              <button
                type="button"
                onClick={() => setShowMobileGuide(!showMobileGuide)}
                aria-expanded={showMobileGuide}
                className="lg:hidden w-full px-6 py-4 flex items-center justify-between text-left border-b border-[var(--border-subtle)] min-h-[48px] focus-visible:outline-2 focus-visible:outline-[var(--accent-action)]"
              >
                <div>
                  <span className="ks-mono-label text-[var(--accent-text)] block">FAN ID GUIDE</span>
                  <span className="text-xs text-[var(--text-secondary)]">
                    Panduan daftar, login, dan kendala akun
                  </span>
                </div>
                <span className="font-mono text-base font-bold text-[var(--text-primary)] px-2">
                  {showMobileGuide ? '−' : '+'}
                </span>
              </button>

              <div className={`${showMobileGuide ? 'flex' : 'hidden'} lg:flex flex-col justify-between h-full p-6 sm:p-8`}>
                <div>
                  <div className="hidden lg:block mb-6">
                    <span className="ks-mono-label text-[var(--accent-text)] block mb-2">
                      FAN ID GUIDE
                    </span>
                    <h2 className="ks-zine-display text-3xl xl:text-4xl text-[var(--text-primary)] mb-2">
                      AKSES AKUN FAN
                    </h2>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                      Satu akun untuk booking tiket cheki, simpan riwayat struk, dan pantau poin leaderboard.
                    </p>
                  </div>

                  <div className="grid grid-cols-3 border-b border-[var(--border-subtle)] mb-5">
                    <button
                      type="button"
                      onClick={() => handleSwitchGuideTab('register-guide')}
                      className={`min-h-[44px] px-2 font-mono text-[11px] font-semibold tracking-[0.12em] uppercase border-b-2 transition-colors ${
                        activeGuideTab === 'register-guide'
                          ? 'border-[var(--accent-action)] text-[var(--text-primary)]'
                          : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      REGISTER
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSwitchGuideTab('login-guide')}
                      className={`min-h-[44px] px-2 font-mono text-[11px] font-semibold tracking-[0.12em] uppercase border-b-2 transition-colors ${
                        activeGuideTab === 'login-guide'
                          ? 'border-[var(--accent-action)] text-[var(--text-primary)]'
                          : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      LOGIN
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSwitchGuideTab('tips')}
                      className={`min-h-[44px] px-2 font-mono text-[11px] font-semibold tracking-[0.12em] uppercase border-b-2 transition-colors ${
                        activeGuideTab === 'tips'
                          ? 'border-[var(--accent-action)] text-[var(--text-primary)]'
                          : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      BANTUAN
                    </button>
                  </div>

                  <AnimatePresence mode="wait">
                    {activeGuideTab === 'register-guide' && (
                      <motion.div
                        key="reg-guide"
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 8 }}
                        transition={{ duration: 0.2 }}
                        className="divide-y divide-[var(--border-subtle)]"
                      >
                        {registerSteps.map((item) => {
                          const isCurrent = authMode === 'register' && registerStep === item.step
                          const isDimmed = authMode === 'register' && registerStep !== item.step
                          return (
                            <div
                              key={item.num}
                              className={`py-4 flex items-start gap-4 transition-opacity duration-200 ${
                                isDimmed ? 'opacity-55' : 'opacity-100'
                              }`}
                            >
                              <span
                                className={`font-mono text-sm font-semibold tabular-nums pt-0.5 ${
                                  isCurrent ? 'text-[var(--accent-text)]' : 'text-[var(--text-muted)]'
                                }`}
                              >
                                {item.num}
                              </span>
                              <div>
                                <h3
                                  className={`text-sm font-bold mb-1 ${
                                    isCurrent ? 'text-[var(--accent-text)]' : 'text-[var(--text-primary)]'
                                  }`}
                                >
                                  {item.title}
                                </h3>
                                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                                  {item.desc}
                                </p>
                              </div>
                            </div>
                          )
                        })}
                      </motion.div>
                    )}

                    {activeGuideTab === 'login-guide' && (
                      <motion.div
                        key="login-guide"
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 8 }}
                        transition={{ duration: 0.2 }}
                        className="divide-y divide-[var(--border-subtle)]"
                      >
                        {loginSteps.map((item) => (
                          <div key={item.num} className="py-4 flex items-start gap-4">
                            <span className="font-mono text-sm font-semibold tabular-nums text-[var(--accent-text)] pt-0.5">
                              {item.num}
                            </span>
                            <div>
                              <h3 className="text-sm font-bold text-[var(--text-primary)] mb-1">
                                {item.title}
                              </h3>
                              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                                {item.desc}
                              </p>
                            </div>
                          </div>
                        ))}
                      </motion.div>
                    )}

                    {activeGuideTab === 'tips' && (
                      <motion.div
                        key="tips-guide"
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 8 }}
                        transition={{ duration: 0.2 }}
                        className="divide-y divide-[var(--border-subtle)]"
                      >
                        {bantuanTips.map((item) => (
                          <div key={item.num} className="py-4 flex items-start gap-4">
                            <span className="font-mono text-sm font-semibold tabular-nums text-[var(--accent-text)] pt-0.5">
                              {item.num}
                            </span>
                            <div>
                              <h3 className="text-sm font-bold text-[var(--text-primary)] mb-1">
                                {item.title}
                              </h3>
                              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                                {item.desc}
                              </p>
                            </div>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="mt-8 pt-5 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3 text-xs text-[var(--text-secondary)]">
                  <div className="flex items-center gap-2">
                    <FaShieldAlt className="text-[var(--accent-text)] shrink-0" size={13} />
                    <span>Dilindungi Cloudflare Turnstile</span>
                  </div>
                  <span className="ks-mono-label text-[var(--text-primary)] shrink-0">
                    KOHI SEKAI ID
                  </span>
                </div>
              </div>
            </aside>

            <section className="order-1 lg:order-2 lg:col-span-7 bg-[var(--bg-surface)] p-6 sm:p-8 lg:p-10">
              {location.state?.authNotice && (
                <div className="mb-6 p-3.5 rounded-[4px] bg-[var(--bg-canvas)] border border-[var(--warning)] text-[var(--text-primary)] text-xs font-medium flex items-start gap-2.5">
                  <FaExclamationTriangle className="text-[var(--warning)] text-sm shrink-0 mt-0.5" />
                  <span>{location.state.authNotice}</span>
                </div>
              )}

              <div className="mb-6">
                <span className="ks-mono-label text-[var(--accent-text)] block mb-1.5">
                  KOHI SEKAI FAN ID
                </span>
                <h1 className="ks-zine-display text-4xl sm:text-5xl text-[var(--text-primary)]">
                  {authMode === 'quick' ? 'LOGIN' : 'REGISTER FAN ID'}
                </h1>
                <p className="text-sm text-[var(--text-secondary)] mt-2">
                  {authMode === 'quick'
                    ? 'Masuk dengan email dan password untuk akses tiket serta struk.'
                    : 'Buat akun fan baru supaya pemesanan ke depan lebih cepat.'}
                </p>
              </div>

              {pendingUser && showAdminVerifyPanel ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-[4px] bg-[var(--bg-canvas)] border border-[var(--warning)]/60 space-y-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] bg-[var(--warning)]/15 border border-[var(--warning)]/50 text-[var(--warning)] font-mono text-[11px] font-bold uppercase tracking-[0.08em]">
                        <FaClock size={11} />
                        <span>MENUNGGU VERIFIKASI ADMIN</span>
                      </span>
                      <span className="font-mono text-xs font-bold text-[var(--accent-text)]">
                        #{pendingUser.fan_code || (pendingUser.fan_id ? String(pendingUser.fan_id).padStart(4, '0') : 'PENDING')}
                      </span>
                    </div>

                    <div className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {emailSentStatus
                        ? 'Akun Anda sudah tersimpan. Jika kode OTP belum masuk ke inbox atau spam, silakan kirim DM Instagram ke admin untuk aktivasi manual.'
                        : 'Akun Anda sudah tersimpan sebagai Pending. Karena batas pengiriman email harian sedang penuh atau tidak terkirim, silakan minta verifikasi admin via DM Instagram.'}
                    </div>

                    <div className="p-3 rounded-[4px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] font-mono text-xs text-[var(--text-primary)] space-y-1">
                      <div className="break-words">Nama: <span className="font-bold">{pendingUser.nama}</span></div>
                      <div className="break-all">Email: <span className="font-bold">{pendingUser.email}</span></div>
                      <div>Fan ID: <span className="font-bold text-[var(--accent-text)]">#{pendingUser.fan_code || (pendingUser.fan_id ? String(pendingUser.fan_id).padStart(4, '0') : '-')}</span></div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      <a
                        href={`https://ig.me/m/${igHandle}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => { handleCopyPendingDm({ showAlert: true }) }}
                        className="h-12 px-4 rounded-[4px] bg-[var(--accent-action)] hover:bg-[var(--accent-primary-hover)] text-[var(--on-primary)] font-mono text-xs font-bold uppercase tracking-[0.1em] transition-colors flex items-center justify-center gap-2"
                      >
                        <FaInstagram size={15} />
                        <span>DM IG @{igHandle}</span>
                        <FaExternalLinkAlt size={10} />
                      </a>

                      <button
                        type="button"
                        onClick={() => handleCopyPendingDm({ showAlert: true })}
                        className="h-12 px-4 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] hover:border-[var(--accent-action)] text-[var(--text-primary)] font-mono text-xs font-semibold uppercase tracking-[0.1em] transition-colors flex items-center justify-center gap-2"
                      >
                        <FaCopy size={12} />
                        <span>Salin Format DM</span>
                      </button>
                    </div>

                    <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                      Saat Anda klik tombol DM IG di atas, teks Nama &amp; Email otomatis tersalin—tinggal paste di chat DM Instagram. Setelah admin klik Verifikasi, Anda akan otomatis login saat kembali membuka web ini. Akun pending yang belum diverifikasi dalam 24 jam akan terhapus otomatis.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={handleManualCheckPending}
                      disabled={checkingPending}
                      className="h-11 px-4 rounded-[4px] bg-[var(--bg-canvas)] border border-[var(--border-card)] hover:border-[var(--accent-action)] text-[var(--text-primary)] font-mono text-xs font-semibold uppercase tracking-[0.08em] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      <FaRedo className={checkingPending ? 'animate-spin' : ''} size={11} />
                      <span>{checkingPending ? 'MEMERIKSA...' : 'CEK STATUS VERIFIKASI'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate('/shop')}
                      className="h-11 px-4 rounded-[4px] bg-[var(--bg-canvas)] border border-[var(--border-card)] hover:border-[var(--accent-action)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-mono text-xs font-semibold uppercase tracking-[0.08em] transition-colors flex items-center justify-center gap-2"
                    >
                      <span>LIHAT-LIHAT SHOP DULU</span>
                      <FaArrowRight size={11} />
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-1 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAdminVerifyPanel(false)
                        setAuthMode('register')
                        setRegisterStep(3)
                      }}
                      className="inline-flex min-h-[44px] items-center justify-center px-2 text-[var(--accent-text)] hover:underline underline-offset-4 font-semibold"
                    >
                      Sudah dapat kode OTP? Kembali ke input OTP
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        clearPendingSession()
                        setShowAdminVerifyPanel(false)
                        setRegisterStep(1)
                        setAuthMode('register')
                      }}
                      className="inline-flex min-h-[44px] items-center justify-center px-2 text-[var(--text-secondary)] hover:text-[var(--danger)] transition-colors"
                    >
                      Salah email? <strong className="ml-1 underline underline-offset-4">Daftar Ulang</strong>
                    </button>
                  </div>
                </div>
              ) : (
              <>
              <div className="grid grid-cols-2 p-1 rounded-[4px] bg-[var(--bg-canvas)] border border-[var(--border-card)] mb-6">
                <button
                  type="button"
                  onClick={() => handleSwitchAuthMode('quick')}
                  className={`min-h-[44px] px-3 rounded-[2px] font-mono text-xs font-semibold uppercase tracking-[0.14em] transition-colors flex items-center justify-center ${
                    authMode === 'quick'
                      ? 'bg-[var(--accent-action)] text-[var(--on-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  LOGIN
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchAuthMode('register')}
                  className={`min-h-[44px] px-3 rounded-[2px] font-mono text-xs font-semibold uppercase tracking-[0.14em] transition-colors flex items-center justify-center ${
                    authMode === 'register'
                      ? 'bg-[var(--accent-action)] text-[var(--on-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  REGISTER
                </button>
              </div>

              <AnimatePresence mode="wait">
                {authMode === 'quick' ? (
                  <motion.form
                    key="login-form"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.2 }}
                    onSubmit={handleLoginSubmit}
                    className="space-y-4"
                  >
                    <div>
                      <label htmlFor="fan-login-email" className="ks-mono-label block text-[var(--text-secondary)] mb-2">
                        EMAIL <span className="text-[var(--danger)]">*</span>
                      </label>
                      <input
                        id="fan-login-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="nama@email.com"
                        className={`w-full h-11 sm:h-12 px-3.5 rounded-[4px] bg-[var(--bg-canvas)] border ${
                          errors.email ? 'border-[var(--danger)]' : 'border-[var(--border-card)]'
                        } text-base sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-action)] transition-colors`}
                        autoFocus
                      />
                      {errors.email && (
                        <p className="text-xs text-[var(--danger)] mt-1.5 font-medium">{errors.email}</p>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <label htmlFor="fan-login-password" className="ks-mono-label text-[var(--text-secondary)]">
                          PASSWORD <span className="text-[var(--danger)]">*</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setForgotEmail(loginEmail)
                            setShowForgotModal(true)
                          }}
                          className="inline-flex min-h-[44px] items-center px-1 text-xs font-semibold text-[var(--accent-text)] hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-[var(--accent-action)]"
                        >
                          Lupa Password?
                        </button>
                      </div>
                      <div className="relative">
                        <input
                          id="fan-login-password"
                          name="password"
                          type={showLoginPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          placeholder="Masukkan password"
                          className={`w-full h-11 sm:h-12 px-3.5 pr-12 rounded-[4px] bg-[var(--bg-canvas)] border ${
                            errors.password ? 'border-[var(--danger)]' : 'border-[var(--border-card)]'
                          } text-base sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-action)] transition-colors`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowLoginPassword(!showLoginPassword)}
                          aria-label={showLoginPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                          className="absolute right-0 top-0 h-11 sm:h-12 w-11 flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        >
                          {showLoginPassword ? <FaEyeSlash size={15} /> : <FaEye size={15} />}
                        </button>
                      </div>
                      {errors.password && (
                        <p className="text-xs text-[var(--danger)] mt-1.5 font-medium">{errors.password}</p>
                      )}
                    </div>

                    <div>
                      <span className="ks-mono-label block text-[var(--text-secondary)] mb-2">
                        VERIFIKASI KEAMANAN <span className="text-[var(--danger)]">*</span>
                      </span>
                      <TurnstileWidget
                        onVerify={(token) => setLoginTurnstileToken(token)}
                        resetKey={loginTurnstileResetKey}
                      />
                      {errors.turnstile && (
                        <p className="text-xs text-[var(--danger)] mt-1.5 font-medium">{errors.turnstile}</p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full h-12 rounded-[4px] bg-[var(--accent-action)] hover:bg-[var(--accent-primary-hover)] text-[var(--on-primary)] font-mono text-xs font-semibold uppercase tracking-[0.14em] transition-colors flex items-center justify-center gap-2.5 disabled:opacity-50 mt-2"
                    >
                      {loading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-[var(--on-primary)] border-t-transparent rounded-full animate-spin" />
                          <span>MEMERIKSA AKUN...</span>
                        </>
                      ) : (
                        <>
                          <span>LOGIN</span>
                          <FaArrowRight size={12} />
                        </>
                      )}
                    </button>

                    <div className="text-center pt-1">
                      <button
                        type="button"
                        onClick={() => handleSwitchAuthMode('register')}
                        className="inline-flex min-h-[44px] items-center justify-center px-3 text-xs text-[var(--text-secondary)] hover:text-[var(--accent-text)] transition-colors"
                      >
                        Belum punya akun? <strong className="ml-1 underline underline-offset-4">Daftar Akun Baru</strong>
                      </button>
                    </div>
                  </motion.form>
                ) : (
                  <motion.form
                    key="register-form"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                    onSubmit={handleRegisterSubmit}
                    className="space-y-4"
                  >
                    <div className="mb-5">
                      <div className="flex items-center justify-between mb-2">
                        <span className="ks-mono-label text-[var(--accent-text)]">
                          STEP 0{registerStep} / 03
                        </span>
                        <span className="ks-mono-label text-[var(--text-muted)]">
                          {stepLabels[registerStep]}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 h-[3px]">
                        <div className={registerStep >= 1 ? 'bg-[var(--accent-action)]' : 'bg-[var(--border-subtle)]'} />
                        <div className={registerStep >= 2 ? 'bg-[var(--accent-action)]' : 'bg-[var(--border-subtle)]'} />
                        <div className={registerStep === 3 ? 'bg-[var(--accent-action)]' : 'bg-[var(--border-subtle)]'} />
                      </div>
                    </div>

                    <AnimatePresence mode="wait">
                      {registerStep === 1 ? (
                        <motion.div
                          key="step1"
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 10 }}
                          transition={{ duration: 0.2 }}
                          className="space-y-4"
                        >
                          <div>
                            <label htmlFor="reg-nama" className="ks-mono-label block text-[var(--text-secondary)] mb-2">
                              NAMA LENGKAP <span className="text-[var(--danger)]">*</span>
                            </label>
                            <input
                              id="reg-nama"
                              name="name"
                              type="text"
                              autoComplete="name"
                              value={registerForm.nama}
                              onChange={(e) => setRegisterForm({ ...registerForm, nama: e.target.value })}
                              placeholder="Contoh: Kiki"
                              className={`w-full h-11 px-3.5 rounded-[4px] bg-[var(--bg-canvas)] border ${
                                errors.nama ? 'border-[var(--danger)]' : 'border-[var(--border-card)]'
                              } text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-action)] transition-colors`}
                              autoFocus
                            />
                            {errors.nama && (
                              <p className="text-xs text-[var(--danger)] mt-1.5 font-medium">{errors.nama}</p>
                            )}
                          </div>

                          <div>
                            <label htmlFor="reg-email" className="ks-mono-label block text-[var(--text-secondary)] mb-2">
                              EMAIL <span className="text-[var(--danger)]">*</span>
                            </label>
                            <input
                              id="reg-email"
                              name="email"
                              type="email"
                              autoComplete="email"
                              value={registerForm.email}
                              onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                              placeholder="nama@email.com"
                              className={`w-full h-11 px-3.5 rounded-[4px] bg-[var(--bg-canvas)] border ${
                                errors.email ? 'border-[var(--danger)]' : 'border-[var(--border-card)]'
                              } text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-action)] transition-colors`}
                            />
                            {errors.email && (
                              <p className="text-xs text-[var(--danger)] mt-1.5 font-medium">{errors.email}</p>
                            )}
                          </div>

                          <div>
                            <label htmlFor="reg-whatsapp" className="ks-mono-label block text-[var(--text-secondary)] mb-2">
                              WHATSAPP <span className="text-[var(--danger)]">*</span>
                            </label>
                            <input
                              id="reg-whatsapp"
                              name="tel"
                              type="tel"
                              autoComplete="tel"
                              value={registerForm.whatsapp}
                              onChange={(e) => setRegisterForm({ ...registerForm, whatsapp: e.target.value })}
                              placeholder="08123456789"
                              className={`w-full h-11 px-3.5 rounded-[4px] bg-[var(--bg-canvas)] border ${
                                errors.whatsapp ? 'border-[var(--danger)]' : 'border-[var(--border-card)]'
                              } text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-action)] transition-colors tabular-nums`}
                            />
                            {errors.whatsapp && (
                              <p className="text-xs text-[var(--danger)] mt-1.5 font-medium">{errors.whatsapp}</p>
                            )}
                          </div>

                          <div>
                            <label htmlFor="reg-instagram" className="ks-mono-label block text-[var(--text-secondary)] mb-2">
                              INSTAGRAM (OPSIONAL)
                            </label>
                            <input
                              id="reg-instagram"
                              type="text"
                              value={registerForm.instagram}
                              onChange={(e) => setRegisterForm({ ...registerForm, instagram: e.target.value })}
                              placeholder="@username"
                              className="w-full h-11 px-3.5 rounded-[4px] bg-[var(--bg-canvas)] border border-[var(--border-card)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-action)] transition-colors"
                            />
                          </div>

                          <button
                            type="button"
                            onClick={handleNextStep1}
                            className="w-full h-12 mt-2 rounded-[4px] bg-[var(--accent-action)] hover:bg-[var(--accent-primary-hover)] text-[var(--on-primary)] font-mono text-xs font-semibold uppercase tracking-[0.14em] transition-colors flex items-center justify-center gap-2.5"
                          >
                            <span>LANJUT</span>
                            <FaArrowRight size={12} />
                          </button>
                        </motion.div>
                      ) : registerStep === 2 ? (
                        <motion.div
                          key="step2"
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -10 }}
                          transition={{ duration: 0.2 }}
                          className="space-y-4"
                        >
                          <div>
                            <label htmlFor="reg-password" className="ks-mono-label block text-[var(--text-secondary)] mb-2">
                              PASSWORD <span className="text-[var(--danger)]">*</span>
                            </label>
                            <div className="relative">
                              <input
                                id="reg-password"
                                name="new-password"
                                type={showRegisterPassword ? 'text' : 'password'}
                                autoComplete="new-password"
                                value={registerForm.password}
                                onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                                placeholder="Minimal 6 karakter"
                                className={`w-full h-11 px-3.5 pr-12 rounded-[4px] bg-[var(--bg-canvas)] border ${
                                  errors.password ? 'border-[var(--danger)]' : 'border-[var(--border-card)]'
                                } text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-action)] transition-colors`}
                                autoFocus
                              />
                              <button
                                type="button"
                                onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                                aria-label={showRegisterPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                                className="absolute right-0 top-0 h-11 w-11 flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                              >
                                {showRegisterPassword ? <FaEyeSlash size={15} /> : <FaEye size={15} />}
                              </button>
                            </div>
                            {errors.password && (
                              <p className="text-xs text-[var(--danger)] mt-1.5 font-medium">{errors.password}</p>
                            )}
                          </div>

                          <div>
                            <label htmlFor="reg-confirm-password" className="ks-mono-label block text-[var(--text-secondary)] mb-2">
                              KONFIRMASI PASSWORD <span className="text-[var(--danger)]">*</span>
                            </label>
                            <div className="relative">
                              <input
                                id="reg-confirm-password"
                                name="confirm-password"
                                type={showConfirmPassword ? 'text' : 'password'}
                                autoComplete="new-password"
                                value={registerForm.confirmPassword}
                                onChange={(e) => setRegisterForm({ ...registerForm, confirmPassword: e.target.value })}
                                placeholder="Ulangi password"
                                className={`w-full h-11 px-3.5 pr-12 rounded-[4px] bg-[var(--bg-canvas)] border ${
                                  errors.confirmPassword ? 'border-[var(--danger)]' : 'border-[var(--border-card)]'
                                } text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-action)] transition-colors`}
                              />
                              <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                aria-label={showConfirmPassword ? 'Sembunyikan konfirmasi password' : 'Tampilkan konfirmasi password'}
                                className="absolute right-0 top-0 h-11 w-11 flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                              >
                                {showConfirmPassword ? <FaEyeSlash size={15} /> : <FaEye size={15} />}
                              </button>
                            </div>
                            {errors.confirmPassword && (
                              <p className="text-xs text-[var(--danger)] mt-1.5 font-medium">{errors.confirmPassword}</p>
                            )}
                          </div>

                          <div>
                            <span className="ks-mono-label block text-[var(--text-secondary)] mb-2">
                              VERIFIKASI KEAMANAN <span className="text-[var(--danger)]">*</span>
                            </span>
                            <TurnstileWidget
                              onVerify={(token) => setRegisterTurnstileToken(token)}
                              resetKey={registerTurnstileResetKey}
                            />
                            {errors.turnstile && (
                              <p className="text-xs text-[var(--danger)] mt-1.5 font-medium">{errors.turnstile}</p>
                            )}
                          </div>

                          <div className="flex items-center gap-3 pt-2">
                            <button
                              type="button"
                              onClick={() => setRegisterStep(1)}
                              className="h-12 px-5 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] font-mono text-xs font-semibold uppercase tracking-[0.12em] transition-colors"
                            >
                              KEMBALI
                            </button>
                            <button
                              type="submit"
                              disabled={loading}
                              className="flex-1 h-12 rounded-[4px] bg-[var(--accent-action)] hover:bg-[var(--accent-primary-hover)] text-[var(--on-primary)] font-mono text-xs font-semibold uppercase tracking-[0.14em] transition-colors flex items-center justify-center gap-2.5 disabled:opacity-50"
                            >
                              {loading ? (
                                <>
                                  <div className="w-4 h-4 border-2 border-[var(--on-primary)] border-t-transparent rounded-full animate-spin" />
                                  <span>MENGIRIM...</span>
                                </>
                              ) : (
                                <>
                                  <span>KIRIM OTP</span>
                                  <FaArrowRight size={12} />
                                </>
                              )}
                            </button>
                          </div>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="step3"
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -10 }}
                          transition={{ duration: 0.2 }}
                          className="space-y-4"
                        >
                          <div>
                            <label htmlFor="reg-otp" className="ks-mono-label block text-[var(--text-secondary)] mb-2">
                              KODE OTP <span className="text-[var(--danger)]">*</span>
                            </label>
                            <input
                              id="reg-otp"
                              type="text"
                              inputMode="numeric"
                              value={registerForm.otp}
                              onChange={(e) => setRegisterForm({ ...registerForm, otp: e.target.value })}
                              placeholder="000000"
                              maxLength="6"
                              className="w-full h-12 px-4 rounded-[4px] bg-[var(--bg-canvas)] border border-[var(--border-card)] text-[var(--text-primary)] font-mono text-lg font-bold text-center tracking-[0.45em] tabular-nums placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-action)] transition-colors"
                              autoFocus
                            />
                            <p className="text-xs text-[var(--text-secondary)] text-center mt-2">
                              Kode 6 digit sudah dikirim ke <strong className="text-[var(--text-primary)]">{pendingUser?.email || registerForm.email}</strong>
                            </p>
                          </div>

                          <div className="p-4 rounded-[4px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex flex-col items-center justify-center gap-2.5 text-center">
                            <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                              <FaRedo className={`text-[var(--accent-text)] ${resendLoading ? 'animate-spin' : ''}`} size={11} />
                              <span>Belum menerima kode di email?</span>
                            </div>

                            {resendCooldown > 0 ? (
                              <div className="w-full">
                                <div className="flex items-center justify-center gap-2 py-2 px-3 rounded-[4px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs">
                                  {isOtpBlocked ? (
                                    <span className="text-[var(--warning)] font-semibold flex items-center gap-1.5">
                                      <FaExclamationTriangle size={12} className="shrink-0" />
                                      <span>Batas 3x tercapai. Tunggu</span>
                                      <strong className="text-[var(--text-primary)] font-mono tabular-nums px-1.5 py-0.5 border border-[var(--border-subtle)] rounded-[2px]">
                                        {formatCountdown(resendCooldown)}
                                      </strong>
                                    </span>
                                  ) : (
                                    <span className="text-[var(--text-secondary)] flex items-center gap-1.5">
                                      <span>Kirim ulang tersedia dalam</span>
                                      <strong className="text-[var(--accent-text)] font-mono tabular-nums px-1.5 py-0.5 border border-[var(--border-subtle)] rounded-[2px]">
                                        {formatCountdown(resendCooldown)}
                                      </strong>
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-[var(--text-muted)] mt-1.5">
                                  {isOtpBlocked
                                    ? 'Jeda keamanan 10 menit aktif untuk melindungi pengiriman email.'
                                    : `Pengiriman ke-${otpAttempts || 1} dari 3 (jeda 30 detik)`}
                                </p>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={handleResendOTP}
                                disabled={resendLoading}
                                className="w-full min-h-[44px] px-4 rounded-[4px] bg-[var(--bg-surface)] hover:border-[var(--accent-action)] border border-[var(--border-card)] text-[var(--accent-text)] font-mono text-xs font-semibold uppercase tracking-[0.1em] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                              >
                                {resendLoading ? (
                                  <>
                                    <div className="w-3.5 h-3.5 border-2 border-[var(--accent-text)] border-t-transparent rounded-full animate-spin" />
                                    <span>MENGIRIM KODE BARU...</span>
                                  </>
                                ) : (
                                  <>
                                    <FaRedo size={11} />
                                    <span>KIRIM ULANG OTP</span>
                                  </>
                                )}
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => setShowAdminVerifyPanel(true)}
                              className="w-full min-h-[44px] px-4 py-2 rounded-[4px] bg-[var(--bg-surface)] hover:border-[var(--warning)] border border-[var(--border-subtle)] text-[var(--warning)] font-mono text-xs font-semibold uppercase tracking-[0.08em] transition-colors flex items-center justify-center gap-2 mt-1 text-center"
                            >
                              <FaInstagram size={13} className="shrink-0" />
                              <span>Tidak ada kode masuk? Verifikasi Admin</span>
                            </button>
                          </div>

                          <div className="flex items-center gap-3 pt-2">
                            <button
                              type="button"
                              onClick={() => setRegisterStep(2)}
                              className="h-12 px-5 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] font-mono text-xs font-semibold uppercase tracking-[0.12em] transition-colors"
                            >
                              KEMBALI
                            </button>
                            <button
                              type="submit"
                              disabled={loading}
                              className="flex-1 h-12 rounded-[4px] bg-[var(--accent-action)] hover:bg-[var(--accent-primary-hover)] text-[var(--on-primary)] font-mono text-xs font-semibold uppercase tracking-[0.14em] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                              {loading ? (
                                <>
                                  <div className="w-4 h-4 border-2 border-[var(--on-primary)] border-t-transparent rounded-full animate-spin" />
                                  <span>VERIFIKASI...</span>
                                </>
                              ) : (
                                <>
                                  <FaCheckCircle size={13} />
                                  <span>DAFTAR & LANJUT</span>
                                </>
                              )}
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="text-center pt-1">
                      <button
                        type="button"
                        onClick={() => handleSwitchAuthMode('quick')}
                        className="inline-flex min-h-[44px] items-center justify-center px-3 text-xs text-[var(--text-secondary)] hover:text-[var(--accent-text)] transition-colors"
                      >
                        Sudah punya akun? <strong className="ml-1 underline underline-offset-4">Login Sekarang</strong>
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
              </>
              )}
            </section>
          </motion.div>

        </div>
      </main>

      <AnimatePresence>
        {showForgotModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14100D]/90">
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-card)] rounded-[4px] p-6 sm:p-8 relative"
            >
              <button
                type="button"
                aria-label="Tutup modal lupa password"
                onClick={() => { setShowForgotModal(false); setForgotSent(false); setForgotError(null); setForgotEmail('') }}
                className="absolute top-4 right-4 w-10 h-10 rounded-[4px] bg-[var(--bg-canvas)] border border-[var(--border-card)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <FaTimes size={14} />
              </button>

              <div className="mb-5 pr-10">
                <span className="ks-mono-label text-[var(--accent-text)] block mb-1">
                  FAN ID RECOVERY
                </span>
                <h3 className="ks-zine-display text-3xl text-[var(--text-primary)]">
                  LUPA PASSWORD
                </h3>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  Reset akses akun fan Kohi Sekai lewat email atau OTP admin.
                </p>
              </div>

              {forgotSent ? (
                <div className="space-y-4 py-2">
                  <div className="p-4 rounded-[4px] bg-[var(--bg-canvas)] border border-[var(--border-card)]">
                    <div className="flex items-center gap-2.5 text-[var(--accent-text)] mb-2">
                      <FaEnvelope size={16} />
                      <h4 className="font-bold text-[var(--text-primary)] text-sm">Email Terkirim</h4>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      Jika email <strong className="text-[var(--text-primary)]">{forgotEmail}</strong> terdaftar, link reset password dikirim dalam beberapa menit. Cek inbox dan folder spam. Berlaku 30 menit.
                    </p>
                  </div>
                  <div className="space-y-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setShowForgotModal(false)
                        setForgotSent(false)
                        setForgotError(null)
                        setForgotEmail('')
                        navigate('/reset-password')
                      }}
                      className="w-full h-11 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--accent-text)] hover:border-[var(--accent-action)] font-mono text-xs font-semibold uppercase tracking-[0.1em] transition-colors flex items-center justify-center gap-2"
                    >
                      <FaKey size={12} />
                      <span>Masukkan Kode OTP Admin</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => { setShowForgotModal(false); setForgotSent(false); setForgotError(null); setForgotEmail('') }}
                      className="w-full h-11 rounded-[4px] bg-[var(--accent-action)] text-[var(--on-primary)] font-mono text-xs font-semibold uppercase tracking-[0.12em] transition-colors"
                    >
                      TUTUP
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleForgotSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="forgot-email" className="ks-mono-label block text-[var(--text-secondary)] mb-2">
                      EMAIL TERDAFTAR
                    </label>
                    <input
                      id="forgot-email"
                      type="email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="nama@email.com"
                      className="w-full h-11 px-3.5 rounded-[4px] bg-[var(--bg-canvas)] border border-[var(--border-card)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-action)] transition-colors"
                      required
                      disabled={forgotLoading}
                    />
                  </div>

                  {forgotError && (
                    <div className="p-3 rounded-[4px] bg-[var(--bg-canvas)] border border-[var(--danger)] text-[var(--danger)] text-xs font-medium">
                      {forgotError}
                    </div>
                  )}

                  <div className="p-3 rounded-[4px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex items-start gap-2.5 text-xs text-[var(--text-secondary)]">
                    <FaEnvelope className="text-[var(--accent-text)] shrink-0 mt-0.5" size={12} />
                    <span>
                      Link reset password dikirim ke email terdaftar via Gmail dan berlaku selama 30 menit.
                    </span>
                  </div>

                  <div className="flex items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => { setShowForgotModal(false); setForgotError(null) }}
                      className="flex-1 h-11 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-mono text-xs font-semibold uppercase tracking-[0.12em] transition-colors"
                      disabled={forgotLoading}
                    >
                      BATAL
                    </button>
                    <button
                      type="submit"
                      disabled={forgotLoading}
                      className="flex-1 h-11 rounded-[4px] bg-[var(--accent-action)] hover:bg-[var(--accent-primary-hover)] text-[var(--on-primary)] font-mono text-xs font-semibold uppercase tracking-[0.12em] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                    >
                      {forgotLoading ? (
                        <>
                          <div className="w-3.5 h-3.5 border-2 border-[var(--on-primary)] border-t-transparent rounded-full animate-spin" />
                          <span>MENGIRIM...</span>
                        </>
                      ) : (
                        <span>KIRIM LINK</span>
                      )}
                    </button>
                  </div>

                  <div className="pt-3 border-t border-[var(--border-subtle)]">
                    <button
                      type="button"
                      onClick={() => {
                        setShowForgotModal(false)
                        navigate('/reset-password')
                      }}
                      className="w-full min-h-[44px] px-3 rounded-[4px] bg-[var(--bg-canvas)] border border-[var(--border-card)] text-[var(--accent-text)] hover:border-[var(--accent-action)] text-xs font-semibold transition-colors flex items-center justify-center gap-2"
                    >
                      <FaKey size={12} />
                      <span>Punya Kode OTP dari Admin? Masukkan di sini →</span>
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default KSLoginPage
