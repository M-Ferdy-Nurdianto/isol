import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { webAlert } from '../../../lib/webAlert'
import {
  FaTimes,
  FaPlus,
  FaMinus,
  FaTrash,
  FaStore,
  FaTruck,
  FaBox,
  FaArrowLeft,
  FaSearch,
  FaUserCheck,
  FaUser,
  FaCheckCircle,
  FaClipboardList
} from 'react-icons/fa'
import api from '../../../lib/api'
import { getAssetPath } from '../../../lib/pathUtils'
import CustomSelect from './CustomSelect'

const ManualMerchOrderModal = ({
  isOpen,
  onClose,
  merch = [],
  onSuccess
}) => {
  const [buyerType, setBuyerType] = useState('account')
  const [selectedFan, setSelectedFan] = useState(null)
  const [fanSearchQuery, setFanSearchQuery] = useState('')
  const [fanSearchResults, setFanSearchResults] = useState([])
  const [fanSearchLoading, setFanSearchLoading] = useState(false)
  const [showFanDropdown, setShowFanDropdown] = useState(false)
  const fanSearchDebounce = useRef(null)

  const [namaLengkap, setNamaLengkap] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [instagram, setInstagram] = useState('')
  const [status, setStatus] = useState('paid')
  const [deliveryMethod, setDeliveryMethod] = useState('pickup_event')
  const [shippingAddress, setShippingAddress] = useState('')
  const [shippingCity, setShippingCity] = useState('')
  const [shippingPostalCode, setShippingPostalCode] = useState('')
  const [shippingCourier, setShippingCourier] = useState('')
  const [trackingNumber, setTrackingNumber] = useState('')
  const [catatan, setCatatan] = useState('')

  const [merchSearch, setMerchSearch] = useState('')
  const [cartItems, setCartItems] = useState([])
  const [selectedSizes, setSelectedSizes] = useState({})
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target?.closest?.('[data-merch-fan-search="true"]')) {
        setShowFanDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    return () => {
      if (fanSearchDebounce.current) clearTimeout(fanSearchDebounce.current)
    }
  }, [])

  const filteredCatalog = useMemo(() => {
    const activeItems = (merch || []).filter(m => m.available !== false)
    const q = merchSearch.trim().toLowerCase()
    if (!q) return activeItems
    return activeItems.filter(m =>
      String(m.nama || '').toLowerCase().includes(q) ||
      String(m.kategori || '').toLowerCase().includes(q)
    )
  }, [merch, merchSearch])

  const handleFanSearch = useCallback((query) => {
    setFanSearchQuery(query)
    if (fanSearchDebounce.current) clearTimeout(fanSearchDebounce.current)
    if (query.trim().length < 2) {
      setFanSearchResults([])
      setShowFanDropdown(false)
      return
    }
    fanSearchDebounce.current = setTimeout(async () => {
      setFanSearchLoading(true)
      try {
        const res = await api.get(`/users/search?q=${encodeURIComponent(query.trim())}`)
        setFanSearchResults(res.data?.data || [])
        setShowFanDropdown(true)
      } catch {
        setFanSearchResults([])
      } finally {
        setFanSearchLoading(false)
      }
    }, 300)
  }, [])

  const handleSelectFan = (fan) => {
    setSelectedFan(fan)
    setNamaLengkap(fan.nama || '')
    setWhatsapp(fan.whatsapp || '')
    setInstagram(fan.instagram || '')
    setFanSearchQuery('')
    setFanSearchResults([])
    setShowFanDropdown(false)
  }

  const handleClearFan = () => {
    setSelectedFan(null)
    setNamaLengkap('')
    setWhatsapp('')
    setInstagram('')
  }

  const handleSwitchBuyerType = (nextType) => {
    setBuyerType(nextType)
    if (nextType === 'guest') {
      if (selectedFan) {
        setSelectedFan(null)
        setNamaLengkap('')
        setWhatsapp('')
        setInstagram('')
      }
      setFanSearchQuery('')
      setFanSearchResults([])
      setShowFanDropdown(false)
    }
  }

  if (!isOpen) return null

  const handleAddItem = (item) => {
    const validSizes = Array.isArray(item.sizes) ? item.sizes.map(s => String(s || '').trim()).filter(Boolean) : []
    const hasSizes = validSizes.length > 0
    const chosenSize = hasSizes ? (selectedSizes[item.id] || validSizes[0]) : null
    const key = chosenSize ? `${item.id}_${chosenSize}` : String(item.id)
    const extraSizePrice = chosenSize && item.size_prices ? (Number(item.size_prices[chosenSize]) || 0) : 0
    const unitPrice = (Number(item.harga) || 0) + extraSizePrice

    const existingIndex = cartItems.findIndex(i => i.key === key)
    if (existingIndex > -1) {
      const updated = [...cartItems]
      updated[existingIndex].quantity += 1
      setCartItems(updated)
    } else {
      setCartItems([
        ...cartItems,
        {
          key,
          merchandise_id: item.id,
          nama: item.nama,
          harga: unitPrice,
          quantity: 1,
          size: chosenSize,
          stok: item.stok
        }
      ])
    }
  }

  const handleUpdateQty = (key, delta) => {
    setCartItems(prev => {
      return prev
        .map(item => {
          if (item.key === key) {
            const newQty = item.quantity + delta
            return newQty > 0 ? { ...item, quantity: newQty } : null
          }
          return item
        })
        .filter(Boolean)
    })
  }

  const handleRemoveItem = (key) => {
    setCartItems(prev => prev.filter(item => item.key !== key))
  }

  const totalItemsCount = cartItems.reduce((acc, curr) => acc + curr.quantity, 0)
  const totalPrice = cartItems.reduce((acc, curr) => acc + curr.harga * curr.quantity, 0)

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (buyerType === 'account' && !selectedFan) {
      webAlert.warning('Pilih Akun Fan', 'Cari dan pilih akun fan terlebih dahulu, atau ganti ke mode Guest.')
      return
    }

    const effectiveName = (buyerType === 'account' ? selectedFan?.nama : namaLengkap || '').trim()
    if (!effectiveName) {
      webAlert.warning('Nama Pembeli Wajib', 'Silakan isi nama pembeli merchandise.')
      return
    }

    if (cartItems.length === 0) {
      webAlert.warning('Keranjang Kosong', 'Pilih minimal satu item merchandise untuk dimasukkan ke order.')
      return
    }

    if (deliveryMethod === 'shipping') {
      if (!shippingAddress.trim() || shippingAddress.trim().length < 5) {
        webAlert.warning('Alamat Belum Lengkap', 'Harap masukkan alamat pengiriman minimal 5 karakter.')
        return
      }
      if (!shippingCity.trim() || shippingCity.trim().length < 2) {
        webAlert.warning('Kota Belum Diisi', 'Harap masukkan nama kota / kabupaten pengiriman.')
        return
      }
    }

    setSubmitting(true)
    try {
      const payload = {
        user_id: buyerType === 'account' ? (selectedFan?.id || null) : null,
        email: buyerType === 'account' ? (selectedFan?.email || null) : null,
        nama_lengkap: effectiveName,
        whatsapp: whatsapp.trim() || '-',
        instagram: instagram.trim() || null,
        status,
        delivery_method: deliveryMethod,
        shipping_address: deliveryMethod === 'shipping' ? shippingAddress.trim() : null,
        shipping_city: deliveryMethod === 'shipping' ? shippingCity.trim() : null,
        shipping_postal_code: deliveryMethod === 'shipping' && shippingPostalCode ? shippingPostalCode.trim() : null,
        shipping_courier: deliveryMethod === 'shipping' && shippingCourier ? shippingCourier.trim() : null,
        tracking_number: deliveryMethod === 'shipping' && trackingNumber ? trackingNumber.trim() : null,
        catatan: catatan.trim() || null,
        items: cartItems.map(i => ({
          merchandise_id: i.merchandise_id,
          nama: i.nama,
          harga: i.harga,
          quantity: i.quantity,
          size: i.size || null
        }))
      }

      await api.post('/merch-orders', payload)

      webAlert.success('Order Merch Berhasil!', `Pesanan atas nama ${payload.nama_lengkap} berhasil disimpan ke database.`)

      if (onSuccess) onSuccess()
      onClose()
    } catch (error) {
      console.error('Error creating merch order:', error)
      webAlert.error('Gagal Menyimpan Order', error.response?.data?.error || error.message || 'Terjadi kesalahan pada server.')
    } finally {
      setSubmitting(false)
    }
  }

  const renderFanAvatar = (fan, sizeClass = 'w-8 h-8', textClass = 'text-xs') => {
    const avatarUrl = fan?.image_url || fan?.avatar_url
    return (
      <div className={`relative ${sizeClass} shrink-0`}>
        {avatarUrl ? (
          <img
            src={getAssetPath(avatarUrl)}
            alt={fan?.nama || 'Fan'}
            onError={(e) => {
              e.target.onerror = null
              e.target.style.display = 'none'
              const fb = e.target.parentElement?.querySelector('.avatar-fb')
              if (fb) fb.style.display = 'flex'
            }}
            className={`${sizeClass} rounded-full object-cover border border-[var(--primary)]/40`}
          />
        ) : null}
        <div
          className={`avatar-fb ${sizeClass} rounded-full bg-[var(--primary)]/20 border border-[var(--primary)]/40 flex items-center justify-center font-black ${textClass} text-[var(--primary)]`}
          style={{ display: avatarUrl ? 'none' : 'flex' }}
        >
          {fan?.nama?.charAt(0)?.toUpperCase() || 'F'}
        </div>
      </div>
    )
  }

  const renderStep1Identity = () => (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 space-y-3.5">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-2.5">
        <span className="text-xs font-black text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2">
          <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-[var(--primary)] text-white text-[10px] font-black">1</span>
          Identitas Pembeli
        </span>
      </div>

      <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[var(--surface-track)] border border-[var(--border)] p-1">
        <button
          type="button"
          onClick={() => handleSwitchBuyerType('account')}
          className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
            buyerType === 'account'
              ? 'bg-[var(--primary)] text-white shadow-sm'
              : 'text-[#3A2D24] dark:text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <FaUserCheck className="text-xs shrink-0" />
          <span>Akun Fan Terdaftar</span>
        </button>
        <button
          type="button"
          onClick={() => handleSwitchBuyerType('guest')}
          className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
            buyerType === 'guest'
              ? 'bg-[var(--primary)] text-white shadow-sm'
              : 'text-[#3A2D24] dark:text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <FaUser className="text-[11px] shrink-0" />
          <span>Guest / Tanpa Akun</span>
        </button>
      </div>

      {buyerType === 'account' ? (
        selectedFan ? (
          <div className="flex items-center gap-2.5 px-3 py-2.5 bg-emerald-500/15 border border-emerald-500/50 rounded-xl">
            {renderFanAvatar(selectedFan, 'w-9 h-9', 'text-xs')}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <p className="text-xs font-black text-[var(--text-primary)] truncate">{selectedFan.nama}</p>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-white bg-emerald-600 px-2 py-0.5 rounded-md shrink-0">
                  <FaCheckCircle className="text-[9px]" /> Akun Terhubung
                </span>
              </div>
              <p className="text-[10px] text-[var(--text-secondary)] truncate mt-0.5">
                Fan #{selectedFan.fan_code || '-'}{selectedFan.email ? ` · ${selectedFan.email}` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClearFan}
              className="h-8 px-2.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--danger)]/15 text-[var(--text-secondary)] hover:text-[var(--danger)] border border-[var(--pill-border)] text-[11px] font-bold flex items-center gap-1 transition active:scale-95 shrink-0"
              title="Ganti akun fan"
            >
              <FaTimes className="text-[10px]" /> Ganti
            </button>
          </div>
        ) : (
          <div className="space-y-1.5">
            <div className="relative" data-merch-fan-search="true">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--primary)] pointer-events-none">
                {fanSearchLoading ? (
                  <span className="w-3.5 h-3.5 border-2 border-[var(--primary)] border-t-transparent rounded-full animate-spin block" />
                ) : (
                  <FaSearch className="text-xs" />
                )}
              </span>
              <input
                type="text"
                placeholder="Cari akun fan (nama / Fan ID / email)..."
                value={fanSearchQuery}
                onChange={(e) => handleFanSearch(e.target.value)}
                onFocus={() => fanSearchResults.length > 0 && setShowFanDropdown(true)}
                className="w-full pl-8 pr-3 py-2.5 bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)] text-xs font-semibold rounded-xl placeholder:text-[var(--input-placeholder)] focus:bg-[var(--input-bg-focus)] focus:border-[var(--input-focus)] focus:outline-none transition"
              />
              {showFanDropdown && fanSearchResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-[var(--surface)] border border-[var(--primary)]/50 rounded-xl shadow-xl z-50 overflow-hidden max-h-52 overflow-y-auto">
                  {fanSearchResults.map((fan) => (
                    <button
                      key={fan.id}
                      type="button"
                      onClick={() => handleSelectFan(fan)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-[var(--primary)]/15 active:bg-[var(--primary)]/25 transition text-left border-b border-[var(--border)] last:border-0"
                    >
                      {renderFanAvatar(fan, 'w-7 h-7', 'text-[10px]')}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-[var(--text-primary)] truncate">{fan.nama}</p>
                        <p className="text-[10px] text-[var(--text-secondary)] truncate">
                          Fan #{fan.fan_code || '-'}{fan.whatsapp ? ` · ${fan.whatsapp}` : ''}
                        </p>
                      </div>
                      <span className="text-[10px] text-white bg-[var(--primary)] px-2.5 py-1 rounded-lg font-bold shrink-0">
                        Pilih
                      </span>
                    </button>
                  ))}
                </div>
              )}
              {showFanDropdown && !fanSearchLoading && fanSearchQuery.trim().length >= 2 && fanSearchResults.length === 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-[var(--surface)] border border-[var(--border)] rounded-xl shadow-xl z-50 px-3 py-2.5 text-xs text-[var(--text-secondary)]">
                  Akun fan tidak ditemukan.
                </div>
              )}
            </div>
            <p className="text-[11px] text-[var(--text-secondary)]">
              Order akan otomatis masuk ke riwayat akun Fan ID pembeli.
            </p>
          </div>
        )
      ) : (
        <div>
          <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
            Nama Lengkap <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={namaLengkap}
            onChange={e => setNamaLengkap(e.target.value)}
            placeholder="Ketik nama pembeli / guest..."
            className="w-full px-3 py-2.5 bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)] placeholder:text-[var(--input-placeholder)] text-xs rounded-xl focus:outline-none focus:bg-[var(--input-bg-focus)] focus:border-[var(--input-focus)]"
            required={buyerType === 'guest'}
          />
        </div>
      )}

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
            No. WhatsApp
          </label>
          <input
            type="text"
            value={whatsapp}
            onChange={e => setWhatsapp(e.target.value)}
            placeholder="08xxxxxxxxxx"
            className="w-full px-3 py-2 bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)] placeholder:text-[var(--input-placeholder)] text-xs font-mono rounded-xl focus:outline-none focus:bg-[var(--input-bg-focus)] focus:border-[var(--input-focus)]"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
            Instagram <span className="font-normal text-[10px] text-[var(--text-secondary)]">(opsional)</span>
          </label>
          <input
            type="text"
            value={instagram}
            onChange={e => setInstagram(e.target.value)}
            placeholder="@username"
            className="w-full px-3 py-2 bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)] placeholder:text-[var(--input-placeholder)] text-xs rounded-xl focus:outline-none focus:bg-[var(--input-bg-focus)] focus:border-[var(--input-focus)]"
          />
        </div>
      </div>
    </div>
  )

  const renderStep2Catalog = () => (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-[var(--border)] pb-2.5">
        <span className="text-xs font-black text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-[var(--primary)] text-white text-[10px] font-black">2</span>
          Pilih Merchandise
        </span>

        <div className="relative flex-1 sm:max-w-[240px]">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] text-[11px] pointer-events-none" />
          <input
            type="text"
            value={merchSearch}
            onChange={e => setMerchSearch(e.target.value)}
            placeholder="Cari cepat produk..."
            className="w-full pl-8 pr-7 py-1.5 bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)] text-xs rounded-lg placeholder:text-[var(--input-placeholder)] focus:outline-none focus:bg-[var(--input-bg-focus)] focus:border-[var(--input-focus)]"
          />
          {merchSearch && (
            <button
              type="button"
              onClick={() => setMerchSearch('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              aria-label="Hapus pencarian"
            >
              <FaTimes size={10} />
            </button>
          )}
        </div>
      </div>

      <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1 pb-2 custom-scrollbar">
        {filteredCatalog.length > 0 ? (
          filteredCatalog.map((item) => {
            const validSizes = Array.isArray(item.sizes) ? item.sizes.map(s => String(s || '').trim()).filter(Boolean) : []
            const hasSizes = validSizes.length > 0
            const currentChosenSize = selectedSizes[item.id] || (hasSizes ? validSizes[0] : null)
            const extraSizePrice = currentChosenSize && item.size_prices ? (Number(item.size_prices[currentChosenSize]) || 0) : 0
            const activeUnitPrice = (Number(item.harga) || 0) + extraSizePrice

            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 p-3 bg-[var(--surface-sub)] border border-[var(--border-sub)] rounded-xl hover:border-[#C4B5A2] dark:hover:border-[var(--primary)]/40 transition"
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  {item.gambar_url ? (
                    <img
                      src={getAssetPath(item.gambar_url)}
                      alt={item.nama}
                      className="w-11 h-11 object-cover rounded-lg border border-[var(--border-sub)] shrink-0"
                      onError={e => { e.target.src = '/images/members/placeholder.webp' }}
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-lg bg-[var(--surface)] border border-[var(--border-sub)] flex items-center justify-center text-[var(--text-secondary)] shrink-0">
                      <FaBox size={14} />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-sm text-[var(--text-primary)] leading-snug">{item.nama}</p>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="text-sm font-bold text-[var(--primary-text)] tabular-nums">
                        Rp {activeUnitPrice.toLocaleString('id-ID')}
                      </span>
                      <span className="text-[12.5px] text-[var(--text-secondary)]">·</span>
                      <span className={`text-[12.5px] font-mono font-semibold px-2 py-0.5 rounded ${
                        item.stok > 0 ? 'bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-500/15 dark:text-emerald-400' : 'bg-[#FEE2E2] text-[#7F1D1D] dark:bg-red-500/15 dark:text-red-400'
                      }`}>
                        {item.stok ? `Stok: ${item.stok}` : 'PO'}
                      </span>
                    </div>

                    {hasSizes && (
                      <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                        <span className="text-[12.5px] font-bold text-[var(--text-secondary)]">Size:</span>
                        {validSizes.map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setSelectedSizes({ ...selectedSizes, [item.id]: s })}
                            className={`px-2.5 py-1 rounded-md text-[12.5px] font-bold transition border ${
                              currentChosenSize === s
                                ? 'bg-[var(--primary)] text-white border-[var(--primary)] shadow-sm'
                                : 'bg-[var(--surface)] border-[var(--pill-border)] text-[#3A2D24] dark:text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--primary)]/50'
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleAddItem(item)}
                  className="px-3.5 py-2 rounded-xl bg-[var(--primary)] text-white text-xs font-bold hover:bg-[var(--primary-hover)] transition shadow-sm shrink-0 flex items-center gap-1.5 active:scale-95"
                >
                  <FaPlus size={10} /> Tambah
                </button>
              </div>
            )
          })
        ) : (
          <p className="text-xs text-[var(--text-secondary)] italic text-center py-6">
            {merch && merch.length > 0 ? 'Produk tidak ditemukan.' : 'Tidak ada data merchandise di database.'}
          </p>
        )}
      </div>
    </div>
  )

  const renderStep3StatusDelivery = () => (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 space-y-3.5">
      <span className="text-xs font-black text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2 border-b border-[var(--border)] pb-2.5">
        <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-[var(--primary)] text-white text-[10px] font-black">3</span>
        Status, Pengiriman &amp; Catatan
      </span>

      <div>
        <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
          Status Pembayaran <span className="text-red-400">*</span>
        </label>
        <CustomSelect
          value={status}
          onChange={e => setStatus(e.target.value)}
          options={[
            { value: 'paid', label: 'Lunas / Terverifikasi (Paid)' },
            { value: 'pending', label: 'Pending (Menunggu Bayar)' },
            { value: 'completed', label: 'Selesai (Barang Diterima)' }
          ]}
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
          Metode Penyerahan <span className="text-red-400">*</span>
        </label>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setDeliveryMethod('pickup_event')}
            className={`p-3 rounded-xl text-left transition flex items-center gap-2.5 text-xs font-bold ${
              deliveryMethod === 'pickup_event'
                ? 'bg-[var(--delivery-active-bg)] border-[1.5px] border-[var(--delivery-active-border)] text-[var(--delivery-active-text)]'
                : 'bg-[var(--surface-sub)] border border-[var(--pill-border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <FaStore className="shrink-0" />
            <div>
              <div>Ambil di Booth</div>
              <p className="text-[10px] font-normal text-[var(--text-secondary)]">Venue Event</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setDeliveryMethod('shipping')}
            className={`p-3 rounded-xl text-left transition flex items-center gap-2.5 text-xs font-bold ${
              deliveryMethod === 'shipping'
                ? 'bg-[var(--delivery-active-bg)] border-[1.5px] border-[var(--delivery-active-border)] text-[var(--delivery-active-text)]'
                : 'bg-[var(--surface-sub)] border border-[var(--pill-border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <FaTruck className="shrink-0" />
            <div>
              <div>Dikirim Alamat</div>
              <p className="text-[10px] font-normal text-[var(--text-secondary)]">Ekspedisi Kurir</p>
            </div>
          </button>
        </div>
      </div>

      {deliveryMethod === 'shipping' && (
        <div className="space-y-2.5 p-3 rounded-xl bg-[var(--surface-sub)] border border-[var(--border-sub)]">
          <div>
            <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
              Alamat Lengkap <span className="text-red-400">*</span>
            </label>
            <textarea
              rows={2}
              value={shippingAddress}
              onChange={e => setShippingAddress(e.target.value)}
              placeholder="Jalan, No. rumah, RT/RW, Kecamatan"
              className="w-full px-3 py-2 bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)] placeholder:text-[var(--input-placeholder)] text-xs rounded-xl focus:outline-none focus:bg-[var(--input-bg-focus)] focus:border-[var(--input-focus)] resize-none"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                Kota / Kab <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={shippingCity}
                onChange={e => setShippingCity(e.target.value)}
                placeholder="Bandung, Jakarta..."
                className="w-full px-3 py-2 bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)] placeholder:text-[var(--input-placeholder)] text-xs rounded-xl focus:outline-none focus:bg-[var(--input-bg-focus)] focus:border-[var(--input-focus)]"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                Kode Pos
              </label>
              <input
                type="text"
                value={shippingPostalCode}
                onChange={e => setShippingPostalCode(e.target.value)}
                placeholder="40135"
                className="w-full px-3 py-2 bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)] placeholder:text-[var(--input-placeholder)] text-xs font-mono rounded-xl focus:outline-none focus:bg-[var(--input-bg-focus)] focus:border-[var(--input-focus)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                Kurir
              </label>
              <input
                type="text"
                value={shippingCourier}
                onChange={e => setShippingCourier(e.target.value)}
                placeholder="JNE, J&T"
                className="w-full px-3 py-2 bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)] placeholder:text-[var(--input-placeholder)] text-xs rounded-xl focus:outline-none focus:bg-[var(--input-bg-focus)] focus:border-[var(--input-focus)]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                Nomor Resi
              </label>
              <input
                type="text"
                value={trackingNumber}
                onChange={e => setTrackingNumber(e.target.value)}
                placeholder="Resi"
                className="w-full px-3 py-2 bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)] placeholder:text-[var(--input-placeholder)] text-xs font-mono rounded-xl focus:outline-none focus:bg-[var(--input-bg-focus)] focus:border-[var(--input-focus)]"
              />
            </div>
          </div>
        </div>
      )}

      <div>
        <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
          Catatan Transaksi <span className="font-normal text-[10px] text-[var(--text-secondary)]">(opsional)</span>
        </label>
        <textarea
          rows={2}
          value={catatan}
          onChange={e => setCatatan(e.target.value)}
          placeholder="Catatan pembelian atau permintaan khusus..."
          className="w-full px-3 py-2 bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)] placeholder:text-[var(--input-placeholder)] text-xs rounded-xl focus:outline-none focus:bg-[var(--input-bg-focus)] focus:border-[var(--input-focus)] resize-none"
        />
      </div>
    </div>
  )

  const displayBuyerName = buyerType === 'account'
    ? (selectedFan?.nama || 'Belum pilih akun')
    : (namaLengkap.trim() || 'Guest belum diisi')

  const renderSummaryPanel = () => (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 space-y-3.5">
      <div className="flex items-center justify-between border-b border-[var(--border)] pb-2.5">
        <span className="text-[13px] font-black text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-1.5">
          <FaClipboardList className="text-[var(--primary-text)] text-sm" /> Ringkasan Pesanan
        </span>
        <span className="px-2.5 py-0.5 rounded-md bg-[var(--surface-sub)] border border-[var(--border-sub)] text-[12.5px] font-bold text-[var(--primary-text)] tabular-nums">
          {totalItemsCount} item
        </span>
      </div>

      <div className="p-3.5 rounded-xl bg-[var(--surface-sub)] border border-[var(--border-sub)] space-y-1.5 text-[13px]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[var(--text-secondary)] font-medium">Pembeli</span>
          <span className="font-bold text-[var(--text-primary)] truncate max-w-[200px]">{displayBuyerName}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[var(--text-secondary)] font-medium">Tipe &amp; Serah Terima</span>
          <span className="font-semibold text-[var(--text-primary)]">
            {buyerType === 'account' ? 'Akun Fan' : 'Guest'} · {deliveryMethod === 'shipping' ? 'Dikirim' : 'Booth'}
          </span>
        </div>
      </div>

      {cartItems.length === 0 ? (
        <div className="p-6 text-center text-[13px] text-[var(--text-secondary)] italic bg-[var(--surface-sub)] border-[1.5px] border-dashed border-[var(--border-dashed)] rounded-xl">
          Belum ada item dipilih. Klik tombol <span className="text-[var(--primary-text)] font-bold">+ Tambah</span> di daftar katalog.
        </div>
      ) : (
        <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1 pb-2 custom-scrollbar">
          {cartItems.map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between gap-2.5 bg-[var(--surface-sub)] border border-[var(--border-sub)] p-3 rounded-xl text-[13px]"
            >
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm text-[var(--text-primary)] truncate">{item.nama}</p>
                <div className="flex items-center gap-1.5 mt-0.5 text-[12.5px] text-[var(--text-secondary)]">
                  {item.size && (
                    <span className="bg-[var(--surface)] px-2 py-0.5 rounded border border-[var(--border-sub)] font-bold text-[var(--primary-text)]">
                      Size {item.size}
                    </span>
                  )}
                  <span className="tabular-nums font-medium">@ Rp {item.harga.toLocaleString('id-ID')}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="flex items-center bg-[var(--surface)] rounded-lg border border-[var(--border-sub)]">
                  <button
                    type="button"
                    onClick={() => handleUpdateQty(item.key, -1)}
                    className="p-1.5 text-[var(--text-secondary)] hover:text-red-400 transition"
                    aria-label="Kurangi jumlah"
                  >
                    <FaMinus size={9} />
                  </button>
                  <span className="px-2 text-xs font-bold font-mono text-[var(--text-primary)] tabular-nums">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleUpdateQty(item.key, 1)}
                    className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--primary)] transition"
                    aria-label="Tambah jumlah"
                  >
                    <FaPlus size={9} />
                  </button>
                </div>

                <div className="text-right w-20">
                  <span className="font-mono font-bold text-[var(--primary-text)] text-xs tabular-nums">
                    Rp {(item.harga * item.quantity).toLocaleString('id-ID')}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveItem(item.key)}
                  className="p-1.5 text-[var(--text-secondary)] hover:text-red-400 transition"
                  title="Hapus item"
                >
                  <FaTrash size={11} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">Total Tagihan</span>
        <span className="text-lg font-black text-[var(--primary-text)] font-mono tabular-nums">
          Rp {totalPrice.toLocaleString('id-ID')}
        </span>
      </div>
    </div>
  )

  return (
    <>
      <div className="fixed inset-0 z-50 hidden md:flex flex-col bg-[var(--background)] animate-fade-in overflow-hidden">
        <form
          onSubmit={handleSubmit}
          className="flex flex-col h-full w-full overflow-hidden"
        >
          <div className="px-8 py-4 bg-[var(--surface)] border-b border-[var(--border)] flex items-center justify-between shrink-0 shadow-sm">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--border)] rounded-xl transition mr-1"
                title="Kembali"
              >
                <FaArrowLeft size={15} />
              </button>
              <div className="w-10 h-10 rounded-xl bg-[var(--primary)]/15 border border-[var(--primary)]/30 flex items-center justify-center text-[var(--primary-text)] text-lg shrink-0">
                <FaBox />
              </div>
              <div>
                <h3 className="text-base font-black text-[var(--text-primary)] uppercase tracking-tight flex items-center gap-2">
                  Input Order Merch
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  Isi identitas pembeli, pilih produk, lalu atur status &amp; pengiriman.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-xl hover:bg-[var(--border)] transition ml-1"
              title="Tutup"
            >
              <FaTimes size={16} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
            <div className="max-w-6xl mx-auto w-full">
              <div className="grid grid-cols-12 gap-8 items-start">
                <div className="col-span-7 space-y-5">
                  {renderStep1Identity()}
                  {renderStep2Catalog()}
                  {renderStep3StatusDelivery()}
                </div>

                <div className="col-span-5 lg:sticky lg:top-0">
                  {renderSummaryPanel()}
                </div>
              </div>
            </div>
          </div>

          <div className="px-8 py-4 bg-[var(--surface)] border-t border-[var(--border)] flex items-center justify-between shrink-0 shadow-lg">
            <div className="max-w-6xl mx-auto w-full flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-3">
                <span className="text-xs text-[var(--text-secondary)] font-bold uppercase tracking-wider">Total Tagihan:</span>
                <span className="text-xl font-black text-[var(--primary-text)] font-mono tabular-nums">
                  Rp {totalPrice.toLocaleString('id-ID')}
                </span>
                <span className="text-xs text-[var(--text-secondary)]">({totalItemsCount} item)</span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2.5 rounded-xl bg-[var(--surface)] hover:bg-[#F3EDE4] dark:hover:bg-[var(--surface-sub)] border border-[var(--border-cancel)] text-xs font-bold text-[#2B2018] dark:text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition active:scale-95"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting || cartItems.length === 0}
                  className="px-7 py-2.5 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs font-black transition shadow-lg active:scale-95 flex items-center gap-2 disabled:bg-[var(--btn-disabled-bg)] disabled:text-[var(--btn-disabled-text)] disabled:opacity-100 disabled:shadow-none disabled:cursor-not-allowed"
                >
                  {submitting ? 'Menyimpan...' : 'Simpan Order Merch'}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>

      <div className="fixed inset-0 z-50 md:hidden flex flex-col justify-end bg-black/85">
        <div className="absolute inset-0" onClick={onClose} />
        <form
          onSubmit={handleSubmit}
          className="relative w-full max-h-[92vh] bg-[var(--background)] border-t border-[var(--border)] rounded-t-3xl shadow-2xl flex flex-col overflow-hidden z-10 animate-slide-up"
        >
          <div className="w-12 h-1.5 bg-[var(--border)] rounded-full mx-auto my-3 shrink-0" />

          <div className="px-5 py-3 bg-[var(--surface)] border-y border-[var(--border)] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <FaBox className="text-[var(--primary-text)] text-sm" />
              <h3 className="text-base font-black text-[var(--text-primary)] uppercase tracking-tight">
                Input Order Merch
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-lg hover:bg-[var(--border)] transition"
            >
              <FaTimes size={16} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
            {renderStep1Identity()}
            {renderStep2Catalog()}
            {renderStep3StatusDelivery()}
            {renderSummaryPanel()}
          </div>

          <div className="p-4 bg-[var(--surface)] border-t border-[var(--border)] flex items-center justify-between gap-3 shrink-0">
            <div>
              <div className="text-[10px] text-[var(--text-secondary)]">Total ({totalItemsCount} item)</div>
              <div className="text-sm font-black text-[var(--primary-text)] font-mono tabular-nums">
                Rp {totalPrice.toLocaleString('id-ID')}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-2.5 rounded-xl bg-[var(--surface)] hover:bg-[#F3EDE4] dark:hover:bg-[var(--surface-sub)] border border-[var(--border-cancel)] text-xs font-bold text-[#2B2018] dark:text-[var(--text-secondary)] active:scale-95"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting || cartItems.length === 0}
                className="px-4 py-2.5 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs font-black shadow-lg active:scale-95 disabled:bg-[var(--btn-disabled-bg)] disabled:text-[var(--btn-disabled-text)] disabled:opacity-100 disabled:shadow-none disabled:cursor-not-allowed"
              >
                {submitting ? 'Menyimpan...' : 'Simpan Order Merch'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </>
  )
}

export default ManualMerchOrderModal
