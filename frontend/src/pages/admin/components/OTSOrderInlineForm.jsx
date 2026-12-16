import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { webAlert } from '../../../lib/webAlert'
import {
  FaTimes,
  FaPlus,
  FaMinus,
  FaCheckCircle,
  FaMoneyBillWave,
  FaQrcode,
  FaUsers,
  FaChevronUp,
  FaChevronDown,
  FaSearch,
  FaUserCheck,
  FaUser,
  FaTimesCircle,
  FaImage,
  FaCalendarAlt
} from 'react-icons/fa'
import api from '../../../lib/api'
import { formatMemberName } from '../../../lib/memberUtils'
import { getAssetPath } from '../../../lib/pathUtils'
import CustomSelect from './CustomSelect'
import { getNearestUpcomingEvent } from '../eventFilterUtils'

const OTSOrderInlineForm = ({
  members = [],
  merch = [],
  events = [],
  defaultEventId = '',
  isFollowingAllFilter = false,
  onClose,
  onSuccess,
  onCartChange,
  hargaOtsPerMember = 25000,
  hargaOtsNonMember = 25000,
  hargaOtsGrup = 30000,
  hargaOtsGrupNonMember = 30000,
  hargaChekiGrupOts = 0,
  hargaChekiGrupOtsNonMember = 0,
  mode = 'admin',
  regularChekiEnabled = true,
  wideChekiEnabled = false,
  chekiGrupEnabled = false,
  fanUser = null,
  paymentEnableCash = true,
  paymentEnableQris = true,
  paymentEnableTf = false,
}) => {
  const validEvents = useMemo(() => {
    if (!events || events.length === 0) return []
    const months = { 'Januari': 0, 'Februari': 1, 'Maret': 2, 'April': 3, 'Mei': 4, 'Juni': 5, 'Juli': 6, 'Agustus': 7, 'September': 8, 'Oktober': 9, 'November': 10, 'Desember': 11 }

    const eligible = events.filter(e => {
      const isSpecial = e.is_special || e.type === 'special'
      return !isSpecial || Boolean(e.ots_enabled)
    })

    const active = eligible
      .filter(e => !e.is_past)
      .sort((a, b) => {
        const da = new Date(a.tahun, months[a.bulan] || 0, a.tanggal)
        const db = new Date(b.tahun, months[b.bulan] || 0, b.tanggal)
        return da - db
      })

    if (active.length > 0) return active
    return eligible
  }, [events])

  const resolvedNearestEvent = useMemo(
    () => getNearestUpcomingEvent(validEvents.length > 0 ? validEvents : events),
    [validEvents, events]
  )

  const resolvedAdminEvent = useMemo(() => {
    if (defaultEventId && defaultEventId !== 'all') {
      const match = events.find((e) => String(e.id) === String(defaultEventId))
      if (match) return match
    }
    return resolvedNearestEvent
  }, [events, defaultEventId, resolvedNearestEvent])

  const initialEventId = () => {
    if (mode === 'admin') {
      return resolvedAdminEvent?.id || ''
    }
    if (defaultEventId && defaultEventId !== 'all') {
      const match = events.find(e => String(e.id) === String(defaultEventId))
      if (match) return match.id
    }
    return validEvents.length > 0 ? validEvents[0].id : ''
  }

  const defaultPayment = (() => {
    if (paymentEnableCash) return 'Cash'
    if (paymentEnableQris) return 'QR'
    return 'Cash'
  })()

  const [buyerMode, setBuyerMode] = useState('member')

  const [formData, setFormData] = useState({
    nama_lengkap: mode === 'user' && fanUser ? fanUser.nama : '',
    user_id: mode === 'user' && fanUser ? fanUser.id : undefined,
    event_id: initialEventId(),
    payment_method: defaultPayment,
    items: []
  })

  useEffect(() => {
    if (mode === 'admin') {
      const targetId = resolvedAdminEvent?.id || ''
      if (targetId && String(formData.event_id) !== String(targetId)) {
        setFormData((prev) => ({
          ...prev,
          event_id: targetId,
          items: prev.event_id ? [] : prev.items
        }))
      }
      return
    }

    if (!formData.event_id && validEvents.length > 0) {
      setFormData((prev) => ({ ...prev, event_id: validEvents[0].id }))
    }
  }, [mode, resolvedAdminEvent, validEvents, formData.event_id])

  const [submitting, setSubmitting] = useState(false)
  const [cartExpanded, setCartExpanded] = useState(false)

  const [fanSearchQuery, setFanSearchQuery] = useState('')
  const [fanSearchResults, setFanSearchResults] = useState([])
  const [fanSearchLoading, setFanSearchLoading] = useState(false)
  const [selectedFan, setSelectedFan] = useState(null)
  const [showFanDropdown, setShowFanDropdown] = useState(false)
  const fanSearchDebounce = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target?.closest?.('[data-fan-search="true"]')) {
        setShowFanDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleFanSearch = useCallback((query) => {
    setFanSearchQuery(query)
    if (fanSearchDebounce.current) clearTimeout(fanSearchDebounce.current)
    if (query.length < 2) {
      setFanSearchResults([])
      setShowFanDropdown(false)
      return
    }
    fanSearchDebounce.current = setTimeout(async () => {
      setFanSearchLoading(true)
      try {
        const res = await api.get(`/users/search?q=${encodeURIComponent(query)}`)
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
    setBuyerMode('member')
    setSelectedFan(fan)
    setFormData(prev => ({ ...prev, nama_lengkap: fan.nama, user_id: fan.id }))
    setFanSearchQuery('')
    setFanSearchResults([])
    setShowFanDropdown(false)
  }

  const handleClearFan = () => {
    setSelectedFan(null)
    setFormData(prev => ({ ...prev, nama_lengkap: '', user_id: undefined }))
  }

  const handleSwitchBuyerMode = (nextMode) => {
    setBuyerMode(nextMode)
    setFanSearchQuery('')
    setFanSearchResults([])
    setShowFanDropdown(false)
    if (nextMode === 'non_member') {
      setSelectedFan(null)
      setFormData(prev => ({
        ...prev,
        nama_lengkap: prev.user_id ? '' : prev.nama_lengkap,
        user_id: undefined
      }))
    } else {
      setSelectedFan(null)
      setFormData(prev => ({ ...prev, nama_lengkap: '', user_id: undefined }))
    }
  }

  useEffect(() => {
    if (onCartChange) {
      onCartChange(formData.items.length)
    }
  }, [formData.items.length, onCartChange])

  const isMemberBuyer = mode === 'user' ? Boolean(fanUser?.id) : Boolean(selectedFan?.id || formData.user_id)
  const selectedEvent = events.find(e => e.id === formData.event_id)
  const effectiveOtsRegularPrice = (() => {
    if (selectedEvent && (selectedEvent.is_special || selectedEvent.type === 'special')) {
      const sp = Number(selectedEvent.harga_cheki_ots) || Number(selectedEvent.harga_cheki_po)
      if (sp > 0) return sp
    }
    const base = isMemberBuyer ? hargaOtsPerMember : (hargaOtsNonMember || hargaOtsPerMember)
    return parseInt(base, 10)
  })()
  const effectiveOtsWidePrice = parseInt(
    isMemberBuyer ? hargaOtsGrup : (hargaOtsGrupNonMember || hargaOtsGrup),
    10
  )
  const effectiveOtsGrupPrice = parseInt(
    isMemberBuyer ? hargaChekiGrupOts : (hargaChekiGrupOtsNonMember || hargaChekiGrupOts),
    10
  )

  useEffect(() => {
    setFormData(prev => {
      if (!prev.items || prev.items.length === 0) return prev
      let changed = false
      const updated = prev.items.map(itm => {
        const t = itm.cheki_type || 'regular'
        if (t === 'merch') return itm
        const targetPrice =
          t === 'grup' ? effectiveOtsGrupPrice
            : t === 'wide' ? effectiveOtsWidePrice
              : effectiveOtsRegularPrice
        if (itm.price !== targetPrice) {
          changed = true
          return { ...itm, price: targetPrice }
        }
        return itm
      })
      return changed ? { ...prev, items: updated } : prev
    })
  }, [effectiveOtsRegularPrice, effectiveOtsWidePrice, effectiveOtsGrupPrice])

  const isGroupMember = (m) => {
    if (!m) return false
    const slug = (m.member_id || '').toLowerCase()
    const name = (m.nama_panggung || '').toLowerCase().trim()
    return slug === 'group' || slug === 'kohisekai' || name === 'kohi sekai' || m.order_index === 999
  }

  const activeMembersInLineup = members.filter(member => {
    if (member.hadir === false) return false
    if (isGroupMember(member)) return true
    if (selectedEvent && Array.isArray(selectedEvent.event_lineup) && selectedEvent.event_lineup.length > 0) {
      const allowedIds = selectedEvent.event_lineup.map(l => String(l.member_id || l.members?.id || l.members?.member_id))
      const memberIdStr = String(member.id)
      const memberSlugStr = String(member.member_id || '')
      return allowedIds.includes(memberIdStr) || allowedIds.includes(memberSlugStr)
    }
    return true
  })

  const groupMember = activeMembersInLineup.find(isGroupMember)
  const individualMembers = activeMembersInLineup.filter(m => !isGroupMember(m))

  const addItem = (member, chekiType = 'regular') => {
    const isGrupCard = chekiType === 'grup'
    let price = 0
    let displayName = ''

    if (chekiType === 'regular') {
      price = effectiveOtsRegularPrice
      displayName = `Regular Cheki ${formatMemberName(member.nama_panggung)}`
    } else if (chekiType === 'wide') {
      price = effectiveOtsWidePrice
      displayName = `Wide Cheki ${formatMemberName(member.nama_panggung)}`
    } else if (chekiType === 'grup') {
      price = effectiveOtsGrupPrice
      displayName = 'Cheki Grup (Semua Member)'
    }

    const keyMember = isGrupCard ? 'grup' : member.id
    const existingIndex = formData.items.findIndex(
      item => item.member_id === keyMember && (item.cheki_type || 'regular') === chekiType
    )
    if (existingIndex > -1) {
      const updated = [...formData.items]
      updated[existingIndex].quantity += 1
      setFormData({ ...formData, items: updated })
    } else {
      setFormData({
        ...formData,
        items: [...formData.items, {
          member_id: keyMember,
          cheki_type: chekiType,
          name: displayName,
          price,
          quantity: 1
        }]
      })
    }
  }

  const updateQuantity = (index, delta) => {
    const updated = [...formData.items]
    const newQty = updated[index].quantity + delta
    if (newQty <= 0) {
      removeItem(index)
    } else {
      updated[index].quantity = newQty
      setFormData({ ...formData, items: updated })
    }
  }

  const removeItem = (index) => {
    setFormData({ ...formData, items: formData.items.filter((_, i) => i !== index) })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.event_id) {
      webAlert.warning('Pilih Event', 'Silakan tentukan event terlebih dahulu.')
      return
    }
    if (formData.items.length === 0) {
      webAlert.warning('Belum Ada Item', 'Pilih minimal satu tiket cheki.')
      return
    }
    if (!formData.nama_lengkap || formData.nama_lengkap.trim() === '') {
      webAlert.warning('Nama Pembeli Wajib', 'Nama pembeli wajib diisi.')
      return
    }

    setSubmitting(true)
    try {
      const payload = { ...formData }
      if (mode === 'user' && fanUser) {
        payload.user_id = fanUser.id
        payload.nama_lengkap = fanUser.nama
      }

      const endpoint = mode === 'user' ? '/orders/ots-user' : '/orders/ots'
      await api.post(endpoint, payload)

      const title = mode === 'user' ? 'Order OTS Diajukan!' : 'Order OTS Berhasil!'
      const textMsg = mode === 'user'
        ? `Order untuk ${payload.nama_lengkap} berhasil diajukan. Silakan tunggu konfirmasi admin di venue.`
        : `Order untuk ${payload.nama_lengkap} berhasil disimpan.`

      webAlert.success(title, textMsg, { timer: 2200 })
      setFormData(prev => ({
        ...prev,
        nama_lengkap: mode === 'user' && fanUser ? fanUser.nama : '',
        items: [],
        user_id: mode === 'user' && fanUser ? fanUser.id : undefined,
        payment_method: defaultPayment
      }))
      setCartExpanded(false)
      setSelectedFan(null)
      setBuyerMode('member')
      if (onSuccess) onSuccess(payload)
    } catch (error) {
      webAlert.error('Gagal Menyimpan Order', error.response?.data?.error || error.message)
    } finally {
      setSubmitting(false)
    }
  }

  const totalPrice = formData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  const totalQty = formData.items.reduce((sum, item) => sum + item.quantity, 0)

  const eventOptions = [
    { value: '', label: '-- Pilih Event OTS --' },
    ...events.map(event => ({
      value: event.id,
      label: `${event.nama} (${event.tanggal} ${event.bulan} ${event.tahun})${event.is_special ? ' · [Special]' : ''}${event.is_past ? ' · [Selesai]' : ''}`
    }))
  ]

  const CartItemsList = ({ gridMode = false }) => (
    <div className={gridMode
      ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5 max-h-[160px] overflow-y-auto custom-scrollbar pr-1'
      : 'space-y-1.5 max-h-48 overflow-y-auto custom-scrollbar pr-1'
    }>
      {formData.items.map((item, idx) => (
        <div key={idx} className="flex justify-between items-center gap-2 bg-[var(--surface-sub)] border border-[var(--border-sub)] px-3 py-2 rounded-xl text-[13px]">
          <div className="min-w-0 flex-1">
            <div className="text-[var(--text-primary)] font-semibold truncate">{item.name}</div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-[12.5px] text-[var(--primary-text)] font-mono font-bold tabular-nums">
                Rp {item.price.toLocaleString('id-ID')}
              </span>
              {item.cheki_type === 'wide' ? (
                <span className="px-1.5 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-[#FFEDD5] text-[#7C2D12] border border-[#EA580C]/40 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/30">
                  Wide
                </span>
              ) : item.cheki_type === 'grup' ? (
                <span className="px-1.5 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-[var(--primary)]/15 text-[var(--primary-text)] border border-[var(--primary)]/30">
                  Grup
                </span>
              ) : (
                <span className="px-1.5 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-[var(--primary)]/15 text-[var(--primary-text)] border border-[var(--primary)]/30">
                  Cheki
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => updateQuantity(idx, -1)}
              className="w-7 h-7 flex items-center justify-center bg-[var(--surface)] hover:bg-[var(--primary)]/15 text-[var(--text-primary)] border border-[var(--border)] rounded-lg transition"
              aria-label="Kurangi jumlah"
            >
              <FaMinus className="text-[10px]" />
            </button>
            <span className="font-bold text-[var(--text-primary)] text-[13px] px-1 tabular-nums">{item.quantity}</span>
            <button
              type="button"
              onClick={() => updateQuantity(idx, 1)}
              className="w-7 h-7 flex items-center justify-center bg-[var(--surface)] hover:bg-[var(--primary)]/15 text-[var(--text-primary)] border border-[var(--border)] rounded-lg transition"
              aria-label="Tambah jumlah"
            >
              <FaPlus className="text-[10px]" />
            </button>
            <button
              type="button"
              onClick={() => removeItem(idx)}
              className="ml-0.5 text-[#991B1B] dark:text-red-400 hover:bg-red-500/15 p-1.5 rounded-lg transition"
              title="Hapus"
              aria-label="Hapus item"
            >
              <FaTimes className="text-xs" />
            </button>
          </div>
        </div>
      ))}
    </div>
  )

  const MemberGrid = () => (
    <div className="bg-[var(--surface-sub)] border border-[var(--border-sub)] p-4 rounded-xl flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h4 className="font-bold text-[13px] text-[var(--text-primary)] flex items-center gap-2">
          <FaUsers className="text-[var(--primary-text)]" /> Lineup member hadir ({individualMembers.length})
        </h4>
        <div className="flex items-center gap-2 text-[12.5px] text-[var(--text-secondary)] font-mono flex-wrap justify-end tabular-nums">
          <span className={`px-2.5 py-0.5 rounded font-sans font-bold border ${isMemberBuyer ? 'bg-[var(--primary)]/15 text-[var(--primary-text)] border-[var(--primary)]/35' : 'bg-[var(--surface)] text-[var(--text-secondary)] border-[var(--border)]'}`}>
            {isMemberBuyer ? 'Tarif Member' : 'Tarif Non-Member'}
          </span>
          {regularChekiEnabled && <span className="font-semibold">Regular: Rp {effectiveOtsRegularPrice.toLocaleString('id-ID')}</span>}
          {regularChekiEnabled && wideChekiEnabled && <span className="opacity-40">·</span>}
          {wideChekiEnabled && <span className="font-semibold">Wide: Rp {effectiveOtsWidePrice.toLocaleString('id-ID')}</span>}
        </div>
      </div>

      <div className="space-y-3">
        {chekiGrupEnabled && (() => {
          const grupPrice = effectiveOtsGrupPrice
          const selectedItem = formData.items.find(i => i.member_id === 'grup' && (i.cheki_type || 'grup') === 'grup')
          const selectedCount = selectedItem ? selectedItem.quantity : 0

          return (
            <div className="space-y-1.5 pb-2 mb-1 border-b border-[var(--border)]">
              <div className="flex items-center justify-between text-[10px] font-bold text-[var(--primary)] px-1">
                <span>Cheki Grup (Semua Member)</span>
                <span>1x foto semua member</span>
              </div>
              <button
                type="button"
                onClick={() => addItem(groupMember || { id: 'grup' }, 'grup')}
                className={`w-full p-3 rounded-xl border transition-all text-left flex items-center justify-between relative overflow-hidden group ${selectedCount > 0
                  ? 'bg-[var(--primary)]/15 border-[var(--primary)] text-[var(--text-primary)] shadow-sm ring-1 ring-[var(--primary)]/40'
                  : 'bg-[var(--background)] border-[var(--border)] hover:border-[var(--primary)]/60 hover:bg-[var(--primary)]/10'
                  }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center border transition-all shrink-0 ${selectedCount > 0
                    ? 'bg-[var(--primary)] text-white border-[var(--primary)] font-black'
                    : 'bg-[var(--primary)]/20 text-[var(--primary)] border-[var(--primary)]/40 group-hover:bg-[var(--primary)] group-hover:text-white'
                    }`}>
                    <FaUsers className="text-base" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-black text-[var(--text-primary)] tracking-wide">Cheki Grup — Semua Member</span>
                      <span className="px-2 py-0.5 rounded-md bg-[var(--primary)]/15 text-[var(--primary)] text-[10px] font-bold border border-[var(--primary)]/30">
                        Semua member
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">1x foto polaroid bersama seluruh member yang hadir</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right hidden sm:block">
                    <span className="text-[10px] text-[var(--text-secondary)] block font-medium">Tarif OTS</span>
                    <span className="text-sm font-black text-[var(--primary)]">Rp {grupPrice.toLocaleString('id-ID')}</span>
                  </div>
                  {selectedCount > 0 ? (
                    <span className="px-2.5 py-1 rounded-lg bg-[var(--primary)] text-white text-xs font-black">
                      {selectedCount}x
                    </span>
                  ) : (
                    <span className="w-7 h-7 rounded-lg bg-[var(--border)] border border-[var(--border)] flex items-center justify-center text-[var(--text-secondary)] group-hover:text-[var(--primary)] group-hover:bg-[var(--primary)]/15 text-xs">
                      <FaPlus />
                    </span>
                  )}
                </div>
              </button>
            </div>
          )
        })()}

        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-[10px] font-bold text-[var(--text-secondary)] px-1">
            <span>Member individual ({individualMembers.length})</span>
          </div>

          {individualMembers.length === 0 ? (
            <div className="p-6 rounded-xl bg-[var(--border)] border border-[var(--border)] text-center text-[var(--text-secondary)] text-xs">
              Belum ada member individual aktif yang terdaftar di lineup event ini.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {individualMembers.map((member) => {
                const regularPrice = effectiveOtsRegularPrice
                const widePrice = effectiveOtsWidePrice
                const selectedRegular = formData.items.find(i => i.member_id === member.id && (i.cheki_type || 'regular') === 'regular')
                const selectedWide = formData.items.find(i => i.member_id === member.id && (i.cheki_type || 'wide') === 'wide')
                const countRegular = selectedRegular ? selectedRegular.quantity : 0
                const countWide = selectedWide ? selectedWide.quantity : 0
                const totalThisMember = countRegular + countWide

                return (
                  <div
                    key={member.id}
                    className={`relative p-3 rounded-xl border transition-all flex flex-col gap-2 min-h-[112px] ${totalThisMember > 0
                      ? 'bg-[var(--primary)]/10 border-[var(--primary)] shadow-[0_0_10px_rgba(232,148,74,0.18)] ring-1 ring-[var(--primary)]/30'
                      : 'bg-[var(--surface)] border-[var(--border)]'
                      }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <img
                          src={getAssetPath(member.shop_image_url || member.image_url)}
                          alt={member.nama_panggung}
                          onError={(e) => {
                            e.target.onerror = null
                            e.target.src = '/images/members/placeholder.webp'
                          }}
                          className="w-7 h-7 rounded-full object-cover shrink-0 border border-[var(--border)]"
                        />
                        <span className="text-[13px] font-bold text-[var(--text-primary)] truncate">
                          {formatMemberName(member.nama_panggung)}
                        </span>
                      </div>
                      {totalThisMember > 0 && (
                        <span className="px-2 py-0.5 rounded-md bg-[var(--primary)] text-white text-[12px] font-black shrink-0 tabular-nums">
                          {totalThisMember}x
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col gap-1.5 mt-1">
                      {regularChekiEnabled && (
                        <button
                          type="button"
                          onClick={() => addItem(member, 'regular')}
                          className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg border transition-all group ${countRegular > 0
                            ? 'bg-[var(--primary)]/15 border-[var(--primary)]/60'
                            : 'bg-[var(--surface-sub)] border-[var(--border-sub)] hover:border-[var(--primary)]/50 hover:bg-[var(--primary)]/10'
                            }`}
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <FaImage className={`text-xs shrink-0 ${countRegular > 0 ? 'text-[var(--primary-text)]' : 'text-[var(--text-secondary)]'}`} />
                            <span className="text-[12.5px] font-bold text-[var(--text-primary)] truncate">Regular (2-Shot)</span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[12.5px] font-bold text-[var(--primary-text)] tabular-nums">
                              Rp {regularPrice.toLocaleString('id-ID')}
                            </span>
                            {countRegular > 0 ? (
                              <span className="px-1.5 py-0.5 rounded bg-[var(--primary)] text-white text-[11px] font-black tabular-nums">
                                {countRegular}×
                              </span>
                            ) : (
                              <FaPlus className="text-[11px] text-[var(--text-secondary)] group-hover:text-[var(--primary-text)]" />
                            )}
                          </div>
                        </button>
                      )}
                      {wideChekiEnabled && (
                        <button
                          type="button"
                          onClick={() => addItem(member, 'wide')}
                          className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg border transition-all group ${countWide > 0
                            ? 'bg-[#FFEDD5] border-[#EA580C]/60 dark:bg-amber-500/20 dark:border-amber-400/60'
                            : 'bg-[var(--surface-sub)] border-[var(--border-sub)] hover:border-[#EA580C]/50 hover:bg-[#FFEDD5]/60 dark:hover:bg-amber-500/10'
                            }`}
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <FaImage className={`text-xs shrink-0 ${countWide > 0 ? 'text-[#7C2D12] dark:text-amber-300' : 'text-[var(--text-secondary)]'}`} />
                            <span className="text-[12.5px] font-bold text-[var(--text-primary)] truncate">Wide Cheki</span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[12.5px] font-bold text-[#7C2D12] dark:text-amber-300 tabular-nums">
                              Rp {widePrice.toLocaleString('id-ID')}
                            </span>
                            {countWide > 0 ? (
                              <span className="px-1.5 py-0.5 rounded bg-[#B85D1E] text-white text-[11px] font-black tabular-nums">
                                {countWide}×
                              </span>
                            ) : (
                              <FaPlus className="text-[11px] text-[var(--text-secondary)] group-hover:text-[#7C2D12] dark:group-hover:text-amber-300" />
                            )}
                          </div>
                        </button>
                      )}
                      {!regularChekiEnabled && !wideChekiEnabled && (
                        <p className="text-[10px] text-center text-[var(--text-secondary)] py-1.5">
                          Semua tipe cheki nonaktif
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )

  const ItemsCatalog = () => (
    <MemberGrid />
  )

  const ActiveEventField = () => {
    if (mode === 'user') {
      return (
        <div>
          <label className="block text-[13px] font-bold text-[var(--text-secondary)] mb-1.5">
            Event aktif <span className="text-red-500">*</span>
          </label>
          <CustomSelect
            options={eventOptions}
            value={formData.event_id}
            onChange={(e) => setFormData({ ...formData, event_id: e.target.value })}
            className="w-full"
          />
        </div>
      )
    }

    const isSpecial = selectedEvent && (selectedEvent.is_special || selectedEvent.type === 'special')
    const eventDateLabel = selectedEvent
      ? `${selectedEvent.tanggal || ''} ${selectedEvent.bulan || ''} ${selectedEvent.tahun || ''}`.trim()
      : ''

    return (
      <div>
        <label className="block text-[13px] font-bold text-[var(--text-secondary)] mb-1.5">
          Event aktif <span className="text-red-500">*</span>
        </label>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-sub)] px-3.5 py-3 space-y-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <FaCalendarAlt className="text-[var(--primary-text)] text-xs shrink-0" />
                <span className="text-sm font-bold text-[var(--text-primary)] truncate">
                  {selectedEvent ? selectedEvent.nama : 'Belum ada event tersedia'}
                </span>
                {isSpecial && (
                  <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#EDE9FE] text-[#4C1D95] border border-[#7C3AED]/40 dark:bg-purple-500/20 dark:text-purple-300 dark:border-purple-500/40">
                    {selectedEvent.theme_name || 'Special'}
                  </span>
                )}
              </div>
              {eventDateLabel && (
                <p className="text-[13px] font-medium text-[var(--text-secondary)] mt-0.5 tabular-nums">
                  {eventDateLabel}{selectedEvent?.lokasi ? ` · ${selectedEvent.lokasi}` : ''}
                </p>
              )}
            </div>
            <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold border shrink-0 ${
              isFollowingAllFilter
                ? 'bg-[#FFEDD5] text-[#7C2D12] border-[#EA580C]/40 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/40'
                : 'bg-[var(--surface)] text-[var(--primary-text)] border-[var(--primary)]/35'
            }`}>
              {isFollowingAllFilter ? 'Default: Event Terdekat' : 'Filter Aktif'}
            </span>
          </div>
          <p className="text-[12px] font-medium text-[var(--text-secondary)] pt-0.5">
            Otomatis mengikuti filter Event di bawah
          </p>
        </div>
      </div>
    )
  }

  const PaymentSelector = () => (
    <div>
      <label className="block text-[13px] font-bold text-[var(--text-secondary)] mb-1.5">Metode pembayaran</label>
      <div className="grid grid-cols-2 gap-2.5">
        {paymentEnableCash && (
          <button
            type="button"
            onClick={() => setFormData({ ...formData, payment_method: 'Cash' })}
            className={`py-2.5 px-3 rounded-xl font-bold text-[13px] border flex items-center justify-center gap-2 transition-all ${formData.payment_method === 'Cash'
              ? 'bg-[var(--primary)] text-white border-[var(--primary)] shadow-[0_2px_8px_rgba(232,148,74,0.3)]'
              : 'bg-[var(--surface-sub)] text-[var(--text-secondary)] border-[var(--pill-border)] hover:border-[var(--primary)]/45 hover:text-[var(--text-primary)]'
              }`}
          >
            <FaMoneyBillWave /> Cash / Tunai
          </button>
        )}
        {paymentEnableQris && (
          <button
            type="button"
            onClick={() => setFormData({ ...formData, payment_method: 'QR' })}
            className={`py-2.5 px-3 rounded-xl font-bold text-[13px] border flex items-center justify-center gap-2 transition-all ${formData.payment_method === 'QR'
              ? 'bg-[var(--primary)] text-white border-[var(--primary)] shadow-[0_2px_8px_rgba(232,148,74,0.3)]'
              : 'bg-[var(--surface-sub)] text-[var(--text-secondary)] border-[var(--pill-border)] hover:border-[var(--primary)]/45 hover:text-[var(--text-primary)]'
              }`}
          >
            <FaQrcode /> QRIS
          </button>
        )}
      </div>
    </div>
  )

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

  const renderFanInput = () => {
    if (mode === 'user' && fanUser) {
      return (
        <div>
          <label className="block text-[13px] font-bold text-[var(--text-secondary)] mb-1.5">
            Nama pembeli / fan <span className="text-red-500">*</span>
          </label>
          <div className="flex items-center gap-2.5 px-3.5 py-3 bg-[var(--primary)]/10 border border-[var(--primary)]/50 rounded-xl">
            {renderFanAvatar(fanUser, 'w-9 h-9', 'text-sm')}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-[var(--text-primary)] truncate">{fanUser.nama}</p>
              <p className="text-[12.5px] text-[var(--text-secondary)] truncate">Akunmu · Fan #{fanUser.fan_code || '-'}{fanUser.whatsapp ? ` · ${fanUser.whatsapp}` : ''}</p>
            </div>
            <span className="px-2.5 py-1 rounded-md bg-[var(--primary)]/15 text-[var(--primary-text)] text-[12px] font-bold border border-[var(--primary)]/30">
              Otomatis dari akun
            </span>
          </div>
        </div>
      )
    }

    return (
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <label className="block text-[13px] font-bold text-[var(--text-secondary)]">
            Pembeli / Fan <span className="text-red-500">*</span>
          </label>
          <span className={`px-2.5 py-0.5 rounded-md text-[12px] font-bold border shrink-0 ${
            isMemberBuyer
              ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
              : 'bg-[var(--surface-sub)] text-[var(--text-secondary)] border-[var(--pill-border)]'
          }`}>
            {isMemberBuyer ? 'Tarif Member' : 'Tarif Non-Member'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[var(--surface-track)] border border-[var(--border)] p-1">
          <button
            type="button"
            onClick={() => handleSwitchBuyerMode('member')}
            className={`py-2 px-2.5 rounded-lg text-[12.5px] font-bold flex items-center justify-center gap-1.5 transition-all ${
              buyerMode === 'member'
                ? 'bg-[var(--primary)] text-white shadow-sm'
                : 'text-[#3A2D24] dark:text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <FaUserCheck className="text-xs shrink-0" />
            <span className="truncate">Member (Akun)</span>
          </button>
          <button
            type="button"
            onClick={() => handleSwitchBuyerMode('non_member')}
            className={`py-2 px-2.5 rounded-lg text-[12.5px] font-bold flex items-center justify-center gap-1.5 transition-all ${
              buyerMode === 'non_member'
                ? 'bg-[var(--primary)] text-white shadow-sm'
                : 'text-[#3A2D24] dark:text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <FaUser className="text-[11px] shrink-0" />
            <span className="truncate">Non-Member / Tamu</span>
          </button>
        </div>

        {buyerMode === 'member' ? (
          selectedFan ? (
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 bg-[#DCFCE7] border-[1.5px] border-[#16A34A] dark:bg-emerald-500/15 dark:border-emerald-500 rounded-xl">
              {renderFanAvatar(selectedFan, 'w-9 h-9', 'text-xs')}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <p className="text-sm font-bold text-[#14532D] dark:text-[var(--text-primary)] truncate">{selectedFan.nama}</p>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-white bg-[#15803D] px-2 py-0.5 rounded-md shrink-0">
                    <FaCheckCircle className="text-[10px]" /> Terhubung
                  </span>
                </div>
                <p className="text-[12.5px] font-medium text-[#14532D]/85 dark:text-[var(--text-secondary)] truncate mt-0.5 tabular-nums">
                  Fan #{selectedFan.fan_code}{selectedFan.whatsapp ? ` · ${selectedFan.whatsapp}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={handleClearFan}
                className="h-8 px-2.5 rounded-lg bg-[var(--surface)] hover:bg-[var(--danger)]/15 text-[var(--text-primary)] hover:text-[#991B1B] dark:hover:text-[var(--danger)] border border-[var(--border)] text-xs font-bold flex items-center gap-1 transition active:scale-95 shrink-0"
                title="Ganti akun"
              >
                <FaTimes className="text-[11px]" /> Ganti
              </button>
            </div>
          ) : (
            <div className="relative" data-fan-search="true">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--primary-text)] pointer-events-none">
                {fanSearchLoading ? (
                  <span className="w-3.5 h-3.5 border-2 border-[var(--primary)] border-t-transparent rounded-full animate-spin block" />
                ) : (
                  <FaSearch className="text-xs" />
                )}
              </span>
              <input
                type="text"
                placeholder="Cari akun fan (nama / Fan ID)..."
                value={fanSearchQuery}
                onChange={(e) => handleFanSearch(e.target.value)}
                onFocus={() => fanSearchResults.length > 0 && setShowFanDropdown(true)}
                className="w-full pl-9 pr-3 py-2.5 bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)] text-sm font-medium rounded-xl placeholder:text-[var(--input-placeholder)] focus:bg-[var(--input-bg-focus)] focus:border-[var(--input-focus)] focus:outline-none transition"
              />
              {showFanDropdown && fanSearchResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-[var(--surface)] border-2 border-[var(--primary)]/50 rounded-xl shadow-xl z-50 overflow-hidden max-h-52 overflow-y-auto">
                  {fanSearchResults.map((fan) => (
                    <button
                      key={fan.id}
                      type="button"
                      onClick={() => handleSelectFan(fan)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-[var(--primary)]/15 active:bg-[var(--primary)]/25 transition text-left border-b border-[var(--border)] last:border-0"
                    >
                      {renderFanAvatar(fan, 'w-7 h-7', 'text-[10px]')}
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-bold text-[var(--text-primary)] truncate">{fan.nama}</p>
                        <p className="text-[12px] text-[var(--text-secondary)] truncate tabular-nums">
                          Fan #{fan.fan_code}{fan.whatsapp ? ` · ${fan.whatsapp}` : ''}
                        </p>
                      </div>
                      <span className="text-xs text-white bg-[var(--primary)] px-2.5 py-1 rounded-lg font-bold shrink-0">Pilih</span>
                    </button>
                  ))}
                </div>
              )}
              {showFanDropdown && !fanSearchLoading && fanSearchQuery.length >= 2 && fanSearchResults.length === 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-[var(--surface)] border border-[var(--border)] rounded-xl shadow-xl z-50 px-3 py-2.5 text-[13px] text-[var(--text-secondary)]">
                  Akun tidak ditemukan.
                </div>
              )}
            </div>
          )
        ) : (
          <input
            type="text"
            placeholder="Ketik nama langsung (Contoh: Kiki)"
            value={formData.nama_lengkap}
            onChange={(e) => setFormData({ ...formData, nama_lengkap: e.target.value })}
            className="w-full px-3.5 py-2.5 bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)] text-sm font-medium rounded-xl placeholder:text-[var(--input-placeholder)] focus:bg-[var(--input-bg-focus)] focus:border-[var(--input-focus)] focus:outline-none transition"
            required
          />
        )}
      </div>
    )
  }

  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 md:p-6 shadow-xl animate-fade-in relative pb-24 md:pb-6">
      <div className="pb-4 mb-5 border-b border-[var(--border)]">
        <div className="md:hidden flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--primary)] animate-pulse shrink-0"></span>
            <h3 className="text-base font-black text-[var(--text-primary)] truncate">Order OTS</h3>
            {totalQty > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] border border-[var(--primary)]/30 text-xs font-bold font-mono shrink-0">
                {totalQty} item
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Form OTS"
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-[var(--border)] hover:bg-[var(--primary)]/15 border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--primary)] transition shrink-0 active:scale-95"
            title="Tutup Form OTS"
          >
            <FaTimes className="text-sm" />
          </button>
        </div>

        <div className="hidden md:flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--primary)] animate-pulse shrink-0"></span>
              <h3 className="text-lg font-black text-[var(--text-primary)]">
                Form Order OTS <span className="text-[var(--primary)] font-mono text-sm">(Tiket Cheki)</span>
              </h3>
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Input pemesanan tiket 2-Shot langsung di venue tanpa popup.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-xl bg-[var(--border)] hover:bg-[var(--primary)]/15 border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--primary)] text-xs font-bold transition flex items-center gap-2 shrink-0"
            title="Tutup Form OTS"
          >
            <FaTimes /> Tutup Form OTS
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="lg:hidden space-y-4">
          <ActiveEventField />
          {renderFanInput()}
          <PaymentSelector />
          <div>
            <label className="block text-[13px] font-bold text-[var(--text-secondary)] mb-1.5">
              Pilih Tiket Cheki
            </label>
            <ItemsCatalog />
          </div>
        </div>

        <div className="hidden lg:block">
          <div className="grid grid-cols-12 gap-5 items-start">
            <div className="col-span-5 space-y-4">
              <ActiveEventField />
              {renderFanInput()}
              <PaymentSelector />
            </div>

            <div className="col-span-7">
              <ItemsCatalog />
            </div>
          </div>

          <div className="pt-4 mt-5 border-t border-[var(--border)] space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-bold text-[var(--text-primary)] uppercase tracking-wider">
                Pesanan ({totalQty} item)
              </span>
              {formData.items.length > 0 && (
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, items: [] })}
                  className="text-[13px] text-[#991B1B] dark:text-red-400 hover:underline font-bold"
                >
                  Kosongkan
                </button>
              )}
            </div>

            {formData.items.length === 0 ? (
              <p className="text-[13px] font-medium text-[var(--text-secondary)] py-1.5">
                Belum ada tiket dipilih — klik lineup member di atas.
              </p>
            ) : (
              <CartItemsList gridMode={true} />
            )}

            <div className="pt-3.5 border-t border-[var(--border)] flex items-center justify-between gap-4">
              <div className="flex items-baseline gap-3">
                <span className="text-[13px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">Total</span>
                <span className="text-2xl font-black text-[var(--primary-text)] tracking-tight tabular-nums">
                  Rp {totalPrice.toLocaleString('id-ID')}
                </span>
              </div>

              <button
                type="submit"
                disabled={submitting || formData.items.length === 0 || !formData.event_id}
                className="px-7 py-3 bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white rounded-xl text-sm font-black transition shadow-[0_2px_10px_rgba(232,148,74,0.25)] disabled:bg-[var(--btn-disabled-bg)] disabled:text-[var(--btn-disabled-text)] disabled:opacity-100 disabled:shadow-none disabled:cursor-not-allowed active:scale-95 shrink-0"
              >
                {submitting ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </div>
        </div>
      </form>

      {formData.items.length > 0 && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40">
          {cartExpanded && (
            <div className="bg-[var(--surface)] border-t border-x border-[var(--border)] rounded-t-2xl p-4 shadow-[0_-8px_20px_rgba(26,21,18,0.8)] max-h-[50vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs font-bold text-[var(--text-secondary)]">
                  Pesanan ({totalQty} item)
                </span>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, items: [] })}
                  className="text-[10px] text-red-400 hover:underline font-semibold"
                >
                  Kosongkan
                </button>
              </div>
              <CartItemsList />
            </div>
          )}

          <button
            type="button"
            onClick={() => setCartExpanded(prev => !prev)}
            className={`w-full bg-[var(--surface)] border-t border-[var(--border)] px-4 py-3 flex items-center justify-between shadow-[0_-4px_24px_rgba(0,0,0,0.6)] ${cartExpanded ? '' : 'rounded-t-2xl'}`}
          >
            <div className="flex items-center gap-2.5 text-left">
              <div className="w-7 h-7 rounded-lg bg-[var(--border)] border border-[var(--border)] flex items-center justify-center text-[var(--text-secondary)]">
                {cartExpanded ? <FaChevronDown className="text-xs" /> : <FaChevronUp className="text-xs" />}
              </div>
              <div>
                <div className="text-xs font-bold text-[var(--text-primary)]">
                  {totalQty} item · Rp {totalPrice.toLocaleString('id-ID')}
                </div>
                <div className="text-[10px] text-[var(--text-secondary)]">Tap untuk detail item</div>
              </div>
            </div>
            <span
              onClick={(e) => { e.stopPropagation(); handleSubmit(e) }}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition active:scale-95 ${submitting ? 'bg-[var(--primary)]/50 text-white' : 'bg-[var(--primary)] hover:bg-[var(--primary)]/85 text-white shadow-[0_2px_8px_rgba(232,148,74,0.3)]'
                }`}
            >
              <FaCheckCircle />
              {submitting ? 'Menyimpan...' : 'Simpan'}
            </span>
          </button>
        </div>
      )}
    </div>
  )
}

export default OTSOrderInlineForm
