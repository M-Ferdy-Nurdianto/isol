import React, { useState, useEffect, useCallback, useRef } from 'react'
import {
  FaUsers,
  FaSearch,
  FaShieldAlt,
  FaUser,
  FaEnvelope,
  FaWhatsapp,
  FaInstagram,
  FaSync,
  FaSpinner,
  FaKey,
  FaIdBadge,
  FaUserPlus,
  FaChevronDown,
  FaImage,
  FaUpload,
  FaTrash,
  FaArrowLeft,
  FaCheckCircle,
  FaClock
} from 'react-icons/fa'
import api from '../../../lib/api'
import { showToast, webAlert } from '../../../lib/toast'
import UserDetailModal from '../modals/UserDetailModal'
import UserOTSModal from '../modals/UserOTSModal'
import WipeDummyDataModal from '../modals/WipeDummyDataModal'
import ImageCropModal from '../../../components/ImageCropModal'
import { FaTrashAlt } from 'react-icons/fa'

const DEFAULT_FAN_BANNERS = [
  { id: 'opt-banner-default-espresso', title: 'Espresso Minimalist', url: '/images/banners/default-espresso.svg' },
  { id: 'opt-banner-default-logo', title: 'Kohi Sekai Official Logo', url: '/images/banners/default-logo.svg' },
  { id: 'opt-banner-default-crema', title: 'Warm Crema Roast', url: '/images/banners/default-crema.svg' }
]

import { adminTabCache } from '../adminTabCache'

const UsersTab = () => {
  const [users, setUsers] = useState(adminTabCache.usersList || [])
  const [loading, setLoading] = useState(!adminTabCache.usersList)
  const [refreshing, setRefreshing] = useState(false)
  const [search, setSearch] = useState('')
  const [selectedUser, setSelectedUser] = useState(null)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [showOTSForm, setShowOTSForm] = useState(false)
  const [showWipeModal, setShowWipeModal] = useState(false)
  const [totalCount, setTotalCount] = useState(adminTabCache.usersTotal)
  const [pendingCount, setPendingCount] = useState(0)
  const [statusFilter, setStatusFilter] = useState('all')
  const [verifyingId, setVerifyingId] = useState(null)
  const [view, setView] = useState('users')

  const [fanBanners, setFanBanners] = useState([])
  const [bannerTitle, setBannerTitle] = useState('')
  const [bannerUploading, setBannerUploading] = useState(false)
  const [isDraggingBanner, setIsDraggingBanner] = useState(false)
  const [cropModal, setCropModal] = useState({ isOpen: false, imageSrc: null, originalName: '' })
  const bannerFileRef = useRef(null)

  const fetchFanBanners = useCallback(async () => {
    try {
      const res = await api.get('/config', { skipCache: true })
      const raw = res.data?.data?.fan_banner_options
      if (raw !== undefined && raw !== null && raw !== '') {
        const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
        if (Array.isArray(parsed)) {
          setFanBanners(parsed.filter(b => b && b.url))
          return
        }
      }
      setFanBanners(DEFAULT_FAN_BANNERS)
    } catch {
      setFanBanners(DEFAULT_FAN_BANNERS)
    }
  }, [])

  useEffect(() => {
    fetchFanBanners()
  }, [fetchFanBanners])

  const uploadFanBannerFile = async (file) => {
    if (!file) return
    if (!file.type?.startsWith('image/')) {
      showToast.error('File harus berupa gambar (JPG, PNG, WebP).')
      return
    }

    setBannerUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const uploadRes = await api.post('/upload/fan-image?type=banner', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      const url = uploadRes.data?.data?.url
      if (!url) throw new Error('Gagal mendapatkan URL banner')

      const newEntry = {
        id: `fan-banner-${Date.now()}`,
        title: bannerTitle.trim() || file.name.replace(/\.[^.]+$/, ''),
        url
      }
      const nextList = [...fanBanners, newEntry]
      await api.patch('/config', { fan_banner_options: JSON.stringify(nextList) })
      setFanBanners(nextList)
      setBannerTitle('')
      showToast.success('Banner fan berhasil ditambahkan!')
    } catch (err) {
      showToast.error(err.message || 'Gagal mengunggah banner fan.')
    } finally {
      setBannerUploading(false)
    }
  }

  const openBannerCropper = (file) => {
    if (!file) return
    if (!file.type?.startsWith('image/')) {
      showToast.error('File harus berupa gambar (JPG, PNG, WebP).')
      return
    }
    const imageUrl = URL.createObjectURL(file)
    setCropModal({ isOpen: true, imageSrc: imageUrl, originalName: file.name })
  }

  const handleBannerCropClose = () => {
    if (cropModal.imageSrc) URL.revokeObjectURL(cropModal.imageSrc)
    setCropModal({ isOpen: false, imageSrc: null, originalName: '' })
  }

  const handleBannerCropComplete = async (croppedFile) => {
    const baseName = (cropModal.originalName || 'banner').replace(/\.[^.]+$/, '')
    const namedFile = new File([croppedFile], `${baseName}.jpg`, { type: croppedFile.type || 'image/jpeg' })
    handleBannerCropClose()
    await uploadFanBannerFile(namedFile)
  }

  const handleUploadFanBanner = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    openBannerCropper(file)
  }

  const handleBannerDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDraggingBanner(false)
    const file = e.dataTransfer?.files?.[0]
    if (file) openBannerCropper(file)
  }

  const handleDeleteFanBanner = async (banner) => {
    const confirmed = await webAlert.confirm({
      title: 'Hapus Banner?',
      text: `Banner "${banner.title}" akan dihapus dari pilihan profil fan.`,
      confirmText: 'Ya, Hapus',
      cancelText: 'Batal',
      isDanger: true
    })
    if (!confirmed) return
    try {
      const nextList = fanBanners.filter(b => b.id !== banner.id && b.url !== banner.url)
      await api.patch('/config', { fan_banner_options: JSON.stringify(nextList) })
      setFanBanners(nextList)
      showToast.delete('Banner fan dihapus.')
    } catch (err) {
      showToast.error(err.message || 'Gagal menghapus banner.')
    }
  }

  const fetchUsers = useCallback(async (query = '', status = statusFilter, { silent = false } = {}) => {
    if (silent || adminTabCache.usersList) {
      setRefreshing(true)
    } else {
      setLoading(true)
    }
    try {
      const res = await api.get('/users', {
        params: { search: query, status, limit: 50 }
      })
      const list = res.data?.data || []
      const total = res.data?.total || list.length
      if (!query && status === 'all') {
        adminTabCache.usersList = list
        adminTabCache.usersTotal = total
      }
      setUsers(list)
      setTotalCount(total)
      setPendingCount(res.data?.pendingCount || 0)
    } catch (err) {
      console.error('[UsersTab] Failed to fetch users:', err)
      if (!silent && !adminTabCache.usersList) setUsers([])
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [statusFilter])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers(search, statusFilter, { silent: Boolean(adminTabCache.usersList) })
    }, search ? 300 : 0)
    return () => clearTimeout(timer)
  }, [search, statusFilter, fetchUsers])

  const handleVerifyUser = async (user) => {
    if (!user?.id || verifyingId) return
    setVerifyingId(user.id)
    try {
      const res = await api.post(`/users/${user.id}/verify`)
      if (res.data?.success) {
        showToast.success(`Akun ${user.nama} berhasil diverifikasi!`)
        await fetchUsers(search, statusFilter, { silent: true })
      }
    } catch (err) {
      showToast.error(err.response?.data?.error || err.message || 'Gagal memverifikasi akun.')
    } finally {
      setVerifyingId(null)
    }
  }

  const handleOpenDetail = (user) => {
    setSelectedUser(user)
    setShowDetailModal(true)
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
      {view === 'users' ? (
        <>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl md:text-2xl font-black text-[var(--text-primary)] tracking-tight uppercase flex items-center gap-2.5">
                Akun Fan & <span className="text-[var(--primary)]">Keamanan</span>
              </h2>
              <p className="text-xs text-[var(--text-secondary)] font-medium mt-1">
                Kelola data akun member fan, reset password via email, dan generate kode OTP admin.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setView('banners')}
                className="px-4 py-2 rounded-xl bg-[var(--surface)] hover:bg-[var(--primary)]/15 text-[var(--text-primary)] border border-[var(--border)] text-xs font-bold transition flex items-center gap-2"
              >
                <FaImage className="text-[var(--primary)]" /> Banner Profil
              </button>
              <button
                onClick={() => setShowOTSForm(prev => !prev)}
                className={`px-4 py-2 rounded-xl text-white text-xs font-bold transition flex items-center gap-2 shadow-[0_2px_10px_rgba(232,148,74,0.25)] ${
                  showOTSForm
                    ? 'bg-[var(--primary)]/70 hover:bg-[var(--primary)]/60'
                    : 'bg-[var(--primary)] hover:bg-[var(--primary)]/85'
                }`}
              >
                {showOTSForm ? (
                  <>
                    <FaChevronDown className="rotate-180" /> Sembunyikan Form
                  </>
                ) : (
                  <>
                    <FaUserPlus /> Register OTS
                  </>
                )}
              </button>
          <span className="hidden sm:inline-block px-3 py-1.5 rounded-xl bg-[var(--primary)]/10 border border-[var(--primary)]/30 text-xs font-mono font-bold text-[var(--primary)]">
            {totalCount} Akun Terdaftar
          </span>
          <button
            onClick={() => fetchUsers(search, statusFilter, { silent: true })}
            disabled={loading || refreshing}
            className="p-2.5 rounded-xl bg-[var(--border)] hover:bg-[var(--primary)]/15 border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--primary)] transition disabled:opacity-50"
            title="Muat Ulang"
          >
            <FaSync className={`text-xs ${loading || refreshing ? 'animate-spin text-[var(--primary)]' : ''}`} />
          </button>
        </div>
      </div>

      {showOTSForm && (
        <UserOTSModal
          onRefresh={() => fetchUsers(search, statusFilter)}
          onDone={() => setShowOTSForm(false)}
        />
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] pointer-events-none">
            <FaSearch className="text-xs" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari ID fan (misal: 0002), nama lengkap, atau alamat email..."
            className="w-full pl-9 pr-4 py-2.5 bg-[var(--surface)] border border-[var(--border)] text-[var(--text-primary)] text-xs rounded-xl placeholder-[var(--text-secondary)]/60 focus:border-[var(--primary)] focus:outline-none transition"
          />
        </div>

        <div className="grid grid-cols-3 sm:flex items-center gap-1.5 bg-[var(--surface)] border border-[var(--border)] p-1 rounded-xl shrink-0">
          {[
            { id: 'all', label: 'Semua' },
            { id: 'pending', label: 'Pending', count: pendingCount },
            { id: 'verified', label: 'Terverifikasi' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                statusFilter === tab.id
                  ? 'bg-[var(--primary)] text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <span>{tab.label}</span>
              {tab.count > 0 && (
                <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-black ${
                  statusFilter === tab.id
                    ? 'bg-black/25 text-white'
                    : 'bg-amber-500/20 text-amber-300'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="p-12 text-center text-[var(--text-secondary)] flex flex-col items-center justify-center gap-3">
            <FaSpinner className="animate-spin text-2xl text-[var(--primary)]" />
            <span className="text-xs font-semibold">Memuat daftar akun fan...</span>
          </div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 rounded-full bg-[var(--border)] text-[var(--text-secondary)] flex items-center justify-center mx-auto mb-3 text-lg">
              <FaUsers />
            </div>
            <p className="text-sm font-bold text-[var(--text-primary)]">Tidak ada akun ditemukan</p>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              {search ? `Tidak ada akun yang cocok dengan kata kunci "${search}"` : 'Belum ada data akun fan terdaftar.'}
            </p>
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-[14px]">
                <thead className="bg-[var(--surface-sub)] text-[var(--text-secondary)] font-bold uppercase tracking-wider border-b border-[var(--border)] text-[13px]">
                  <tr>
                    <th className="py-3.5 px-4">ID Fan</th>
                    <th className="py-3.5 px-4">Nama User</th>
                    <th className="py-3.5 px-4">Email Terdaftar</th>
                    <th className="py-3.5 px-4">Kontak</th>
                    <th className="py-3.5 px-4">Bergabung</th>
                    <th className="py-3.5 px-4 text-right">Aksi Keamanan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DDD3C5] dark:divide-[var(--border)]">
                  {users.map((u) => {
                    const fanCode = u.fan_code || String(u.fan_id || '').padStart(4, '0')
                    return (
                      <tr key={u.id} className="odd:bg-[#FAF8F4] even:bg-[#F3EEE5] hover:bg-[#ECE4D7] dark:odd:bg-transparent dark:even:bg-transparent dark:hover:bg-[var(--primary)]/5 transition">
                        <td className="py-3.5 px-4 font-mono font-bold text-[var(--primary-text)] tabular-nums">
                          #{fanCode}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full overflow-hidden bg-[var(--border)] border border-[var(--border)] flex items-center justify-center text-[var(--text-secondary)] shrink-0">
                              {u.image_url ? (
                                <img
                                  src={u.image_url}
                                  alt={u.nama}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    e.target.onerror = null
                                    e.target.style.display = 'none'
                                  }}
                                />
                              ) : (
                                <FaUser className="text-xs" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-[15px] font-semibold text-[var(--text-primary)] truncate max-w-[160px]">
                                  {u.nama}
                                </span>
                                {u.is_verified === false && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/40 text-amber-300 text-[10px] font-bold uppercase tracking-wider shrink-0">
                                    <FaClock className="text-[9px]" />
                                    <span>Pending</span>
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-medium text-[var(--text-secondary)]">
                          {u.email || '-'}
                        </td>
                        <td className="py-3.5 px-4 text-[var(--text-secondary)]">
                          <div className="space-y-0.5">
                            {u.whatsapp && u.whatsapp !== '-' && (
                              <div className="flex items-center gap-1.5 text-[13px] font-medium tabular-nums">
                                <FaWhatsapp className="text-[var(--primary-text)] text-xs" />
                                <span>{u.whatsapp}</span>
                              </div>
                            )}
                            {u.instagram && u.instagram !== '-' && (
                              <div className="flex items-center gap-1.5 text-[13px] font-medium">
                                <FaInstagram className="text-[var(--accent)] text-xs" />
                                <span>@{u.instagram.replace(/^@/, '')}</span>
                              </div>
                            )}
                            {(!u.whatsapp || u.whatsapp === '-') && (!u.instagram || u.instagram === '-') && (
                              <span>-</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-[var(--text-secondary)] font-mono text-[13px] font-medium tabular-nums">
                          {u.created_at ? new Date(u.created_at).toLocaleDateString('id-ID') : '-'}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-2 justify-end">
                            {u.is_verified === false && (
                              <button
                                type="button"
                                onClick={() => handleVerifyUser(u)}
                                disabled={verifyingId === u.id}
                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-400 font-bold text-[13px] transition disabled:opacity-50"
                              >
                                {verifyingId === u.id ? <FaSpinner className="animate-spin text-xs" /> : <FaCheckCircle className="text-xs" />}
                                <span>Verifikasi</span>
                              </button>
                            )}
                            <button
                              onClick={() => handleOpenDetail(u)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--primary)]/12 hover:bg-[var(--primary)]/20 border border-[var(--primary)]/40 text-[var(--primary-text)] font-bold text-[13px] transition"
                            >
                              <FaShieldAlt className="text-xs" />
                              <span>Kelola</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <div className="md:hidden divide-y divide-[var(--border)]">
              {users.map((u) => {
                const fanCode = u.fan_code || String(u.fan_id || '').padStart(4, '0')
                return (
                  <div key={u.id} className="p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <div className="w-8 h-8 rounded-full overflow-hidden bg-[var(--border)] border border-[var(--border)] flex items-center justify-center text-[var(--text-secondary)] shrink-0">
                          {u.image_url ? (
                            <img
                              src={u.image_url}
                              alt={u.nama}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.onerror = null
                                e.target.style.display = 'none'
                              }}
                            />
                          ) : (
                            <FaUser className="text-xs" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-[var(--text-primary)] text-sm truncate">
                              {u.nama}
                            </span>
                            {u.is_verified === false && (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-400/40 text-amber-300 text-[10px] font-bold uppercase shrink-0">
                                Pending
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-[var(--text-secondary)] block truncate">
                            {u.email || '-'}
                          </span>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-[var(--primary)]/10 border border-[var(--primary)]/40 text-[var(--primary)] text-[10px] font-mono font-bold shrink-0">
                        #{fanCode}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-1 gap-2">
                      <div className="text-[11px] text-[var(--text-secondary)] truncate">
                        {u.whatsapp && u.whatsapp !== '-' ? u.whatsapp : (u.instagram ? `@${u.instagram.replace(/^@/, '')}` : '-')}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {u.is_verified === false && (
                          <button
                            type="button"
                            onClick={() => handleVerifyUser(u)}
                            disabled={verifyingId === u.id}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-emerald-400 font-bold text-xs transition disabled:opacity-50"
                          >
                            {verifyingId === u.id ? <FaSpinner className="animate-spin text-[10px]" /> : <FaCheckCircle className="text-[10px]" />}
                            <span>Verifikasi</span>
                          </button>
                        )}
                        <button
                          onClick={() => handleOpenDetail(u)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--primary)]/10 border border-[var(--primary)]/40 text-[var(--primary)] font-bold text-xs transition"
                        >
                          <FaShieldAlt className="text-[10px]" />
                          <span>Kelola</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
        </>
      ) : (
        <>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setView('users')}
                className="p-2.5 rounded-xl bg-[var(--surface)] hover:bg-[var(--primary)]/15 text-[var(--text-primary)] border border-[var(--border)] transition flex items-center justify-center shrink-0"
                title="Kembali ke Daftar Fan"
              >
                <FaArrowLeft className="text-sm" />
              </button>
              <div>
                <h2 className="text-xl md:text-2xl font-black text-[var(--text-primary)] tracking-tight uppercase">
                  Banner <span className="text-[var(--primary)]">Profil Fan</span>
                </h2>
                <p className="text-xs text-[var(--text-secondary)] font-medium mt-0.5">
                  Unggah banner landscape (3:1) agar dapat dipilih oleh fan di halaman profil mereka.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
              <div>
                <h3 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
                  <FaImage className="text-[var(--primary)]" />
                  <span>Katalog Banner ({fanBanners.length})</span>
                </h3>
              </div>
          <div className="flex items-center gap-2 flex-wrap">
            <input
              type="text"
              value={bannerTitle}
              onChange={(e) => setBannerTitle(e.target.value)}
              placeholder="Judul banner (opsional)"
              className="px-3.5 py-2 bg-[var(--background)] border border-[var(--border)] rounded-xl text-xs text-[var(--text-primary)] placeholder-[var(--text-secondary)]/50 focus:outline-none focus:border-[var(--primary)]"
            />
            <input
              ref={bannerFileRef}
              type="file"
              accept="image/*"
              onChange={handleUploadFanBanner}
              className="hidden"
            />
            <button
              type="button"
              disabled={bannerUploading}
              onClick={() => bannerFileRef.current?.click()}
              className="px-4 py-2 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary)]/85 text-white text-xs font-bold flex items-center gap-2 transition-colors disabled:opacity-50"
            >
              {bannerUploading ? <FaSpinner className="animate-spin" /> : <FaUpload />}
              <span>{bannerUploading ? 'Mengunggah...' : 'Unggah Banner'}</span>
            </button>
          </div>
        </div>

        <div
          onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setIsDraggingBanner(true) }}
          onDragEnter={(e) => { e.preventDefault(); e.stopPropagation(); setIsDraggingBanner(true) }}
          onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); setIsDraggingBanner(false) }}
          onDrop={handleBannerDrop}
          onClick={() => !bannerUploading && bannerFileRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-colors ${
            isDraggingBanner
              ? 'border-[var(--primary)] bg-[var(--primary)]/10'
              : 'border-[var(--border)] bg-[var(--background)] hover:border-[var(--primary)]/60'
          } ${bannerUploading ? 'opacity-60 pointer-events-none' : ''}`}
        >
          <div className="flex flex-col items-center gap-1.5">
            {bannerUploading ? (
              <FaSpinner className="animate-spin text-xl text-[var(--primary)]" />
            ) : (
              <FaUpload className="text-xl text-[var(--primary)]" />
            )}
            <p className="text-xs font-bold text-[var(--text-primary)]">
              {bannerUploading
                ? 'Mengunggah banner...'
                : isDraggingBanner
                  ? 'Lepas gambar di sini untuk mengunggah'
                  : 'Drag & drop gambar banner ke sini, atau klik untuk memilih file'}
            </p>
            <p className="text-[11px] text-[var(--text-secondary)]">
              Rasio 3:1 (JPG, PNG, WebP) · Crop & posisikan sebelum unggah
            </p>
          </div>
        </div>

        {fanBanners.length === 0 ? (
          <div className="py-8 text-center text-xs text-[var(--text-secondary)] bg-[var(--background)] border border-[var(--border)] rounded-xl">
            Belum ada banner tambahan. Saat ini fan menggunakan 3 banner default Kohi Sekai.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {fanBanners.map((b) => (
              <div key={b.id || b.url} className="bg-[var(--background)] border border-[var(--border)] rounded-xl overflow-hidden flex flex-col">
                <div className="aspect-[3/1] bg-black/50 overflow-hidden">
                  <img src={b.url} alt={b.title} className="w-full h-full object-cover" />
                </div>
                <div className="p-3 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[var(--text-primary)] truncate">{b.title}</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteFanBanner(b)}
                    className="p-1.5 rounded-lg bg-[var(--danger)]/10 hover:bg-[var(--danger)]/20 text-[var(--danger)] border border-[var(--danger)]/25 transition-colors shrink-0"
                    title="Hapus Banner"
                  >
                    <FaTrash className="text-xs" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
        </>
      )}

      {showDetailModal && selectedUser && (
        <UserDetailModal
          isOpen={showDetailModal}
          onClose={() => {
            setShowDetailModal(false)
            setSelectedUser(null)
          }}
          user={selectedUser}
          onRefresh={() => fetchUsers(search, statusFilter)}
        />
      )}

      {showWipeModal && (
        <WipeDummyDataModal
          onClose={() => setShowWipeModal(false)}
          onSuccess={() => fetchUsers(search, statusFilter)}
        />
      )}

      <ImageCropModal
        isOpen={cropModal.isOpen}
        onClose={handleBannerCropClose}
        imageSrc={cropModal.imageSrc}
        aspect={3}
        onCropComplete={handleBannerCropComplete}
      />
    </div>
  )
}

export default UsersTab

