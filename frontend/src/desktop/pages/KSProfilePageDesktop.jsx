import { toPng } from 'html-to-image'
import { groupTitlesByPeriod, sortIndividualTitles, getRankBadgeStyle } from '../../lib/fanTitleUtils'
import DigitalReceipt from '../../components/shop/DigitalReceipt'
import { useState, useEffect, useRef, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import { 
  FaUser, FaEnvelope, FaWhatsapp, FaInstagram, FaSignOutAlt, 
  FaHistory, FaTicketAlt, FaCheck, FaHourglassHalf, FaExternalLinkAlt, 
  FaReceipt, FaCamera, FaSpinner, FaEdit, FaSave, FaTimes, FaShoppingBag,
  FaCheckCircle, FaCopy, FaCalendarAlt, FaQrcode, FaDownload, FaCrown, FaTrophy,
  FaBox, FaTruck, FaStore, FaMapMarkerAlt, FaImage, FaPalette,
  FaLock, FaKey, FaShieldAlt, FaEye, FaEyeSlash, FaUserEdit
} from 'react-icons/fa'
import { useFanAuth } from '../../context/FanAuthContext'

import CoffeePatternBg from '../../components/ui/CoffeePatternBg'
import FooterWithConfig from '../../components/home-v2/FooterWithConfig'
import { kohiToast } from '../../components/ui/KohiToast'
import { webAlert } from '../../lib/webAlert'
import { getAssetPath } from '../../lib/pathUtils'
import api from '../../lib/api'

const KSProfilePage = () => {
  const navigate = useNavigate()
  const { fanUser, isLoggedIn, logout, updateProfile } = useFanAuth()
  
  const [orders, setOrders] = useState([])
  const [merchOrders, setMerchOrders] = useState([])
  const [fanTitles, setFanTitles] = useState([])
  const [showTitlesModal, setShowTitlesModal] = useState(false)
  const [loading, setLoading] = useState(false)
  
  const [members, setMembers] = useState([])
  const [showAvatarPicker, setShowAvatarPicker] = useState(false)
  const [showBannerPicker, setShowBannerPicker] = useState(false)
  const [selectedAvatarOption, setSelectedAvatarOption] = useState('')
  const [selectedBannerOption, setSelectedBannerOption] = useState('')
  const [savingAsset, setSavingAsset] = useState(false)

  const [avatarLoadError, setAvatarLoadError] = useState(false)
  const [bannerLoadError, setBannerLoadError] = useState(false)
  const [customFanBanners, setCustomFanBanners] = useState(null)

  useEffect(() => {
    setAvatarLoadError(false)
  }, [fanUser?.image_url])

  useEffect(() => {
    setBannerLoadError(false)
  }, [fanUser?.banner_url])

  useEffect(() => {
    api.get('/members')
      .then(res => {
        if (res.data?.success && Array.isArray(res.data.data)) {
          setMembers(res.data.data)
        }
      })
      .catch(err => {
        console.error('Failed to load official members for avatar/banner picker:', err)
      })

    api.get('/config')
      .then(res => {
        const raw = res.data?.data?.fan_banner_options
        if (raw === undefined || raw === null || raw === '') return
        const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
        if (Array.isArray(parsed)) {
          setCustomFanBanners(parsed.filter(b => b && b.url))
        }
      })
      .catch(() => {})
  }, [])
  
  const [showProfileModal, setShowProfileModal] = useState(false)
  const [activeTab, setActiveTab] = useState('history')
  const [selectedReceiptOrder, setSelectedReceiptOrder] = useState(null)
  const [orderTypeFilter, setOrderTypeFilter] = useState('po')
  const [copiedId, setCopiedId] = useState(null)
  const [downloadingOrderId, setDownloadingOrderId] = useState(null)
  const [downloadingOrder, setDownloadingOrder] = useState(null)
  const [confirmingMerchOrder, setConfirmingMerchOrder] = useState(null)
  const [confirmingMerchLoading, setConfirmingMerchLoading] = useState(false)
  const receiptDownloadRef = useRef(null)

  const handleConfirmMerchReceived = async () => {
    if (!confirmingMerchOrder) return
    setConfirmingMerchLoading(true)
    try {
      const res = await api.patch(`/merch-orders/${confirmingMerchOrder.id}/confirm-received`)
      if (res.data?.success && res.data?.data) {
        setMerchOrders(prev => prev.map(m => (m.id === confirmingMerchOrder.id ? res.data.data : m)))
        kohiToast.success('Terima kasih! Pesanan merchandise telah dikonfirmasi diterima.')
        setConfirmingMerchOrder(null)
      } else {
        throw new Error(res.data?.error || 'Gagal mengonfirmasi pesanan')
      }
    } catch (err) {
      kohiToast.error(err.response?.data?.error || err.message || 'Gagal mengonfirmasi pesanan')
    } finally {
      setConfirmingMerchLoading(false)
    }
  }

  const groupedTitles = groupTitlesByPeriod(fanTitles)
  const individualTitles = sortIndividualTitles(fanTitles)

  const handleDirectDownload = async (order) => {
    const orderId = order.id || order.order_number
    try {
      setDownloadingOrderId(orderId)
      setDownloadingOrder(order)
      
      await new Promise(resolve => setTimeout(resolve, 280))

      if (receiptDownloadRef.current) {
        const dataUrl = await toPng(receiptDownloadRef.current, {
          quality: 0.95,
          pixelRatio: 2,
          backgroundColor: '#ffffff',
          filter: (node) => !node?.classList?.contains('receipt-actions')
        })
        const link = document.createElement('a')
        const orderNum = order.order_number || order.id?.substring(0, 8) || 'receipt'
        link.download = `Nota-${orderNum}.png`
        link.href = dataUrl
        link.click()
        kohiToast.success('Nota berhasil diunduh!')
      }
    } catch (err) {
      console.error('Failed to download receipt:', err)
      kohiToast.error('Gagal mengunduh nota. Silakan coba lagi.')
    } finally {
      setDownloadingOrderId(null)
      setDownloadingOrder(null)
    }
  }

  const handleCopyOrderNumber = (orderNum) => {
    if (!orderNum) return
    navigator.clipboard.writeText(orderNum)
    setCopiedId(orderNum)
    kohiToast.success('Nomor pesanan disalin!')
    setTimeout(() => setCopiedId(null), 2000)
  }
  
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileForm, setProfileForm] = useState({
    nama: fanUser?.nama || '',
    whatsapp: fanUser?.whatsapp || '',
    instagram: fanUser?.instagram || ''
  })

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    const token = localStorage.getItem('ks_fan_token')
    const saved = localStorage.getItem('ks_fan_user')
    if (!isLoggedIn && !token && !saved) {
      navigate('/login', { replace: true, state: { from: '/profile' } })
    }
  }, [isLoggedIn, navigate])

  const savedLocalUser = useMemo(() => {
    try {
      const s = localStorage.getItem('ks_fan_user')
      return s ? JSON.parse(s) : null
    } catch {
      return null
    }
  }, [])

  const currentUser = fanUser || savedLocalUser

  useEffect(() => {
    const effectiveEmail = currentUser?.email
    const effectiveId = currentUser?.id
    const effectiveWa = currentUser?.whatsapp

    if (effectiveEmail || effectiveId || effectiveWa) {
      setLoading(true)
      const email = effectiveEmail ? encodeURIComponent(effectiveEmail) : ''
      const userId = effectiveId ? `&user_id=${effectiveId}` : ''
      const wa = effectiveWa ? `&whatsapp=${encodeURIComponent(effectiveWa)}` : ''

      Promise.all([
        api.get(`/auth/fan/orders?email=${email}${userId}`).catch(() => ({ data: { success: false } })),
        api.get(`/merch-orders/fan-orders?email=${email}${userId}${wa}`).catch(() => ({ data: { success: false } }))
      ])
        .then(([ticketRes, merchRes]) => {
          if (ticketRes.data?.success) setOrders(ticketRes.data.data || [])
          if (merchRes.data?.success) setMerchOrders(merchRes.data.data || [])
        })
        .catch(err => {
          console.error('Error fetching order history:', err)
        })
        .finally(() => setLoading(false))
    }
  }, [currentUser?.email, currentUser?.id, currentUser?.whatsapp])

  useEffect(() => {
    if (currentUser?.nama || currentUser?.email) {
      api.get(`/leaderboard/fan-titles?name=${encodeURIComponent(currentUser.nama || '')}&email=${encodeURIComponent(currentUser.email || '')}`)
        .then(res => {
          if (res.data?.success) {
            setFanTitles(res.data.data || [])
          }
        })
        .catch(err => console.error('Failed to load fan titles:', err))
    }
  }, [currentUser?.nama, currentUser?.email])

  if (!isLoggedIn && !currentUser) return null

  const handleOpenProfileModal = () => {
    setProfileForm({
      nama: currentUser?.nama || '',
      whatsapp: currentUser?.whatsapp || '',
      instagram: currentUser?.instagram || ''
    })
    setIsEditingProfile(true)
    setShowChangePassword(false)
    setShowProfileModal(true)
  }

  const handleSaveProfile = async () => {
    try {
      setSavingProfile(true)
      const token = localStorage.getItem('ks_fan_token')
      const cleanForm = {
        nama: profileForm.nama.trim(),
        whatsapp: profileForm.whatsapp.replace(/[^0-9+]/g, ''),
        instagram: profileForm.instagram.replace(/^@/, '').trim()
      }
      
      const res = await api.put('/auth/fan/profile', cleanForm, {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      if (res.data?.success) {
        updateProfile(cleanForm)
        setIsEditingProfile(false)
        setShowProfileModal(false)
        kohiToast.success('Profil berhasil diperbarui')
      }
    } catch (err) {
      kohiToast.error(err.response?.data?.error || 'Gagal memperbarui profil')
    } finally {
      setSavingProfile(false)
    }
  }

  const [showChangePassword, setShowChangePassword] = useState(false)
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  })
  const [showCurrentPw, setShowCurrentPw] = useState(false)
  const [showNewPw, setShowNewPw] = useState(false)
  const [showConfirmPw, setShowConfirmPw] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)

  const handleChangePassword = async (e) => {
    e?.preventDefault()
    if (!passwordForm.new_password || passwordForm.new_password.length < 6) {
      kohiToast.error('Password baru minimal harus 6 karakter')
      return
    }
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      kohiToast.error('Konfirmasi password baru tidak cocok')
      return
    }

    setChangingPassword(true)
    try {
      const token = localStorage.getItem('ks_fan_token')
      const res = await api.post('/auth/fan/change-password', {
        current_password: passwordForm.current_password || undefined,
        new_password: passwordForm.new_password,
        confirm_password: passwordForm.confirm_password
      }, {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (res.data?.success) {
        kohiToast.success(res.data.message || 'Password berhasil diperbarui!')
        setPasswordForm({
          current_password: '',
          new_password: '',
          confirm_password: ''
        })
        setShowChangePassword(false)
      } else {
        throw new Error(res.data?.error || 'Gagal mengubah password')
      }
    } catch (err) {
      kohiToast.error(err.response?.data?.error || err.message || 'Gagal mengubah password')
    } finally {
      setChangingPassword(false)
    }
  }

  const handleLogout = async () => {
    const confirmed = await webAlert.confirm({
      title: 'Keluar dari Akun',
      text: 'Apakah Anda yakin ingin keluar dari akun Anda?',
      confirmText: 'Ya, Keluar',
      cancelText: 'Batal',
      isDanger: true
    })
    if (confirmed) {
      logout()
      navigate('/')
    }
  }

  const handleOpenAvatarPicker = () => {
    setSelectedAvatarOption(fanUser?.image_url || '')
    setShowAvatarPicker(true)
  }

  const handleOpenBannerPicker = () => {
    setSelectedBannerOption(fanUser?.banner_url || '')
    setShowBannerPicker(true)
  }

  const avatarOptions = useMemo(() => {
    const list = [
      {
        id: 'opt-initial',
        url: '',
        title: 'Inisial Nama',
        subtitle: 'Default Profil (Huruf Depan)',
        isInitial: true
      },
      {
        id: 'opt-group-avatar',
        url: '/images/members/group.webp',
        title: 'Kohi Sekai',
        subtitle: 'Official Group All Members',
        isGroup: true
      }
    ]

    members.forEach((m) => {
      if (m.member_id === 'group' || (m.nama_panggung || '').toLowerCase().includes('kohi sekai')) {
        return
      }

      if (m.image_url) {
        list.push({
          id: `opt-member-${m.id || m.member_id}-main`,
          url: m.image_url,
          title: m.nama_panggung,
          subtitle: m.tagline || 'Member Kohi Sekai',
          color: m.color
        })
      }

      if (m.shop_image_url && m.shop_image_url !== m.image_url) {
        list.push({
          id: `opt-member-${m.id || m.member_id}-shop`,
          url: m.shop_image_url,
          title: `${m.nama_panggung} (2-Shot)`,
          subtitle: 'Foto Edisi Shop',
          color: m.color
        })
      }
    })

    return list
  }, [members])

  const bannerOptions = useMemo(() => {
    const defaultBanners = [
      {
        id: 'opt-banner-default-espresso',
        url: '/images/banners/default-espresso.svg',
        title: 'Espresso Minimalist',
        subtitle: 'Default Kohi Sekai'
      },
      {
        id: 'opt-banner-default-logo',
        url: '/images/banners/default-logo.svg',
        title: 'Kohi Sekai Official Logo',
        subtitle: 'Logo Resmi Website'
      },
      {
        id: 'opt-banner-default-crema',
        url: '/images/banners/default-crema.svg',
        title: 'Warm Crema Roast',
        subtitle: 'Default Kohi Sekai'
      }
    ]

    const list = Array.isArray(customFanBanners)
      ? customFanBanners.map((b, idx) => ({
          id: b.id || `opt-banner-custom-${idx}`,
          url: b.url,
          title: b.title || `Banner Resmi ${idx + 1}`,
          subtitle: 'Banner Resmi Kohi Sekai',
          isUploadedLandscape: true
        }))
      : defaultBanners

    members.forEach((m) => {
      if (m.member_id === 'group' || (m.nama_panggung || '').toLowerCase().includes('kohi sekai')) {
        return
      }
      if (m.banner_image_url) {
        list.push({
          id: `opt-banner-member-${m.id || m.member_id}`,
          url: m.banner_image_url,
          title: m.nama_panggung,
          subtitle: 'Banner Resmi (16:9)',
          isUploadedLandscape: true,
          color: m.color
        })
      }
    })

    return list
  }, [members, customFanBanners])

  const handleSaveAvatar = async (forcedUrl) => {
    const urlToSave = forcedUrl !== undefined ? forcedUrl : selectedAvatarOption
    try {
      setSavingAsset(true)
      const token = localStorage.getItem('ks_fan_token')
      const res = await api.put('/auth/fan/profile', {
        image_url: urlToSave || null,
        email: fanUser?.email
      }, {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (res.data?.success) {
        updateProfile({ image_url: urlToSave || null })
        setAvatarLoadError(false)
        setShowAvatarPicker(false)
        kohiToast.success('Foto profil berhasil diperbarui!')
      } else {
        throw new Error(res.data?.error || 'Gagal menyimpan foto profil')
      }
    } catch (err) {
      console.error('Failed to update avatar:', err)
      kohiToast.error(err.response?.data?.error || err.message || 'Gagal memperbarui foto profil')
    } finally {
      setSavingAsset(false)
    }
  }

  const handleSaveBanner = async (forcedUrl) => {
    const urlToSave = forcedUrl !== undefined ? forcedUrl : selectedBannerOption
    try {
      setSavingAsset(true)
      const token = localStorage.getItem('ks_fan_token')
      const res = await api.put('/auth/fan/profile', {
        banner_url: urlToSave || null,
        email: fanUser?.email
      }, {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (res.data?.success) {
        updateProfile({ banner_url: urlToSave || null })
        setBannerLoadError(false)
        setShowBannerPicker(false)
        kohiToast.success('Cover banner berhasil diperbarui!')
      } else {
        throw new Error(res.data?.error || 'Gagal menyimpan cover banner')
      }
    } catch (err) {
      console.error('Failed to update banner:', err)
      kohiToast.error(err.response?.data?.error || err.message || 'Gagal memperbarui cover banner')
    } finally {
      setSavingAsset(false)
    }
  }

  const renderProfileModal = () => {
    if (!showProfileModal) return null

    const profileBodyContent = (
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-3 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] p-3.5 sm:p-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[4px] bg-[var(--accent-action)] font-display text-2xl font-extrabold text-[var(--on-primary)]">
              {currentUser?.image_url && !avatarLoadError ? (
                <img
                  src={getAssetPath(currentUser.image_url)}
                  alt="Avatar"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{currentUser?.nama?.charAt(0) || 'K'}</span>
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate font-display text-xl font-extrabold uppercase text-[var(--text-primary)]">
                {currentUser?.nama || 'Fan'}
              </p>
              <div className="mt-0.5 flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                  ID: {currentUser?.fan_id ? String(currentUser.fan_id).padStart(4, '0') : (currentUser?.id?.split('-')[1] || currentUser?.id?.substring(0, 8) || 'Member')}
                </span>
                <span className="inline-flex items-center gap-1 rounded-[2px] border border-[var(--success-border)] bg-[var(--success-bg)] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--success)]">
                  <FaCheck size={8} aria-hidden="true" /> Terverifikasi
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="ks-mono-label flex items-center gap-2 text-[var(--text-secondary)]">
              <FaUser className="text-[var(--accent-text)]" size={11} aria-hidden="true" />
              <span>Nama Lengkap</span>
            </label>
            <input
              type="text"
              value={profileForm.nama}
              onChange={(e) => setProfileForm({ ...profileForm, nama: e.target.value })}
              placeholder="Masukkan nama lengkap Anda"
              className="min-h-[44px] w-full rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-base font-medium text-[var(--text-primary)] outline-none transition-colors focus:border-[var(--accent-action)] sm:text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="ks-mono-label flex items-center justify-between text-[var(--text-secondary)]">
              <span className="flex items-center gap-2">
                <FaEnvelope className="text-[var(--accent-text)]" size={11} aria-hidden="true" />
                <span>Email Akun</span>
              </span>
              <span className="text-[10px] lowercase font-normal text-[var(--text-muted)]">
                (tidak dapat diubah)
              </span>
            </label>
            <div
              className="min-h-[44px] cursor-not-allowed truncate rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] px-3.5 py-2.5 text-sm font-medium text-[var(--text-muted)]"
              title="Email akun terdaftar tidak dapat diubah"
            >
              {currentUser?.email || '-'}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="ks-mono-label flex items-center gap-2 text-[var(--text-secondary)]">
              <FaWhatsapp className="text-[var(--accent-text)]" size={11} aria-hidden="true" />
              <span>Nomor WhatsApp</span>
            </label>
            <input
              type="tel"
              value={profileForm.whatsapp}
              onChange={(e) => setProfileForm({ ...profileForm, whatsapp: e.target.value })}
              placeholder="Contoh: 081234567890"
              className="min-h-[44px] w-full rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-base font-medium text-[var(--text-primary)] outline-none transition-colors focus:border-[var(--accent-action)] sm:text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="ks-mono-label flex items-center gap-2 text-[var(--text-secondary)]">
              <FaInstagram className="text-[var(--accent-text)]" size={11} aria-hidden="true" />
              <span>Username Instagram</span>
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[var(--text-muted)]">@</span>
              <input
                type="text"
                value={profileForm.instagram}
                onChange={(e) => setProfileForm({ ...profileForm, instagram: e.target.value.replace(/^@/, '') })}
                placeholder="username_instagram"
                className="min-h-[44px] w-full rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] py-2.5 pl-8 pr-3.5 text-base font-medium text-[var(--text-primary)] outline-none transition-colors focus:border-[var(--accent-action)] sm:text-sm"
              />
            </div>
          </div>
        </div>

        <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex items-center justify-between">
            <label className="ks-mono-label flex items-center gap-2 text-[var(--text-secondary)]">
              <FaShieldAlt className="text-[var(--accent-text)]" size={11} aria-hidden="true" />
              <span>Keamanan &amp; Password</span>
            </label>
            {!showChangePassword ? (
              <button
                type="button"
                onClick={() => setShowChangePassword(true)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent-text)] transition-opacity hover:opacity-80"
              >
                <FaKey size={11} aria-hidden="true" /> Ubah Password
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setShowChangePassword(false)
                  setPasswordForm({ current_password: '', new_password: '', confirm_password: '' })
                }}
                className="inline-flex items-center gap-1 text-xs font-bold text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
              >
                <FaTimes size={11} aria-hidden="true" /> Tutup Form Password
              </button>
            )}
          </div>

          {!showChangePassword ? (
            <div className="flex items-center justify-between gap-3 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] text-[var(--accent-text)]">
                  <FaLock size={12} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <span className="block text-xs font-bold tracking-wider text-[var(--text-primary)]">
                    ••••••••••••
                  </span>
                  <span className="block truncate text-[11px] text-[var(--text-muted)]">
                    Bisa diperbarui kapan saja
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowChangePassword(true)}
                className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] px-3 text-xs font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-action)] hover:text-[var(--accent-text)]"
              >
                <FaKey size={10} className="text-[var(--accent-text)]" aria-hidden="true" />
                <span>Ganti Password</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleChangePassword} className="space-y-3 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] p-4">
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Atur password pribadi Anda untuk login berikutnya. Password minimal 6 karakter.
              </p>

              <div className="space-y-1">
                <label className="ks-mono-label block text-[10px] text-[var(--text-secondary)]">
                  Password Saat Ini <span className="font-normal text-[var(--text-muted)]">(Opsional)</span>
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPw ? 'text' : 'password'}
                    value={passwordForm.current_password}
                    onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })}
                    placeholder="Masukkan password saat ini (jika ada)"
                    className="min-h-[42px] w-full rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-2.5 pr-9 text-base font-medium text-[var(--text-primary)] outline-none focus:border-[var(--accent-action)] sm:text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPw(!showCurrentPw)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    {showCurrentPw ? <FaEyeSlash size={12} /> : <FaEye size={12} />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="ks-mono-label block text-[10px] text-[var(--text-secondary)]">
                  Password Baru *
                </label>
                <div className="relative">
                  <input
                    type={showNewPw ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={passwordForm.new_password}
                    onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
                    placeholder="Minimal 6 karakter"
                    className="min-h-[42px] w-full rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-2.5 pr-9 text-base font-medium text-[var(--text-primary)] outline-none focus:border-[var(--accent-action)] sm:text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPw(!showNewPw)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    {showNewPw ? <FaEyeSlash size={12} /> : <FaEye size={12} />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="ks-mono-label block text-[10px] text-[var(--text-secondary)]">
                  Ulangi Password Baru *
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPw ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={passwordForm.confirm_password}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })}
                    placeholder="Ketik ulang password baru"
                    className="min-h-[42px] w-full rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-2.5 pr-9 text-base font-medium text-[var(--text-primary)] outline-none focus:border-[var(--accent-action)] sm:text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPw(!showConfirmPw)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    {showConfirmPw ? <FaEyeSlash size={12} /> : <FaEye size={12} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowChangePassword(false)}
                  className="ks-zine-btn ks-zine-btn-outline min-h-[40px] px-4 text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={changingPassword}
                  className="ks-zine-btn ks-zine-btn-solid min-h-[40px] px-4 text-xs"
                >
                  {changingPassword ? <FaSpinner className="animate-spin" /> : <FaSave />}
                  <span>Simpan Password</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    )

    return (
      <>
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setShowProfileModal(false) }}
          className="hidden md:flex fixed inset-0 z-50 items-center justify-center bg-[#14100D]/85 p-6"
        >
          <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-[6px] border border-[var(--border-card)] bg-[var(--bg-surface)] text-[var(--text-primary)]">
            <div className="flex shrink-0 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--accent-text)]">
                  <FaUserEdit size={16} aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
                    Informasi Pribadi &amp; Profil
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Kelola data identitas dan kontak akun fan Anda
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                aria-label="Tutup modal informasi pribadi"
                className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                <FaTimes size={13} />
              </button>
            </div>

            <div className="custom-scrollbar flex-1 overflow-y-auto p-6">
              {profileBodyContent}
            </div>

            <div className="flex shrink-0 items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-4">
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className="ks-zine-btn ks-zine-btn-outline"
              >
                Tutup
              </button>
              <button
                type="button"
                disabled={savingProfile}
                onClick={handleSaveProfile}
                className="ks-zine-btn ks-zine-btn-solid disabled:opacity-50"
              >
                {savingProfile ? <FaSpinner className="animate-spin" /> : <FaSave />}
                <span>Simpan Perubahan</span>
              </button>
            </div>
          </div>
        </div>

        <div
          onClick={(e) => { if (e.target === e.currentTarget) setShowProfileModal(false) }}
          className="md:hidden fixed inset-0 z-50 flex flex-col justify-end bg-[#14100D]/85"
        >
          <div className="flex max-h-[92vh] flex-col overflow-hidden rounded-t-[12px] border-t border-[var(--border-card)] bg-[var(--bg-surface)] text-[var(--text-primary)]">
            <div className="mx-auto my-3 h-1 w-10 shrink-0 rounded-[2px] bg-[var(--border-strong)]" />

            <div className="flex shrink-0 items-center justify-between border-b border-[var(--border-subtle)] px-5 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--accent-text)]">
                  <FaUserEdit size={14} aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
                    Informasi Pribadi
                  </h3>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Perbarui profil &amp; nomor kontak
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                aria-label="Tutup modal informasi pribadi"
                className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
              >
                <FaTimes size={12} />
              </button>
            </div>

            <div className="custom-scrollbar flex-1 overflow-y-auto p-5">
              {profileBodyContent}
            </div>

            <div className="sticky bottom-0 flex shrink-0 items-center gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className="ks-zine-btn ks-zine-btn-outline flex-1"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={savingProfile}
                onClick={handleSaveProfile}
                className="ks-zine-btn ks-zine-btn-solid flex-1 disabled:opacity-50"
              >
                {savingProfile ? <FaSpinner className="animate-spin" /> : <FaSave />}
                <span>Simpan</span>
              </button>
            </div>
          </div>
        </div>
      </>
    )
  }

  const renderOrderHistory = () => {
    const poCount = orders.filter(o => !(o.is_ots || o.order_number?.startsWith('KS-OTS'))).length
    const otsCount = orders.filter(o => (o.is_ots || o.order_number?.startsWith('KS-OTS'))).length

    const filteredOrders = orders.filter(order => {
      const isOts = order.is_ots || order.order_number?.startsWith('KS-OTS')
      if (orderTypeFilter === 'ots') return isOts
      if (orderTypeFilter === 'po') return !isOts
      return true
    })

    return (
      <div className="flex h-full flex-col overflow-hidden rounded-[6px] border border-[var(--border-card)] bg-[var(--bg-surface)]">
        <div className="flex flex-col gap-4 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="ks-zine-display flex items-center gap-2.5 text-2xl text-[var(--text-primary)] sm:text-3xl">
              <FaHistory className="text-[var(--accent-text)]" size={20} aria-hidden="true" />
              <span>Riwayat Pesanan</span>
            </h2>
          </div>

          <div className="grid w-full grid-cols-3 gap-1 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] p-1">
            <button
              type="button"
              onClick={() => setOrderTypeFilter('po')}
              className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-[2px] px-2 text-xs font-bold uppercase tracking-[0.06em] transition-colors sm:px-3 ${
                orderTypeFilter === 'po'
                  ? 'bg-[var(--accent-action)] text-[var(--on-primary)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'
              }`}
            >
              <span>PO</span>
              <span className="font-mono text-[11px] tabular-nums opacity-85">({poCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setOrderTypeFilter('ots')}
              className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-[2px] px-2 text-xs font-bold uppercase tracking-[0.06em] transition-colors sm:px-3 ${
                orderTypeFilter === 'ots'
                  ? 'bg-[var(--accent-action)] text-[var(--on-primary)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'
              }`}
            >
              <span>OTS</span>
              <span className="font-mono text-[11px] tabular-nums opacity-85">({otsCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setOrderTypeFilter('merch')}
              className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-[2px] px-2 text-xs font-bold uppercase tracking-[0.06em] transition-colors sm:px-3 ${
                orderTypeFilter === 'merch'
                  ? 'bg-[var(--accent-action)] text-[var(--on-primary)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'
              }`}
            >
              <span className="sm:hidden">Merch</span>
              <span className="hidden sm:inline">Merchandise</span>
              <span className="font-mono text-[11px] tabular-nums opacity-85">({merchOrders.length})</span>
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-4 p-4 sm:p-6">
          {loading ? (
            <div className="space-y-3" role="status" aria-live="polite" aria-label="Memuat riwayat pesanan">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
                    <div className="space-y-1.5">
                      <div className="h-3.5 w-32 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                      <div className="h-3 w-24 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                    </div>
                    <div className="h-6 w-20 rounded-[4px] bg-[var(--bg-surface)] motion-safe:animate-pulse" />
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <div className="h-4 w-44 rounded-[2px] bg-[var(--bg-surface)] motion-safe:animate-pulse" />
                    <div className="h-9 w-28 rounded-[4px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          ) : orderTypeFilter === 'merch' ? (
            merchOrders.length === 0 ? (
              <div className="flex min-h-[280px] flex-col items-center justify-center px-4 py-8 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--accent-text)]">
                  <FaBox className="text-2xl" aria-hidden="true" />
                </div>
                <h3 className="ks-zine-display text-2xl text-[var(--text-primary)]">
                  Belum Ada Pesanan Merchandise
                </h3>
                <p className="mt-2 mb-6 max-w-sm text-xs leading-relaxed text-[var(--text-secondary)]">
                  Kamu belum memiliki transaksi pemesanan merchandise. Kunjungi katalog Official Merch untuk mengoleksi item Kohi Sekai!
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/shop')}
                  className="ks-zine-btn ks-zine-btn-solid uppercase tracking-[0.06em]"
                >
                  Lihat Official Merch →
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {merchOrders.map((ord, idx) => {
                  const isCompleted = ord.status === 'completed'
                  const isShipped = ord.status === 'shipped'
                  const isPacking = ord.status === 'packing'
                  const isPaid = ord.status === 'paid' || ord.status === 'checked'
                  const isPending = ord.status === 'pending'
                  const isCancelled = ord.status === 'cancelled'
                  const isShipping = ord.delivery_method === 'shipping'
                  const canUserConfirm = isShipped || (!isShipping && (isPaid || isPacking || isShipped))

                  const statusLabel = isCompleted
                    ? 'Selesai / Diterima'
                    : isShipped
                    ? 'Sudah Dikirim'
                    : isPacking
                    ? 'Dikemas'
                    : isPaid
                    ? 'Lunas'
                    : isPending
                    ? 'Menunggu Verifikasi'
                    : 'Dibatalkan'

                  const statusBadgeClass = (isCompleted || isPaid)
                    ? 'border-[var(--success-border)] bg-[var(--success-bg)] text-[var(--success)]'
                    : (isShipped || isPacking || isPending)
                    ? 'border-[var(--warning-border)] bg-[var(--warning-bg)] text-[var(--warning)]'
                    : 'border-[var(--danger-border)] bg-[var(--danger-bg)] text-[var(--danger)]'

                  return (
                    <div
                      key={ord.id || idx}
                      className="space-y-3 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] p-4 sm:p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--border-card)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                            <FaBox size={9} aria-hidden="true" /> Merchandise
                          </span>
                          <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--border-card)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                            {isShipping ? <FaTruck size={9} aria-hidden="true" /> : <FaStore size={9} aria-hidden="true" />}
                            {isShipping ? 'Dikirim' : 'Ambil di Event'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyOrderNumber(ord.order_number)}
                            className="inline-flex items-center gap-1.5 rounded-[2px] px-2 py-0.5 font-mono text-xs font-bold tabular-nums text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--accent-text)]"
                            title="Klik untuk salin"
                          >
                            <span>#{ord.order_number}</span>
                            <FaCopy size={11} className={copiedId === ord.order_number ? 'text-[var(--accent-text)]' : 'opacity-45'} />
                          </button>
                        </div>

                        <span className={`inline-flex items-center gap-1.5 rounded-[2px] border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${statusBadgeClass}`}>
                          {statusLabel}
                        </span>
                      </div>

                      <div className="space-y-2 py-1">
                        {(ord.merch_order_items || []).map((it, i) => (
                          <div key={i} className="flex items-start justify-between gap-3 text-xs">
                            <span className="min-w-0 flex-1 font-bold leading-snug text-[var(--text-primary)]">
                              {it.quantity}x {it.item_name} {it.size ? `(${it.size})` : ''}
                            </span>
                            <span className="shrink-0 whitespace-nowrap font-mono tabular-nums text-[var(--text-secondary)]">
                              Rp {((it.harga || 0) * (it.quantity || 1)).toLocaleString('id-ID')}
                            </span>
                          </div>
                        ))}
                      </div>

                      {isShipping && ord.shipping_address && (
                        <div className="space-y-1 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs text-[var(--text-secondary)]">
                          <div className="flex items-center gap-1.5 font-bold text-[var(--text-primary)]">
                            <FaMapMarkerAlt size={11} className="shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                            <span>Alamat Pengiriman:</span>
                          </div>
                          <p className="leading-relaxed">
                            {ord.shipping_address}
                            {ord.shipping_city ? `, ${ord.shipping_city}` : ''}
                            {ord.shipping_postal_code ? ` (${ord.shipping_postal_code})` : ''}
                          </p>
                        </div>
                      )}

                      {(ord.shipping_courier || ord.tracking_number) && (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
                          <div className="space-y-0.5">
                            <span className="ks-mono-label block text-[10px] text-[var(--text-muted)]">
                              Info Pengiriman / Resi
                            </span>
                            <p className="font-bold text-[var(--text-primary)]">
                              {ord.shipping_courier ? `${ord.shipping_courier}` : 'Ekspedisi'}
                              {ord.tracking_number ? ` — ${ord.tracking_number}` : ''}
                            </p>
                          </div>
                          {ord.tracking_number && (
                            <button
                              type="button"
                              onClick={() => handleCopyOrderNumber(ord.tracking_number)}
                              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] px-3 text-xs font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-action)]"
                            >
                              <FaCopy size={10} className="text-[var(--accent-text)]" />
                              <span>{copiedId === ord.tracking_number ? 'Disalin' : 'Salin Resi'}</span>
                            </button>
                          )}
                        </div>
                      )}

                      {ord.catatan && (
                        <p className="break-words rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-xs text-[var(--text-secondary)] [overflow-wrap:anywhere]">
                          <strong className="text-[var(--text-primary)]">Catatan:</strong> {ord.catatan}
                        </p>
                      )}

                      {isCompleted && ord.confirmed_by && (
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--success)]">
                          <FaCheckCircle size={11} aria-hidden="true" />
                          <span>
                            {ord.confirmed_by === 'admin'
                              ? 'Pesanan diselesaikan oleh Admin'
                              : 'Barang dikonfirmasi telah diterima oleh Kamu'}
                          </span>
                        </p>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3">
                        <div>
                          <span className="ks-mono-label block text-[10px] text-[var(--text-muted)]">
                            Total Pembayaran
                          </span>
                          <span className="font-display text-2xl font-extrabold tabular-nums text-[var(--accent-text)]">
                            Rp {(ord.total_harga || 0).toLocaleString('id-ID')}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          {ord.payment_proof_url && (
                            <a
                              href={ord.payment_proof_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-bold text-[var(--accent-text)] hover:underline"
                            >
                              <FaReceipt size={11} aria-hidden="true" /> Bukti Bayar
                            </a>
                          )}
                          {(isCompleted || isPaid || isPacking || isShipped) ? (
                            <button
                              type="button"
                              onClick={() => handleDirectDownload(ord)}
                              disabled={downloadingOrderId === (ord.id || ord.order_number)}
                              className="ks-zine-btn ks-zine-btn-solid text-xs uppercase tracking-[0.06em] disabled:opacity-60"
                            >
                              {downloadingOrderId === (ord.id || ord.order_number) ? (
                                <>
                                  <FaSpinner className="animate-spin text-xs" />
                                  <span>Mengunduh Nota...</span>
                                </>
                              ) : (
                                <>
                                  <FaDownload size={12} aria-hidden="true" />
                                  <span>Unduh Nota</span>
                                </>
                              )}
                            </button>
                          ) : !isCancelled ? (
                            <span className="inline-block rounded-[4px] border border-[var(--warning-border)] bg-[var(--warning-bg)] px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--warning)]">
                              Menunggu Verifikasi Admin
                            </span>
                          ) : null}
                          {canUserConfirm && !isCancelled && (
                            <button
                              type="button"
                              onClick={() => setConfirmingMerchOrder(ord)}
                              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] bg-[var(--success)] px-4 text-xs font-bold uppercase tracking-[0.06em] text-white transition-opacity hover:opacity-90"
                            >
                              <FaCheck size={11} aria-hidden="true" />
                              <span>Konfirmasi Barang Sampai</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )
          ) : filteredOrders.length === 0 ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center px-4 py-8 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--accent-text)]">
                <FaShoppingBag className="text-2xl" aria-hidden="true" />
              </div>
              <h3 className="ks-zine-display text-2xl text-[var(--text-primary)]">
                {orderTypeFilter === 'ots' ? 'Belum Ada Pesanan OTS' : orderTypeFilter === 'po' ? 'Belum Ada Pesanan PO' : 'Belum Ada Riwayat Pesanan'}
              </h3>
              <p className="mt-2 mb-6 max-w-sm text-xs leading-relaxed text-[var(--text-secondary)]">
                {orderTypeFilter === 'ots'
                  ? 'Kamu belum memiliki transaksi tiket OTS dengan akun ini.'
                  : 'Mari dukung oshi kamu dengan memesan tiket Cheki atau merchandise eksklusif!'}
              </p>
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="ks-zine-btn ks-zine-btn-solid uppercase tracking-[0.06em]"
              >
                Kunjungi Kalender Shop →
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order, idx) => {
                const isOts = order.is_ots || order.order_number?.startsWith('KS-OTS')
                const isCompleted = order.status === 'completed'
                const isPaid = order.status === 'paid' || order.status === 'checked' || order.status === 'approved'
                const isPending = order.status === 'pending'
                const canDownload = isPaid || isCompleted

                const displayOrderNumber = order.order_number || (order.id ? `#${order.id.substring(0, 8).toUpperCase()}` : `#ORD-${idx + 1}`)
                const totalItemCount = order.order_items?.reduce((sum, it) => sum + (it.quantity || 1), 0) || 1
                const isCurrentlyDownloading = downloadingOrderId === (order.id || order.order_number)

                return (
                  <div
                    key={order.id || idx}
                    className="rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3.5">
                      <div className="flex flex-wrap items-center gap-2">
                        {isOts ? (
                          <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--border-card)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                            <FaQrcode size={9} aria-hidden="true" /> OTS
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--border-card)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                            <FaTicketAlt size={9} aria-hidden="true" /> PO
                          </span>
                        )}
                        {isOts && (order.created_by === 'admin' || !order.created_by) ? (
                          <span className="inline-flex items-center gap-1 rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                            Admin Input
                          </span>
                        ) : null}
                        {isOts && order.created_by === 'customer' ? (
                          <span className="inline-flex items-center gap-1 rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                            Order Sendiri
                          </span>
                        ) : null}

                        <button
                          type="button"
                          onClick={() => handleCopyOrderNumber(displayOrderNumber.replace('#', ''))}
                          className="inline-flex items-center gap-1.5 rounded-[2px] px-2 py-0.5 font-mono text-xs font-bold tabular-nums text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--accent-text)]"
                          title="Klik untuk salin nomor pesanan"
                        >
                          <span>{displayOrderNumber}</span>
                          <FaCopy size={11} className={copiedId === displayOrderNumber.replace('#', '') ? 'text-[var(--accent-text)]' : 'opacity-45'} />
                        </button>
                      </div>

                      <div>
                        {isCompleted ? (
                          <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--success-border)] bg-[var(--success-bg)] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--success)]">
                            <FaCheck size={10} aria-hidden="true" /> Selesai
                          </span>
                        ) : isPaid ? (
                          <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--success-border)] bg-[var(--success-bg)] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--success)]">
                            <FaCheckCircle size={10} aria-hidden="true" /> Paid
                          </span>
                        ) : isPending ? (
                          <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--warning-border)] bg-[var(--warning-bg)] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--warning)]">
                            <FaHourglassHalf size={10} aria-hidden="true" /> Pending
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--danger-border)] bg-[var(--danger-bg)] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--danger)]">
                            <FaTimes size={10} aria-hidden="true" /> Dibatalkan
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="space-y-3 py-3.5">
                      <div>
                        <div className="mb-1 flex flex-wrap items-center gap-2 font-mono text-xs text-[var(--text-muted)]">
                          <FaCalendarAlt size={11} className="text-[var(--accent-text)]" aria-hidden="true" />
                          <span>
                            {order.events
                              ? `${order.events.tanggal || ''} ${order.events.bulan || ''} ${order.events.tahun || ''}`.trim() || new Date(order.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
                              : new Date(order.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{order.events?.lokasi || 'Kohi Stage'}</span>
                        </div>

                        <h3 className="ks-zine-display text-2xl text-[var(--text-primary)]">
                          {order.events ? order.events.nama : (order.merchandise ? order.merchandise.nama : 'Event Kohi Sekai')}
                        </h3>
                      </div>

                      <div className="space-y-2 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
                        <div className="flex items-center justify-between font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--text-muted)]">
                          <span>Rincian Tiket &amp; Sesi</span>
                          <span className="tabular-nums text-[var(--accent-text)]">{totalItemCount} Tiket</span>
                        </div>

                        {order.order_items && order.order_items.length > 0 ? (
                          <div className="divide-y divide-[var(--border-subtle)]">
                            {order.order_items.map((it, iIdx) => (
                              <div key={iIdx} className="flex items-start justify-between gap-3 py-1.5 text-xs first:pt-0 last:pb-0">
                                <span className="flex min-w-0 flex-1 items-start gap-2 font-bold leading-snug text-[var(--text-primary)]">
                                  <span className="mt-0.5 shrink-0 rounded-[2px] border border-[var(--border-card)] bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums text-[var(--accent-text)]">
                                    {it.quantity}x
                                  </span>
                                  <span className="min-w-0 break-words">{it.item_name}</span>
                                </span>
                                <span className="shrink-0 whitespace-nowrap font-mono font-semibold tabular-nums text-[var(--text-secondary)]">
                                  Rp {((it.price || 0) * (it.quantity || 1)).toLocaleString('id-ID')}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="flex items-start justify-between gap-3 text-xs">
                            <span className="flex min-w-0 flex-1 items-center gap-1.5 font-bold text-[var(--text-primary)]">
                              <FaUser className="shrink-0 text-[var(--accent-text)]" size={10} aria-hidden="true" />
                              <span className="truncate">{order.members?.nama_panggung ? `2-Shot with ${order.members.nama_panggung}` : 'Tiket Cheki'}</span>
                            </span>
                            <span className="shrink-0 whitespace-nowrap font-mono font-semibold tabular-nums text-[var(--text-secondary)]">
                              Rp {(order.total_harga || 0).toLocaleString('id-ID')}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col justify-between gap-3 border-t border-dashed border-[var(--border-card)] pt-3.5 sm:flex-row sm:items-center">
                      <div>
                        <span className="ks-mono-label block text-[10px] text-[var(--text-muted)]">
                          Total Pembayaran
                        </span>
                        <span className="font-display text-2xl font-extrabold tabular-nums text-[var(--accent-text)]">
                          Rp {(order.total_harga || 0).toLocaleString('id-ID')}
                        </span>
                      </div>

                      <div>
                        {canDownload ? (
                          <button
                            type="button"
                            onClick={() => handleDirectDownload(order)}
                            disabled={isCurrentlyDownloading}
                            className="ks-zine-btn ks-zine-btn-solid w-full text-xs uppercase tracking-[0.06em] disabled:opacity-60 sm:w-auto"
                          >
                            {isCurrentlyDownloading ? (
                              <>
                                <FaSpinner className="animate-spin" size={13} />
                                <span>Mengunduh Nota...</span>
                              </>
                            ) : (
                              <>
                                <FaDownload size={12} aria-hidden="true" />
                                <span>Unduh Nota</span>
                              </>
                            )}
                          </button>
                        ) : (
                          <span className="inline-block rounded-[4px] border border-[var(--warning-border)] bg-[var(--warning-bg)] px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--warning)]">
                            Menunggu Verifikasi Admin
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="ks-zine relative flex min-h-screen flex-col overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)] pb-24 md:pb-0">
      <CoffeePatternBg variant="roast-grid" watermarkText="FAN SPACE" />

      <main className="relative z-10 mx-auto w-full max-w-[1380px] flex-1 px-4 pb-12 pt-6 md:px-6 lg:px-10 lg:py-10">
        <section
          aria-label="Profil Penggemar"
          className="mb-8 overflow-hidden rounded-[6px] border border-[var(--border-card)] bg-[var(--bg-surface)]"
        >
          <div className="group relative h-36 overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-contrast-band)] sm:h-52 md:h-60">
            {currentUser?.banner_url && !bannerLoadError ? (
              <img
                src={getAssetPath(currentUser.banner_url)}
                alt="Cover Banner Profil"
                className="h-full w-full object-cover"
                onError={() => setBannerLoadError(true)}
              />
            ) : (
              <div className="relative flex h-full w-full select-none items-center justify-between overflow-hidden bg-[var(--bg-contrast-band)] px-5 pb-6 text-[var(--text-on-dark)] sm:px-10 sm:pb-0">
                <CoffeePatternBg variant="kinetic-band" />

                <div className="relative z-10 flex items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] border border-[#F4EFE6]/20 bg-[#27201B] font-display text-xl font-extrabold text-[#E8944A] sm:h-12 sm:w-12">
                    KS
                  </div>
                  <div>
                    <span className="ks-mono-label block text-[10px] text-[#E8944A]">
                      Official Fan Space
                    </span>
                    <span className="ks-zine-display mt-0.5 block text-2xl tracking-[-0.02em] text-[#F4EFE6] sm:text-3xl">
                      KOHI <span className="text-[#E8944A]">SEKAI</span>
                    </span>
                  </div>
                </div>

                <div className="relative z-10 hidden text-right sm:block">
                  <span className="ks-mono-label block text-[10px] text-[var(--text-on-dark-muted)]">
                    KOHI SEKAI FAN ID
                  </span>
                  <span className="ks-mono-label mt-1 block text-xs text-[#F4EFE6]">
                    OFFICIAL ROASTERY ARCHIVE
                  </span>
                </div>
              </div>
            )}

            <div className="absolute inset-0 flex items-center justify-center bg-[#14100D]/45 opacity-0 transition-opacity duration-200 active:opacity-100 md:group-hover:opacity-100">
              <button
                type="button"
                onClick={handleOpenBannerPicker}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-[#E8944A] bg-[#14100D]/90 px-4 text-xs font-bold uppercase tracking-[0.08em] text-[#F4EFE6] transition-colors hover:bg-[#E8944A] hover:text-[#14100D]"
              >
                <FaImage size={12} aria-hidden="true" />
                <span>Pilih Banner Cover</span>
              </button>
            </div>
          </div>

          <div className="relative px-5 pb-6 sm:px-8">
            <div className="relative z-10 -mt-11 flex flex-col gap-4 md:-mt-14 md:flex-row md:items-start md:gap-6">
              <div className="group relative w-fit shrink-0">
                <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-[4px] border-4 border-[var(--bg-surface)] bg-[var(--accent-action)] text-[var(--on-primary)] md:h-28 md:w-28">
                  {currentUser?.image_url && !avatarLoadError ? (
                    <img
                      src={getAssetPath(currentUser.image_url)}
                      alt={currentUser?.nama || 'Profil'}
                      className="h-full w-full object-cover"
                      onError={() => setAvatarLoadError(true)}
                    />
                  ) : (
                    <span className="font-display text-4xl font-extrabold uppercase md:text-5xl">
                      {currentUser?.nama?.charAt(0) || 'K'}
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={handleOpenAvatarPicker}
                    aria-label="Pilih foto profil resmi"
                    className="hidden md:flex absolute inset-0 items-center justify-center bg-[#14100D]/55 text-[#F4EFE6] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                    title="Pilih foto profil resmi idol"
                  >
                    <FaCamera size={18} aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleOpenAvatarPicker}
                  aria-label="Pilih foto profil resmi"
                  className="md:hidden absolute -bottom-1.5 -right-1.5 z-20 flex h-8 w-8 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--accent-text)]"
                  title="Pilih foto profil resmi idol"
                >
                  <FaCamera size={11} aria-hidden="true" />
                </button>
              </div>

              <div className="flex w-full min-w-0 flex-1 flex-col gap-3 pb-1 md:pt-14">
                <div className="flex min-w-0 items-center justify-between gap-4">
                  <h1 className="ks-zine-display min-w-0 flex-1 truncate text-3xl text-[var(--text-primary)] md:text-4xl">
                    {currentUser?.nama || 'Fan'}
                  </h1>

                  <div className="hidden shrink-0 items-center gap-2.5 md:flex">
                    <button
                      type="button"
                      onClick={handleOpenProfileModal}
                      className="inline-flex min-h-[42px] items-center justify-center gap-2 whitespace-nowrap rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] px-4 text-xs font-bold uppercase tracking-[0.06em] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-action)] hover:text-[var(--accent-text)]"
                    >
                      <FaUserEdit className="shrink-0 text-[var(--accent-text)]" size={13} aria-hidden="true" />
                      <span>Informasi Pribadi</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="inline-flex min-h-[42px] items-center justify-center gap-2 whitespace-nowrap rounded-[4px] border border-[var(--danger-border)] bg-[var(--danger-bg)] px-4 text-xs font-bold uppercase tracking-[0.06em] text-[var(--danger)] transition-colors hover:border-[var(--danger)] hover:bg-[var(--danger)] hover:text-[var(--on-primary)]"
                      title="Keluar dari akun"
                    >
                      <FaSignOutAlt className="shrink-0" size={12} aria-hidden="true" />
                      <span>Keluar</span>
                    </button>
                  </div>
                </div>

                <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                  <p className="font-mono text-xs font-semibold tabular-nums text-[var(--text-secondary)]">
                    FAN ID · {currentUser?.fan_id ? String(currentUser.fan_id).padStart(4, '0') : (currentUser?.id?.split('-')[1] || currentUser?.id?.substring(0, 8) || 'Member')}
                  </p>
                  <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--success-border)] bg-[var(--success-bg)] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--success)]">
                    <FaCheck size={8} className="shrink-0" aria-hidden="true" /> Fan Terverifikasi
                  </span>
                </div>

                {individualTitles.length > 0 && (
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    {individualTitles.map((item, idx) => {
                      const rankStyle = getRankBadgeStyle(item.rank)
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setShowTitlesModal(true)}
                          className={`inline-flex min-h-[32px] max-w-full cursor-pointer items-center gap-1.5 rounded-[4px] border px-3 font-mono text-[11px] font-bold uppercase tracking-wider transition-opacity ${rankStyle.badge}`}
                          title="Klik untuk melihat rincian gelar"
                        >
                          <FaCrown className={`${rankStyle.icon} shrink-0`} size={11} aria-hidden="true" />
                          <span className="truncate">{item.displayLabel}</span>
                        </button>
                      )
                    })}
                  </div>
                )}

                <div className="grid w-full grid-cols-2 gap-2.5 pt-1 md:hidden">
                  <button
                    type="button"
                    onClick={handleOpenProfileModal}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] px-3 text-xs font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-action)]"
                  >
                    <FaUserEdit size={13} className="shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                    <span className="truncate">Informasi Pribadi</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-[4px] border border-[var(--danger-border)] bg-[var(--danger-bg)] px-3 text-xs font-bold text-[var(--danger)] transition-colors hover:border-[var(--danger)] hover:bg-[var(--danger)] hover:text-[var(--on-primary)]"
                    title="Keluar dari akun"
                  >
                    <FaSignOutAlt size={12} className="shrink-0" aria-hidden="true" />
                    <span className="truncate">Keluar</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section aria-label="Riwayat Pesanan">
          {renderOrderHistory()}
        </section>

        <div style={{ position: 'fixed', left: '-9999px', top: '-9999px', pointerEvents: 'none', zIndex: -999 }}>
          {downloadingOrder && (
            <div ref={receiptDownloadRef}>
              <DigitalReceipt
                hideActions={true}
                data={(() => {
                  const isMerchOrder = Boolean(downloadingOrder.merch_order_items || downloadingOrder.order_number?.startsWith('KS-MCH') || downloadingOrder.order_number?.startsWith('MERCH'))
                  return {
                    isMerch: isMerchOrder,
                    orderNumber: downloadingOrder.order_number || `#${downloadingOrder.id?.substring(0, 8)}`,
                    eventName: isMerchOrder
                      ? (downloadingOrder.delivery_method === 'shipping' ? 'Merchandise (Pengiriman)' : 'Merchandise (Ambil di Event)')
                      : (downloadingOrder.events?.nama || 'Event Kohi Sekai'),
                    eventDate: isMerchOrder
                      ? new Date(downloadingOrder.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
                      : (downloadingOrder.events ? `${downloadingOrder.events.tanggal || ''} ${downloadingOrder.events.bulan || ''} ${downloadingOrder.events.tahun || ''}`.trim() : '-'),
                    isSpecial: !isMerchOrder && !!downloadingOrder.events?.is_special,
                    themeColor: downloadingOrder.events?.theme_color || 'var(--primary)',
                    items: isMerchOrder
                      ? (downloadingOrder.merch_order_items || []).map(it => ({
                          name: it.size ? `${it.item_name} (${it.size})` : it.item_name,
                          quantity: it.quantity || 1,
                          price: it.harga || 0
                        }))
                      : (downloadingOrder.order_items && downloadingOrder.order_items.length > 0
                          ? downloadingOrder.order_items.map(it => ({
                              name: it.item_name,
                              quantity: it.quantity,
                              price: it.price
                            }))
                          : [{
                              name: downloadingOrder.events?.nama || 'Tiket Cheki',
                              quantity: 1,
                              price: downloadingOrder.total_harga || 0
                            }]),
                    nama: downloadingOrder.nama_lengkap || downloadingOrder.nama_pembeli || currentUser?.nama || 'Fan',
                    kontak: downloadingOrder.whatsapp || downloadingOrder.email || currentUser?.whatsapp || currentUser?.email || '-',
                    instagram: downloadingOrder.instagram || currentUser?.instagram || null,
                    catatan: downloadingOrder.catatan || null,
                    total: downloadingOrder.total_harga || 0,
                    createdAt: new Date(downloadingOrder.created_at).toLocaleString('id-ID', {
                      day: 'numeric', month: 'numeric', year: 'numeric',
                      hour: '2-digit', minute: '2-digit'
                    })
                  }
                })()}
                isPreview={false}
              />
            </div>
          )}
        </div>
      </main>

      <FooterWithConfig />

      {renderProfileModal()}

      {showAvatarPicker && (
        <>
          <div className="hidden md:flex fixed inset-0 z-50 flex-col overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
            <div className="flex shrink-0 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-8 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--accent-text)]">
                  <FaUser size={16} aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
                    Pilih Foto Profil Resmi
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Gunakan foto resmi idol favoritmu untuk foto profil akun Fan ID
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAvatarPicker(false)}
                aria-label="Tutup pemilih avatar"
                className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                <FaTimes size={13} />
              </button>
            </div>

            <div className="custom-scrollbar mx-auto w-full max-w-6xl flex-1 overflow-y-auto p-8">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {avatarOptions.map((opt) => {
                  const isSelected = (selectedAvatarOption === '' && opt.url === '') || (selectedAvatarOption && opt.url === selectedAvatarOption)
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedAvatarOption(opt.url)}
                      className={`group relative flex cursor-pointer flex-col items-center rounded-[4px] border p-4 text-center transition-colors ${
                        isSelected
                          ? 'border-[var(--accent-action)] bg-[var(--bg-surface-alt)]'
                          : 'border-[var(--border-card)] bg-[var(--bg-surface)] hover:border-[var(--accent-action)]'
                      }`}
                    >
                      {isSelected && (
                        <div className="absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-[2px] bg-[var(--accent-action)] text-[10px] text-[var(--on-primary)]">
                          <FaCheck />
                        </div>
                      )}

                      <div className="mb-3 flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                        {opt.isInitial ? (
                          <div className="flex h-full w-full items-center justify-center bg-[var(--accent-action)] font-display text-3xl font-extrabold text-[var(--on-primary)]">
                            {fanUser?.nama?.charAt(0) || 'K'}
                          </div>
                        ) : (
                          <img
                            src={getAssetPath(opt.url)}
                            alt={opt.title}
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              e.target.onerror = null
                              e.target.src = getAssetPath('/images/members/placeholder.webp')
                            }}
                          />
                        )}
                      </div>

                      <p className="w-full truncate text-xs font-bold text-[var(--text-primary)]">
                        {opt.title}
                      </p>
                      <span className="mt-0.5 w-full truncate text-[11px] text-[var(--text-muted)]">
                        {opt.subtitle}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex shrink-0 items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-8 py-4">
              <div className="text-xs text-[var(--text-secondary)]">
                Pilihan Avatar: <strong className="font-bold text-[var(--text-primary)]">{avatarOptions.find(o => (selectedAvatarOption === '' && o.url === '') || (selectedAvatarOption && o.url === selectedAvatarOption))?.title || 'Kustom'}</strong>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowAvatarPicker(false)}
                  className="ks-zine-btn ks-zine-btn-outline"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={savingAsset}
                  onClick={() => handleSaveAvatar()}
                  className="ks-zine-btn ks-zine-btn-solid disabled:opacity-50"
                >
                  {savingAsset ? <FaSpinner className="animate-spin" /> : <FaCheck />}
                  <span>Terapkan Foto Profil</span>
                </button>
              </div>
            </div>
          </div>

          <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end bg-[#14100D]/85">
            <div className="absolute inset-0" onClick={() => setShowAvatarPicker(false)} />
            <div className="relative z-10 flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-[12px] border-t border-[var(--border-card)] bg-[var(--bg-surface)] text-[var(--text-primary)]">
              <div className="mx-auto mb-1 mt-3 h-1 w-10 shrink-0 rounded-[2px] bg-[var(--border-strong)]" />

              <div className="flex shrink-0 items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3">
                <div>
                  <h3 className="font-display text-lg font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
                    Foto Profil Resmi
                  </h3>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Pilih avatar oshi favoritmu
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAvatarPicker(false)}
                  aria-label="Tutup pemilih avatar"
                  className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
                >
                  <FaTimes size={12} />
                </button>
              </div>

              <div className="custom-scrollbar grid flex-1 grid-cols-2 gap-3 overflow-y-auto p-4">
                {avatarOptions.map((opt) => {
                  const isSelected = (selectedAvatarOption === '' && opt.url === '') || (selectedAvatarOption && opt.url === selectedAvatarOption)
                  return (
                    <button
                      key={`mob-${opt.id}`}
                      type="button"
                      onClick={() => setSelectedAvatarOption(opt.url)}
                      className={`relative flex cursor-pointer flex-col items-center rounded-[4px] border p-3 text-center transition-colors ${
                        isSelected
                          ? 'border-[var(--accent-action)] bg-[var(--bg-surface-alt)]'
                          : 'border-[var(--border-card)] bg-[var(--bg-canvas)]'
                      }`}
                    >
                      {isSelected && (
                        <div className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-[2px] bg-[var(--accent-action)] text-[9px] text-[var(--on-primary)]">
                          <FaCheck />
                        </div>
                      )}

                      <div className="mb-2 flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                        {opt.isInitial ? (
                          <div className="flex h-full w-full items-center justify-center bg-[var(--accent-action)] font-display text-2xl font-extrabold text-[var(--on-primary)]">
                            {fanUser?.nama?.charAt(0) || 'K'}
                          </div>
                        ) : (
                          <img
                            src={getAssetPath(opt.url)}
                            alt={opt.title}
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              e.target.onerror = null
                              e.target.src = getAssetPath('/images/members/placeholder.webp')
                            }}
                          />
                        )}
                      </div>

                      <p className="w-full truncate text-xs font-bold text-[var(--text-primary)]">
                        {opt.title}
                      </p>
                      <span className="w-full truncate text-[10px] text-[var(--text-muted)]">
                        {opt.subtitle}
                      </span>
                    </button>
                  )
                })}
              </div>

              <div className="sticky bottom-0 flex shrink-0 items-center gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <button
                  type="button"
                  onClick={() => setShowAvatarPicker(false)}
                  className="ks-zine-btn ks-zine-btn-outline flex-1"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={savingAsset}
                  onClick={() => handleSaveAvatar()}
                  className="ks-zine-btn ks-zine-btn-solid flex-1 disabled:opacity-50"
                >
                  {savingAsset ? <FaSpinner className="animate-spin" /> : <FaCheck />}
                  <span>Terapkan</span>
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {showBannerPicker && (
        <>
          <div className="hidden md:flex fixed inset-0 z-50 flex-col overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
            <div className="flex shrink-0 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-8 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--accent-text)]">
                  <FaImage size={16} aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
                    Pilih Cover Banner Profil (16:9)
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Pilih dari katalog banner landscape resmi member &amp; grup Kohi Sekai
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowBannerPicker(false)}
                aria-label="Tutup pemilih banner"
                className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                <FaTimes size={13} />
              </button>
            </div>

            <div className="custom-scrollbar mx-auto w-full max-w-6xl flex-1 overflow-y-auto p-8">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {bannerOptions.map((opt) => {
                  const isSelected = (selectedBannerOption === '' && opt.url === '') || (selectedBannerOption && opt.url === selectedBannerOption)
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedBannerOption(opt.url)}
                      className={`group relative flex aspect-[16/9] cursor-pointer flex-col justify-between overflow-hidden rounded-[4px] border text-left transition-colors ${
                        isSelected
                          ? 'border-[var(--accent-action)] ring-2 ring-[var(--accent-action)]/40'
                          : 'border-[var(--border-card)] bg-[var(--bg-surface)] hover:border-[var(--accent-action)]'
                      }`}
                    >
                      {opt.isDefault ? (
                        <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[var(--bg-contrast-band)] p-4 text-center text-[var(--text-on-dark)]">
                          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-[4px] border border-[#F4EFE6]/20 bg-[#27201B] text-[#E8944A]">
                            <FaPalette size={16} aria-hidden="true" />
                          </div>
                          <p className="text-xs font-bold text-[#F4EFE6]">Espresso Minimalist</p>
                          <span className="font-mono text-[10px] text-[var(--text-on-dark-muted)]">Banner Resmi Kohi Sekai</span>
                        </div>
                      ) : (
                        <>
                          <img
                            src={getAssetPath(opt.url)}
                            alt={opt.title}
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              e.target.onerror = null
                              e.target.src = getAssetPath('/images/members/group.webp')
                            }}
                          />
                          <div className="absolute inset-x-0 bottom-0 border-t border-[#F4EFE6]/15 bg-[#14100D]/88 p-3">
                            <p className="truncate text-xs font-bold text-[#F4EFE6]">
                              {opt.title}
                            </p>
                            <span className="block truncate text-[10px] text-[#C9B9A6]">
                              {opt.subtitle}
                            </span>
                          </div>
                        </>
                      )}

                      {isSelected && (
                        <div className="absolute right-2.5 top-2.5 flex items-center gap-1 rounded-[2px] bg-[var(--accent-action)] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[var(--on-primary)]">
                          <FaCheck size={9} />
                          <span>Dipilih</span>
                        </div>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex shrink-0 items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-8 py-4">
              <div className="text-xs text-[var(--text-secondary)]">
                Pilihan Banner: <strong className="font-bold text-[var(--text-primary)]">{bannerOptions.find(o => (selectedBannerOption === '' && o.url === '') || (selectedBannerOption && o.url === selectedBannerOption))?.title || 'Kustom'}</strong>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowBannerPicker(false)}
                  className="ks-zine-btn ks-zine-btn-outline"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={savingAsset}
                  onClick={() => handleSaveBanner()}
                  className="ks-zine-btn ks-zine-btn-solid disabled:opacity-50"
                >
                  {savingAsset ? <FaSpinner className="animate-spin" /> : <FaCheck />}
                  <span>Terapkan Cover Banner</span>
                </button>
              </div>
            </div>
          </div>

          <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end bg-[#14100D]/85">
            <div className="absolute inset-0" onClick={() => setShowBannerPicker(false)} />
            <div className="relative z-10 flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-[12px] border-t border-[var(--border-card)] bg-[var(--bg-surface)] text-[var(--text-primary)]">
              <div className="mx-auto mb-1 mt-3 h-1 w-10 shrink-0 rounded-[2px] bg-[var(--border-strong)]" />

              <div className="flex shrink-0 items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3">
                <div>
                  <h3 className="font-display text-lg font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
                    Cover Banner Resmi
                  </h3>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Pilih banner landscape favoritmu
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowBannerPicker(false)}
                  aria-label="Tutup pemilih banner"
                  className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
                >
                  <FaTimes size={12} />
                </button>
              </div>

              <div className="custom-scrollbar flex-1 space-y-3 overflow-y-auto p-4">
                {bannerOptions.map((opt) => {
                  const isSelected = (selectedBannerOption === '' && opt.url === '') || (selectedBannerOption && opt.url === selectedBannerOption)
                  return (
                    <button
                      key={`mob-${opt.id}`}
                      type="button"
                      onClick={() => setSelectedBannerOption(opt.url)}
                      className={`relative block aspect-[16/9] w-full cursor-pointer overflow-hidden rounded-[4px] border text-left transition-colors ${
                        isSelected
                          ? 'border-[var(--accent-action)] ring-2 ring-[var(--accent-action)]/40'
                          : 'border-[var(--border-card)] bg-[var(--bg-canvas)]'
                      }`}
                    >
                      {opt.isDefault ? (
                        <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[var(--bg-contrast-band)] p-3 text-center text-[var(--text-on-dark)]">
                          <FaPalette className="mb-1 text-xl text-[#E8944A]" />
                          <p className="text-xs font-bold text-[#F4EFE6]">Espresso Minimalist</p>
                          <span className="font-mono text-[9px] text-[var(--text-on-dark-muted)]">Banner Resmi Kohi Sekai</span>
                        </div>
                      ) : (
                        <>
                          <img
                            src={getAssetPath(opt.url)}
                            alt={opt.title}
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              e.target.onerror = null
                              e.target.src = getAssetPath('/images/members/group.webp')
                            }}
                          />
                          <div className="absolute inset-x-0 bottom-0 border-t border-[#F4EFE6]/15 bg-[#14100D]/88 p-2.5">
                            <p className="truncate text-xs font-bold text-[#F4EFE6]">
                              {opt.title}
                            </p>
                            <span className="block truncate text-[10px] text-[#C9B9A6]">
                              {opt.subtitle}
                            </span>
                          </div>
                        </>
                      )}

                      {isSelected && (
                        <div className="absolute right-2 top-2 flex items-center gap-1 rounded-[2px] bg-[var(--accent-action)] px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-[var(--on-primary)]">
                          <FaCheck size={8} />
                          <span>Dipilih</span>
                        </div>
                      )}
                    </button>
                  )
                })}
              </div>

              <div className="sticky bottom-0 flex shrink-0 items-center gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <button
                  type="button"
                  onClick={() => setShowBannerPicker(false)}
                  className="ks-zine-btn ks-zine-btn-outline flex-1"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={savingAsset}
                  onClick={() => handleSaveBanner()}
                  className="ks-zine-btn ks-zine-btn-solid flex-1 disabled:opacity-50"
                >
                  {savingAsset ? <FaSpinner className="animate-spin" /> : <FaCheck />}
                  <span>Terapkan</span>
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {showTitlesModal && (
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setShowTitlesModal(false) }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#14100D]/85 p-4"
        >
          <div className="custom-scrollbar max-h-[85vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-[6px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-5 text-[var(--text-primary)]">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <div className="flex items-center gap-2.5">
                <FaTrophy className="text-lg text-[var(--rank-1-border)]" aria-hidden="true" />
                <div>
                  <h3 className="font-display text-lg font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
                    Daftar Gelar &amp; Title Fan
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Peringkat perolehan cheki berdasarkan periode &amp; member
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowTitlesModal(false)}
                aria-label="Tutup daftar gelar"
                className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                <FaTimes size={13} />
              </button>
            </div>

            <div className="space-y-4">
              {groupedTitles.map((group, idx) => (
                <div key={idx} className="space-y-2.5 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] p-3.5">
                  <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
                    <span className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wide text-[var(--accent-text)]">
                      <FaCrown className="text-[var(--rank-1-border)]" size={11} aria-hidden="true" />
                      Periode {group.periodName}
                    </span>
                    <span className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
                      {group.members.length} Gelar
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {group.members.map((m, mIdx) => {
                      const rankStyle = getRankBadgeStyle(m.rank)
                      return (
                        <div
                          key={mIdx}
                          className="flex items-center justify-between gap-2 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <span className={`inline-flex h-6 min-w-[28px] items-center justify-center rounded-[2px] border px-1.5 font-mono text-[10px] font-bold tabular-nums ${rankStyle.badge}`}>
                              #{m.rank}
                            </span>
                            <span className="font-bold text-[var(--text-primary)]">
                              {m.memberName}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 text-[11px]">
                            {m.chekiCount > 0 && (
                              <span className="font-mono tabular-nums text-[var(--text-muted)]">
                                {m.chekiCount} Cheki
                              </span>
                            )}
                            <span className={`rounded-[2px] border px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${rankStyle.badge}`}>
                              {m.title || `Top ${m.rank} ${group.periodName}`}
                            </span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {confirmingMerchOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14100D]/85 p-4">
          <div className="w-full max-w-md space-y-4 rounded-[6px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-6 text-[var(--text-primary)]">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] border border-[var(--success)]/35 bg-[var(--success)]/12 text-[var(--success)]">
                <FaCheckCircle size={20} aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-display text-xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
                  Konfirmasi Barang Sampai
                </h3>
                <p className="font-mono text-xs text-[var(--text-secondary)]">
                  #{confirmingMerchOrder.order_number}
                </p>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Pastikan pesanan merchandise kamu sudah diterima dalam kondisi baik. Setelah dikonfirmasi, status pesanan akan diubah menjadi <strong className="text-[var(--success)]">Selesai</strong> dan tidak dapat diubah kembali.
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={confirmingMerchLoading}
                onClick={() => setConfirmingMerchOrder(null)}
                className="ks-zine-btn ks-zine-btn-outline disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={confirmingMerchLoading}
                onClick={handleConfirmMerchReceived}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] bg-[var(--success)] px-5 text-xs font-bold uppercase tracking-[0.06em] text-white transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {confirmingMerchLoading ? (
                  <>
                    <FaSpinner className="animate-spin" size={12} />
                    <span>Memproses...</span>
                  </>
                ) : (
                  <>
                    <FaCheck size={12} aria-hidden="true" />
                    <span>Ya, Sudah Diterima</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default KSProfilePage
