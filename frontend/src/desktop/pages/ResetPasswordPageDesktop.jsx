import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { FaKey, FaEnvelope, FaCheckCircle, FaSpinner, FaArrowLeft, FaShieldAlt } from 'react-icons/fa'
import CoffeePatternBg from '../../components/ui/CoffeePatternBg'
import { kohiToast } from '../../components/ui/KohiToast'
import { useFanAuth } from '../../context/FanAuthContext'
import api from '../../lib/api'
import { supabase } from '../../lib/supabase'

const ResetPasswordPage = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { loginByEmail } = useFanAuth()

  const searchParams = new URLSearchParams(location.search)
  const urlToken = searchParams.get('token')
  const urlType = searchParams.get('type')

  const isSupabaseRecovery = location.hash.includes('type=recovery') || urlType === 'recovery'
  const isEmailTokenReset = urlType === 'email_token' && !!urlToken

  const getInitialTab = () => {
    if (isEmailTokenReset) return 'email_token'
    if (isSupabaseRecovery) return 'email'
    return 'otp'
  }

  const [activeTab, setActiveTab] = useState(getInitialTab)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  const [otpForm, setOtpForm] = useState({ identifier: '', code: '', newPassword: '', confirmPassword: '' })
  const [emailForm, setEmailForm] = useState({ newPassword: '', confirmPassword: '' })
  const [tokenForm, setTokenForm] = useState({ newPassword: '', confirmPassword: '' })

  useEffect(() => {
    if (isEmailTokenReset) { setActiveTab('email_token'); return }
    if (isSupabaseRecovery) { setActiveTab('email') }
    if (supabase) {
      const { data: authListener } = supabase.auth.onAuthStateChange((event) => {
        if (event === 'PASSWORD_RECOVERY') setActiveTab('email')
      })
      return () => { authListener?.subscription?.unsubscribe() }
    }
  }, [isEmailTokenReset, isSupabaseRecovery])

  const handleOtpSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    if (otpForm.newPassword.length < 6) { setError('Password baru minimal terdiri dari 6 karakter.'); return }
    if (otpForm.newPassword !== otpForm.confirmPassword) { setError('Konfirmasi password tidak cocok.'); return }
    setLoading(true)
    try {
      const res = await api.post('/password-reset/verify-otp', {
        identifier: otpForm.identifier.trim(),
        code: otpForm.code.trim(),
        new_password: otpForm.newPassword
      })
      setSuccess(true)
      kohiToast.success(res.data?.message || 'Password Berhasil Diubah!')
      try {
        await loginByEmail(otpForm.identifier.trim())
        navigate('/profile', { replace: true })
      } catch (err) {
        navigate('/login')
      }
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message || 'Gagal mereset password'
      setError(errorMsg)
      kohiToast.error(errorMsg)
    } finally { setLoading(false) }
  }

  const handleEmailSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    if (emailForm.newPassword.length < 6) { setError('Password baru minimal terdiri dari 6 karakter.'); return }
    if (emailForm.newPassword !== emailForm.confirmPassword) { setError('Konfirmasi password tidak cocok.'); return }
    setLoading(true)
    try {
      if (!supabase) throw new Error('Koneksi otentikasi tidak tersedia.')
      const { data: { user } } = await supabase.auth.getUser()
      const { error: updateErr } = await supabase.auth.updateUser({ password: emailForm.newPassword })
      if (updateErr) throw updateErr
      setSuccess(true)
      kohiToast.success('Password Berhasil Diubah!')
      try {
        if (user?.email) {
          await loginByEmail(user.email)
          navigate('/profile', { replace: true })
          return
        }
      } catch (err) {}
      navigate('/login')
    } catch (err) {
      const errorMsg = err.message || 'Gagal mengubah password dari link email.'
      setError(errorMsg)
      kohiToast.error(errorMsg)
    } finally { setLoading(false) }
  }

  const handleTokenSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    if (tokenForm.newPassword.length < 6) { setError('Password baru minimal terdiri dari 6 karakter.'); return }
    if (tokenForm.newPassword !== tokenForm.confirmPassword) { setError('Konfirmasi password tidak cocok.'); return }
    setLoading(true)
    try {
      const res = await api.post('/password-reset/confirm-email', {
        token: urlToken,
        new_password: tokenForm.newPassword
      })
      setSuccess(true)
      kohiToast.success(res.data?.message || 'Password Berhasil Diubah!')
      try {
        if (res.data?.user?.email) {
          await loginByEmail(res.data.user.email)
          navigate('/profile', { replace: true })
          return
        }
      } catch (err) {}
      navigate('/login')
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message || 'Gagal memverifikasi link reset password.'
      setError(errorMsg)
      kohiToast.error(errorMsg)
    } finally { setLoading(false) }
  }

  const inputCls = 'w-full h-11 px-3.5 bg-[var(--bg-canvas)] border border-[var(--border-card)] rounded-[4px] text-base sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-action)] focus:outline-none transition-colors'
  const labelCls = 'ks-mono-label block text-[var(--text-secondary)] mb-2'
  const btnCls = 'w-full h-12 px-4 rounded-[4px] bg-[var(--accent-action)] hover:bg-[var(--accent-primary-hover)] text-[var(--on-primary)] font-mono text-xs font-semibold uppercase tracking-[0.14em] transition-colors flex items-center justify-center gap-2 disabled:opacity-50'

  return (
    <div className="ks-zine min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col justify-center items-center p-4 sm:p-6 relative overflow-x-clip">
      <CoffeePatternBg variant="roast-grid" />

      <div className="relative z-10 max-w-lg w-full bg-[var(--bg-surface)] border border-[var(--border-card)] rounded-[4px] overflow-hidden">
        <div className="bg-[var(--bg-surface-alt)] border-b border-[var(--border-subtle)] p-6 sm:p-8">
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--accent-text)] hover:underline underline-offset-4 mb-5 min-h-[36px]"
          >
            <FaArrowLeft className="text-[10px]" />
            <span>KEMBALI KE LOGIN</span>
          </button>

          <span className="ks-mono-label text-[var(--accent-text)] block mb-1.5">
            FAN ID RECOVERY
          </span>
          <h1 className="ks-zine-display text-3xl sm:text-4xl text-[var(--text-primary)]">
            RESET PASSWORD
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-2 leading-relaxed">
            {isEmailTokenReset
              ? 'Buat password baru untuk akun Kohi Sekai kamu.'
              : 'Pilih metode pemulihan lewat kode OTP admin atau tautan email.'}
          </p>
        </div>

        <div className="p-6 sm:p-8 space-y-5">
          {!isEmailTokenReset && (
            <div className="grid grid-cols-2 p-1 bg-[var(--bg-canvas)] border border-[var(--border-card)] rounded-[4px]">
              <button
                type="button"
                onClick={() => { setActiveTab('otp'); setError(null) }}
                className={`min-h-[44px] px-3 rounded-[2px] font-mono text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors flex items-center justify-center gap-2 ${
                  activeTab === 'otp'
                    ? 'bg-[var(--accent-action)] text-[var(--on-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <FaKey className="text-[10px]" />
                <span>KODE OTP ADMIN</span>
              </button>
              <button
                type="button"
                onClick={() => { setActiveTab('email'); setError(null) }}
                className={`min-h-[44px] px-3 rounded-[2px] font-mono text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors flex items-center justify-center gap-2 ${
                  activeTab === 'email'
                    ? 'bg-[var(--accent-action)] text-[var(--on-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <FaEnvelope className="text-[10px]" />
                <span>LINK EMAIL</span>
              </button>
            </div>
          )}

          {error && (
            <div className="p-3.5 bg-[var(--bg-canvas)] border border-[var(--danger)] text-[var(--danger)] text-xs rounded-[4px] font-medium">
              {error}
            </div>
          )}

          {activeTab === 'otp' && (
            <form onSubmit={handleOtpSubmit} className="space-y-4">
              <div>
                <label htmlFor="reset-identifier" className={labelCls}>
                  EMAIL ATAU ID FAN <span className="text-[var(--danger)]">*</span>
                </label>
                <input
                  id="reset-identifier"
                  type="text"
                  required
                  value={otpForm.identifier}
                  onChange={(e) => setOtpForm({ ...otpForm, identifier: e.target.value })}
                  placeholder="Contoh: kiki@gmail.com atau 0002"
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="reset-otp-code" className={labelCls}>
                  KODE OTP ADMIN <span className="text-[var(--danger)]">*</span>
                </label>
                <input
                  id="reset-otp-code"
                  type="text"
                  required
                  maxLength={8}
                  value={otpForm.code}
                  onChange={(e) => setOtpForm({ ...otpForm, code: e.target.value.replace(/\s/g, '') })}
                  placeholder="000000"
                  className={`${inputCls} font-mono font-bold tracking-[0.4em] text-center tabular-nums uppercase`}
                />
                <span className="text-xs text-[var(--text-muted)] mt-1.5 block">
                  Kode OTP berlaku 15 menit dan diberikan oleh admin.
                </span>
              </div>
              <div>
                <label htmlFor="reset-otp-pass" className={labelCls}>
                  PASSWORD BARU <span className="text-[var(--danger)]">*</span>
                </label>
                <input
                  id="reset-otp-pass"
                  type="password"
                  required
                  minLength={6}
                  value={otpForm.newPassword}
                  onChange={(e) => setOtpForm({ ...otpForm, newPassword: e.target.value })}
                  placeholder="Minimal 6 karakter"
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="reset-otp-confirm" className={labelCls}>
                  KONFIRMASI PASSWORD BARU <span className="text-[var(--danger)]">*</span>
                </label>
                <input
                  id="reset-otp-confirm"
                  type="password"
                  required
                  minLength={6}
                  value={otpForm.confirmPassword}
                  onChange={(e) => setOtpForm({ ...otpForm, confirmPassword: e.target.value })}
                  placeholder="Ulangi password baru"
                  className={inputCls}
                />
              </div>
              <button type="submit" disabled={loading || success} className={btnCls}>
                {loading ? (
                  <><FaSpinner className="animate-spin text-sm" /><span>MEMVERIFIKASI...</span></>
                ) : (
                  <><FaCheckCircle className="text-sm" /><span>RESET PASSWORD</span></>
                )}
              </button>
            </form>
          )}

          {activeTab === 'email' && (
            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-[4px] p-4 text-xs text-[var(--text-secondary)] space-y-1">
                <span className="ks-mono-label text-[var(--accent-text)] block">TAUTAN PEMULIHAN EMAIL</span>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {isSupabaseRecovery
                    ? 'Sesi pemulihan terdeteksi dari email. Masukkan password baru kamu di bawah.'
                    : 'Klik link pemulihan dari email untuk mengaktifkan sesi, lalu isi form di bawah.'}
                </p>
              </div>
              <div>
                <label htmlFor="reset-email-pass" className={labelCls}>
                  PASSWORD BARU <span className="text-[var(--danger)]">*</span>
                </label>
                <input
                  id="reset-email-pass"
                  type="password"
                  required
                  minLength={6}
                  value={emailForm.newPassword}
                  onChange={(e) => setEmailForm({ ...emailForm, newPassword: e.target.value })}
                  placeholder="Minimal 6 karakter"
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="reset-email-confirm" className={labelCls}>
                  KONFIRMASI PASSWORD BARU <span className="text-[var(--danger)]">*</span>
                </label>
                <input
                  id="reset-email-confirm"
                  type="password"
                  required
                  minLength={6}
                  value={emailForm.confirmPassword}
                  onChange={(e) => setEmailForm({ ...emailForm, confirmPassword: e.target.value })}
                  placeholder="Ulangi password baru"
                  className={inputCls}
                />
              </div>
              <button type="submit" disabled={loading || success} className={btnCls}>
                {loading ? (
                  <><FaSpinner className="animate-spin text-sm" /><span>MENYIMPAN...</span></>
                ) : (
                  <><FaCheckCircle className="text-sm" /><span>SIMPAN PASSWORD BARU</span></>
                )}
              </button>
            </form>
          )}

          {activeTab === 'email_token' && (
            <form onSubmit={handleTokenSubmit} className="space-y-4">
              <div className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-[4px] p-4 text-xs text-[var(--text-secondary)] space-y-1">
                <span className="ks-mono-label text-[var(--accent-text)] block">LINK RESET TERVERIFIKASI</span>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  Link reset password dari email kamu sudah terdeteksi. Buat password baru di bawah. Berlaku 30 menit.
                </p>
              </div>
              <div>
                <label htmlFor="reset-token-pass" className={labelCls}>
                  PASSWORD BARU <span className="text-[var(--danger)]">*</span>
                </label>
                <input
                  id="reset-token-pass"
                  type="password"
                  required
                  minLength={6}
                  value={tokenForm.newPassword}
                  onChange={(e) => setTokenForm({ ...tokenForm, newPassword: e.target.value })}
                  placeholder="Minimal 6 karakter"
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="reset-token-confirm" className={labelCls}>
                  KONFIRMASI PASSWORD BARU <span className="text-[var(--danger)]">*</span>
                </label>
                <input
                  id="reset-token-confirm"
                  type="password"
                  required
                  minLength={6}
                  value={tokenForm.confirmPassword}
                  onChange={(e) => setTokenForm({ ...tokenForm, confirmPassword: e.target.value })}
                  placeholder="Ulangi password baru"
                  className={inputCls}
                />
              </div>
              <button type="submit" disabled={loading || success} className={btnCls}>
                {loading ? (
                  <><FaSpinner className="animate-spin text-sm" /><span>MEMPERBARUI...</span></>
                ) : (
                  <><FaCheckCircle className="text-sm" /><span>SIMPAN PASSWORD BARU</span></>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

export default ResetPasswordPage
