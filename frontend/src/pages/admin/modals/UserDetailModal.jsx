import React, { useState } from 'react'
import {
  FaTimes,
  FaUser,
  FaEnvelope,
  FaWhatsapp,
  FaInstagram,
  FaCheckCircle,
  FaClock,
  FaLink,
  FaSpinner
} from 'react-icons/fa'
import api from '../../../lib/api'
import { showToast } from '../../../lib/toast'
import UserSecuritySection from '../components/UserSecuritySection'

const UserDetailModal = ({ isOpen, onClose, user, onRefresh }) => {
  const [verifying, setVerifying] = useState(false)
  const [copyingMagic, setCopyingMagic] = useState(false)
  const [localVerified, setLocalVerified] = useState(user?.is_verified !== false)

  React.useEffect(() => {
    setLocalVerified(user?.is_verified !== false)
  }, [user])

  React.useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  if (!isOpen || !user) return null

  const fanCode = user.fan_code || String(user.fan_id || '').padStart(4, '0')

  const handleVerifyAccount = async () => {
    setVerifying(true)
    try {
      const res = await api.post(`/users/${user.id}/verify`)
      if (res.data?.success) {
        setLocalVerified(true)
        showToast.success(`Akun ${user.nama} berhasil diverifikasi!`)
        onRefresh?.()
      }
    } catch (err) {
      showToast.error(err.response?.data?.error || err.message || 'Gagal memverifikasi akun.')
    } finally {
      setVerifying(false)
    }
  }

  const handleCopyMagicLink = async () => {
    setCopyingMagic(true)
    try {
      const res = await api.post(`/users/${user.id}/magic-link`)
      if (res.data?.magicLink) {
        await navigator.clipboard.writeText(res.data.magicLink)
        setLocalVerified(true)
        showToast.success('Link Magic Login (berlaku 30 hari) disalin! Tinggal kirim via DM.')
        onRefresh?.()
      }
    } catch (err) {
      showToast.error(err.response?.data?.error || err.message || 'Gagal membuat link magic login.')
    } finally {
      setCopyingMagic(false)
    }
  }

  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/85 animate-fade-in"
    >
      <div className="bg-[var(--surface)] border-t sm:border border-[var(--border)] rounded-t-3xl sm:rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto custom-scrollbar text-[var(--text-primary)]">
        <div className="sm:hidden pt-2.5 pb-1 bg-[var(--background)] sticky top-0 z-20 flex justify-center">
          <div className="w-12 h-1.5 rounded-full bg-[var(--border)]" />
        </div>
        <div className="p-4 sm:p-5 border-b border-[var(--border)] flex justify-between items-center bg-[var(--background)] sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full overflow-hidden bg-[var(--border)] border border-[var(--primary)]/40 flex items-center justify-center text-[var(--text-secondary)] shrink-0">
              {user.image_url ? (
                <img
                  src={user.image_url}
                  alt={user.nama}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.onerror = null
                    e.target.style.display = 'none'
                  }}
                />
              ) : (
                <FaUser className="text-base" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-bold text-[var(--text-primary)] tracking-wide">
                  {user.nama}
                </h3>
                <span className="px-2 py-0.5 rounded bg-[var(--primary)]/15 border border-[var(--primary)]/50 text-[var(--primary)] text-[10px] font-mono font-black">
                  ID #{fanCode}
                </span>
                {localVerified ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/40 text-emerald-400 text-[10px] font-bold uppercase">
                    <FaCheckCircle className="text-[9px]" /> Terverifikasi
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/40 text-amber-300 text-[10px] font-bold uppercase">
                    <FaClock className="text-[9px]" /> Pending
                  </span>
                )}
              </div>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Detail Akun Fan & Manajemen Keamanan
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[var(--border)] hover:bg-[var(--primary)]/20 text-[var(--text-secondary)] hover:text-[var(--primary)] flex items-center justify-center transition text-sm"
            title="Tutup Modal"
          >
            <FaTimes />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {!localVerified && (
            <div className="bg-[var(--background)] border border-amber-400/40 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold text-amber-300 block">Akun Menunggu Verifikasi Admin</span>
                <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                  Klik Verifikasi agar fan langsung bisa login otomatis di web tanpa email OTP.
                </p>
              </div>
              <button
                type="button"
                onClick={handleVerifyAccount}
                disabled={verifying}
                className="min-h-[44px] px-4 py-2 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-400 text-xs font-bold transition flex items-center justify-center gap-2 shrink-0 disabled:opacity-50"
              >
                {verifying ? <FaSpinner className="animate-spin" /> : <FaCheckCircle />}
                <span>{verifying ? 'Memverifikasi...' : 'Verifikasi Akun'}</span>
              </button>
            </div>
          )}

          <div className="bg-[var(--background)] border border-[var(--border)] rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-[var(--text-primary)] block">Link Login 1-Klik (Tanpa Kuota Email)</span>
              <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                Salin link untuk dikirim via DM IG jika fan ganti perangkat atau lupa password.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyMagicLink}
              disabled={copyingMagic}
              className="min-h-[44px] px-3.5 py-2 rounded-lg bg-[var(--primary)]/15 hover:bg-[var(--primary)]/25 border border-[var(--primary)]/40 text-[var(--primary)] text-xs font-bold transition flex items-center justify-center gap-2 shrink-0 disabled:opacity-50"
            >
              {copyingMagic ? <FaSpinner className="animate-spin" /> : <FaLink />}
              <span>{copyingMagic ? 'Membuat Link...' : 'Salin Link Magic Login'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-[var(--background)] border border-[var(--border)] rounded-xl p-3">
              <span className="text-[10px] text-[var(--text-secondary)] font-bold uppercase tracking-wider block mb-1">
                Email
              </span>
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)] truncate">
                <FaEnvelope className="text-[var(--primary)] shrink-0 text-[11px]" />
                <span className="truncate">{user.email || '-'}</span>
              </div>
            </div>

            <div className="bg-[var(--background)] border border-[var(--border)] rounded-xl p-3">
              <span className="text-[10px] text-[var(--text-secondary)] font-bold uppercase tracking-wider block mb-1">
                WhatsApp
              </span>
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)] truncate">
                <FaWhatsapp className="text-[var(--primary)] shrink-0 text-[11px]" />
                <span className="truncate">{user.whatsapp || '-'}</span>
              </div>
            </div>

            <div className="bg-[var(--background)] border border-[var(--border)] rounded-xl p-3">
              <span className="text-[10px] text-[var(--text-secondary)] font-bold uppercase tracking-wider block mb-1">
                Instagram
              </span>
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)] truncate">
                <FaInstagram className="text-[var(--accent)] shrink-0 text-[11px]" />
                <span className="truncate">{user.instagram ? `@${user.instagram.replace(/^@/, '')}` : '-'}</span>
              </div>
            </div>
          </div>

          <UserSecuritySection user={user} onActionSuccess={onRefresh} />
        </div>
      </div>
    </div>
  )
}

export default UserDetailModal

