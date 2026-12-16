import React, { useState, useMemo } from 'react'
import Swal from 'sweetalert2'
import { webAlert } from '../../../lib/webAlert'
import {
  FaPlus,
  FaTimes,
  FaFileExcel,
  FaBox,
  FaEye,
  FaTrash,
  FaTruck,
  FaStore,
  FaMapMarkerAlt,
  FaEdit,
  FaWhatsapp,
  FaArrowLeft,
  FaLock,
  FaCommentDots
} from 'react-icons/fa'
import CustomSelect from './CustomSelect'
import ManualMerchOrderModal from './ManualMerchOrderModal'

const MerchOrdersView = ({
  merchOrders = [],
  loadingMerchOrders = false,
  updatingMerchOrderIds,
  merchOrderSearch = '',
  setMerchOrderSearch,
  merchOrderStatusFilter = 'all',
  setMerchOrderStatusFilter,
  onMerchOrderStatusChange,
  onDeleteMerchOrder,
  onFetchMerchOrders,
  onExportMerchExcel,
  onExportMerchPdf,
  merch = [],
  onRefreshMerch,
  onRefreshPending
}) => {
  const [merchCategoryFilter, setMerchCategoryFilter] = useState('all')
  const [merchDeliveryFilter, setMerchDeliveryFilter] = useState('all')
  const [showManualMerchModal, setShowManualMerchModal] = useState(false)
  const [editingShippingOrder, setEditingShippingOrder] = useState(null)
  const [shippingForm, setShippingForm] = useState({
    status: 'shipped',
    delivery_method: 'shipping',
    shipping_address: '',
    shipping_city: '',
    shipping_postal_code: '',
    shipping_courier: '',
    tracking_number: ''
  })

  const filteredMerchOrders = useMemo(() => {
    const isApparelItem = (it) => {
      const cat = String(it?.category || it?.kategori || '').toLowerCase()
      if (cat.includes('apparel')) return true
      if (cat.includes('aksesoris') || cat.includes('accessory')) return false
      const name = String(it?.name || it?.product_name || it?.item_name || '').toLowerCase()
      return /\b(jersey|t-shirt|tshirt|kaos|hoodie|jacket|jaket|shirt|apparel)\b/.test(name)
    }

    return merchOrders.filter(order => {
      if (merchDeliveryFilter === 'shipping' && order.delivery_method !== 'shipping') return false
      if (merchDeliveryFilter === 'pickup' && order.delivery_method === 'shipping') return false

      if (merchCategoryFilter === 'all') return true
      const items = order.items || order.merch_order_items || []
      const hasApparel = items.some(isApparelItem)
      const hasAksesoris = items.some(it => !isApparelItem(it))
      if (merchCategoryFilter === 'apparel') return hasApparel
      if (merchCategoryFilter === 'aksesoris') return hasAksesoris
      if (merchCategoryFilter === 'both') return hasApparel && hasAksesoris
      return true
    })
  }, [merchOrders, merchCategoryFilter, merchDeliveryFilter])

  const openShippingModal = (order) => {
    setEditingShippingOrder(order)
    setShippingForm({
      status: order.status === 'pending' ? 'paid' : order.status,
      delivery_method: order.delivery_method || 'shipping',
      shipping_address: order.shipping_address || '',
      shipping_city: order.shipping_city || '',
      shipping_postal_code: order.shipping_postal_code || '',
      shipping_courier: order.shipping_courier || '',
      tracking_number: order.tracking_number || ''
    })
  }

  const handleSaveShippingModal = async (e) => {
    e.preventDefault()
    if (!editingShippingOrder) return

    if (shippingForm.delivery_method === 'shipping') {
      if (!shippingForm.shipping_address || shippingForm.shipping_address.trim().length < 5) {
        webAlert.warning('Alamat Belum Lengkap', 'Harap masukkan alamat pengiriman minimal 5 karakter jika metode adalah Dikirim.')
        return
      }
      if (!shippingForm.shipping_city || shippingForm.shipping_city.trim().length < 2) {
        webAlert.warning('Kota Belum Diisi', 'Harap masukkan kota/kabupaten tujuan pengiriman.')
        return
      }
    }

    await onMerchOrderStatusChange(editingShippingOrder.id, shippingForm.status, {
      delivery_method: shippingForm.delivery_method,
      shipping_address: shippingForm.delivery_method === 'shipping' ? shippingForm.shipping_address.trim() : null,
      shipping_city: shippingForm.delivery_method === 'shipping' ? shippingForm.shipping_city.trim() : null,
      shipping_postal_code: shippingForm.delivery_method === 'shipping' ? (shippingForm.shipping_postal_code?.trim() || null) : null,
      shipping_courier: shippingForm.delivery_method === 'shipping' ? (shippingForm.shipping_courier?.trim() || null) : null,
      tracking_number: shippingForm.delivery_method === 'shipping' ? (shippingForm.tracking_number?.trim() || null) : null
    })
    setEditingShippingOrder(null)
  }

  const renderBuyerNoteHighlight = (note) => {
    const cleanNote = note ? String(note).trim() : ''
    if (!cleanNote) {
      return (
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-bold text-[var(--text-secondary)] uppercase tracking-wider flex items-center gap-1.5">
              <FaCommentDots className="text-[var(--text-secondary)] text-sm" /> Catatan Pembeli
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[12px] font-bold bg-[var(--surface-sub)] text-[var(--text-secondary)] border border-[var(--border-sub)]">
              <FaLock size={10} /> Read-Only
            </span>
          </div>
          <p className="text-[13px] text-[var(--text-secondary)] italic">Tidak ada catatan dari pembeli.</p>
        </div>
      )
    }

    return (
      <div className="rounded-xl p-4 space-y-2 border-[1.5px] border-[#D97706] border-l-[3px] bg-[#FEF0C7] text-[#3B2104] dark:bg-amber-500/15 dark:border-amber-500/40 dark:border-l-amber-400 dark:text-amber-100">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px] font-black uppercase tracking-wider flex items-center gap-1.5 text-[#3B2104] dark:text-amber-300">
            <FaCommentDots className="text-sm shrink-0" /> Catatan Pembeli
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[12px] font-bold bg-[#FDE68A] text-[#3B2104] border border-[#D97706] dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-500/40">
            <FaLock size={10} /> Terkunci
          </span>
        </div>
        <p className="text-[14px] font-semibold leading-relaxed whitespace-pre-wrap break-words">
          {cleanNote}
        </p>
      </div>
    )
  }

  const emptyText = merchOrders && merchOrders.length > 0
    ? 'Tidak ada order merch yang sesuai dengan filter.'
    : 'Belum ada order merch'

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center flex-wrap gap-3">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-[var(--text-primary)] tracking-tight uppercase">
            Order <span className="text-[var(--primary)]">Merchandise</span>
          </h2>
          <p className="text-[13px] text-[var(--text-secondary)] font-medium mt-1">
            Verifikasi pembayaran, pengambilan di venue, dan pengiriman resi merch.
          </p>
        </div>
        <div className="flex gap-2 flex-wrap items-center">
          <button
            type="button"
            onClick={() => setShowManualMerchModal(true)}
            className="px-4 py-2.5 rounded-xl bg-[var(--primary)] text-white font-black hover:bg-[var(--primary-hover)] flex items-center gap-2 text-[13px] transition-all shadow-[0_2px_10px_rgba(232,148,74,0.3)] active:scale-95"
          >
            <FaPlus size={12} /> Input Order Merch
          </button>
          <button
            type="button"
            onClick={async () => {
              const { value: format } = await Swal.fire({
                title: 'Export Merch Data',
                input: 'radio',
                inputOptions: { excel: 'Excel', pdf: 'PDF' },
                inputValidator: v => !v && 'Pilih format!',
                confirmButtonText: 'Download',
                confirmButtonColor: '#E8944A',
                showCancelButton: true
              })
              if (format === 'excel') await onExportMerchExcel()
              else if (format === 'pdf') await onExportMerchPdf()
            }}
            className="bg-[#9A4310] text-white px-4 py-2.5 rounded-xl font-bold hover:bg-[#7C360B] flex items-center gap-2 text-[13px] transition-all shadow-sm active:scale-95"
          >
            <FaFileExcel /> Export Merch
          </button>
          <button
            type="button"
            onClick={() => onFetchMerchOrders()}
            className="bg-[var(--primary)] text-white px-4 py-2.5 rounded-xl font-bold hover:bg-[var(--primary-hover)] flex items-center gap-2 text-[13px] transition-all active:scale-95"
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="bg-[var(--surface)] p-4 rounded-2xl border border-[var(--border)] shadow-xl space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[13px] font-bold uppercase tracking-wider text-[var(--primary-text)] mr-1">Kategori:</span>
            {[
              { id: 'all', label: 'Semua' },
              { id: 'apparel', label: 'Apparel' },
              { id: 'aksesoris', label: 'Aksesoris' },
              { id: 'both', label: 'Apparel & Aksesoris' }
            ].map(cat => {
              const active = merchCategoryFilter === cat.id
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setMerchCategoryFilter(cat.id)}
                  className={`px-3.5 py-2 rounded-xl text-[13px] font-bold transition-all border ${active
                    ? 'bg-[var(--primary)] text-white border-[var(--primary)] shadow-md'
                    : 'bg-[var(--surface-sub)] text-[#3A2D24] dark:text-[var(--text-primary)] border-[var(--pill-border)] hover:border-[var(--primary)]/50'
                    }`}
                >
                  {cat.label}
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[13px] font-bold uppercase tracking-wider text-[var(--primary-text)] mr-1">Pengambilan:</span>
            {[
              { id: 'all', label: 'Semua' },
              { id: 'pickup', label: 'Ambil di Event' },
              { id: 'shipping', label: 'Dikirim' }
            ].map(del => {
              const active = merchDeliveryFilter === del.id
              return (
                <button
                  key={del.id}
                  type="button"
                  onClick={() => setMerchDeliveryFilter(del.id)}
                  className={`px-3.5 py-2 rounded-xl text-[13px] font-bold transition-all border ${active
                    ? 'bg-[var(--primary)] text-white border-[var(--primary)] shadow-md'
                    : 'bg-[var(--surface-sub)] text-[#3A2D24] dark:text-[var(--text-primary)] border-[var(--pill-border)] hover:border-[var(--primary)]/50'
                    }`}
                >
                  {del.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center gap-2.5">
          <input
            type="text"
            placeholder="Cari nama / WA / order..."
            value={merchOrderSearch}
            onChange={e => setMerchOrderSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && onFetchMerchOrders()}
            className="w-full md:flex-1 min-w-0 min-h-[44px] px-4 py-2 bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)] text-sm rounded-xl placeholder:text-[var(--input-placeholder)] focus:outline-none focus:bg-[var(--input-bg-focus)] focus:border-[var(--input-focus)] transition"
          />
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="flex-1 md:flex-none md:w-48">
              <CustomSelect
                options={[
                  { value: 'all', label: 'Semua Status' },
                  { value: 'pending', label: 'Pending' },
                  { value: 'paid', label: 'Lunas / Checked' },
                  { value: 'packing', label: 'Dikemas' },
                  { value: 'shipped', label: 'Sudah Dikirim' },
                  { value: 'completed', label: 'Selesai' },
                  { value: 'cancelled', label: 'Dibatalkan' }
                ]}
                value={merchOrderStatusFilter}
                onChange={e => setMerchOrderStatusFilter(e.target.value)}
              />
            </div>
            <button
              type="button"
              onClick={() => onFetchMerchOrders()}
              className="min-h-[44px] shrink-0 bg-[var(--primary)] text-white px-5 py-2 rounded-xl font-bold text-[13px] hover:bg-[var(--primary-hover)] transition active:scale-95"
            >
              Cari
            </button>
            {(merchOrderStatusFilter !== 'all' || !!merchOrderSearch || merchCategoryFilter !== 'all' || merchDeliveryFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setMerchOrderStatusFilter('all')
                  setMerchOrderSearch('')
                  setMerchCategoryFilter('all')
                  setMerchDeliveryFilter('all')
                  setTimeout(() => onFetchMerchOrders && onFetchMerchOrders(), 10)
                }}
                className="min-h-[42px] shrink-0 flex items-center gap-1.5 px-3 py-2 bg-[var(--danger)]/15 hover:bg-[var(--danger)]/25 text-[var(--danger)] border border-[var(--danger)]/30 rounded-xl text-xs font-bold transition-all"
              >
                <FaTimes className="text-[10px]" /> Reset
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="bg-[var(--surface)] rounded-2xl border border-[var(--border)] shadow-2xl overflow-hidden">
        {loadingMerchOrders && merchOrders && merchOrders.length > 0 && (
          <div className="h-0.5 w-full bg-[var(--border)] overflow-hidden">
            <div className="h-full bg-[var(--primary)] animate-pulse w-full" />
          </div>
        )}

        <div className="md:hidden p-3 space-y-3">
          {loadingMerchOrders && (!merchOrders || merchOrders.length === 0) ? (
            <div className="py-12 text-center text-xs text-[var(--text-secondary)]">Loading...</div>
          ) : filteredMerchOrders.length === 0 ? (
            <div className="py-12 text-center text-xs text-[var(--text-secondary)]">{emptyText}</div>
          ) : (
            filteredMerchOrders.map((order) => {
              const formattedDate = new Date(order.created_at).toLocaleDateString('id-ID', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
              })
              const contactText = [
                order.whatsapp ? `WA: ${order.whatsapp}` : null,
                order.instagram ? `IG: ${order.instagram}` : null
              ].filter(Boolean).join(' • ')

              return (
                <div key={order.id} className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl overflow-hidden shadow-sm">
                  <div className="px-3.5 pt-3.5 pb-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-bold text-[var(--text-secondary)] whitespace-nowrap truncate">
                        {order.order_number}
                      </span>
                      <div className="shrink-0 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openShippingModal(order)}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${order.delivery_method === 'shipping'
                            ? 'bg-[var(--surface-sub)] text-[var(--primary-text)] border-[var(--primary)]/30'
                            : 'bg-[var(--surface-sub)] text-amber-800 dark:text-amber-300 border-amber-500/35'
                            }`}
                        >
                          {order.delivery_method === 'shipping' ? <FaTruck size={9} /> : <FaStore size={9} />}
                          <span>{order.delivery_method === 'shipping' ? 'Dikirim' : 'Ambil di Event'}</span>
                        </button>
                        {order.payment_proof_url && (
                          <a
                            href={order.payment_proof_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[10px] text-[var(--primary-text)] bg-[var(--surface)] border border-[var(--border)] px-2 py-0.5 rounded-md font-bold"
                          >
                            <FaEye className="text-[9px]" /> Bukti
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="flex items-baseline justify-between gap-3 mt-1.5">
                      <div className="text-[15px] font-black text-[var(--text-primary)] truncate">
                        {order.nama_lengkap || '-'}
                      </div>
                      <div className="text-[15px] font-black text-[var(--primary-text)] shrink-0 tabular-nums">
                        Rp {Number(order.total_harga || 0).toLocaleString('id-ID')}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 mt-0.5 text-[11px] text-[var(--text-secondary)]">
                      <span className="truncate">{contactText || formattedDate}</span>
                      {contactText && <span className="shrink-0">{formattedDate}</span>}
                    </div>
                  </div>

                  <div className="px-3.5 py-2.5 border-t border-[var(--border-sub)] bg-[var(--surface-sub)] space-y-2">
                    <div className="space-y-1">
                      {order.merch_order_items?.map((item, i) => (
                        <div key={i} className="text-xs flex items-baseline justify-between gap-3">
                          <span className="text-[var(--text-secondary)] font-medium leading-snug">
                            {item.item_name}{item.size ? ` (${item.size})` : ''}
                          </span>
                          <span className="font-mono text-xs font-bold text-[var(--text-primary)] shrink-0 tabular-nums">
                            ×{item.quantity}
                          </span>
                        </div>
                      ))}
                    </div>

                    {order.delivery_method === 'shipping' && order.shipping_address && (
                      <div className="text-[11px] text-[var(--text-secondary)] bg-[var(--background)] border border-[var(--border)] rounded-lg px-2.5 py-1.5 flex items-start gap-1.5">
                        <FaMapMarkerAlt className="text-[var(--primary-text)] shrink-0 mt-0.5" size={10} />
                        <span className="leading-snug">
                          {order.shipping_address}{order.shipping_city ? `, ${order.shipping_city}` : ''}{order.shipping_postal_code ? ` (${order.shipping_postal_code})` : ''}
                        </span>
                      </div>
                    )}

                    {(order.shipping_courier || order.tracking_number) && (
                      <div className="text-[10px] font-mono text-[var(--text-primary)] bg-[var(--background)] border border-[var(--border)] px-2 py-0.5 rounded inline-block">
                        {order.shipping_courier || 'Kurir'}{order.tracking_number ? `: ${order.tracking_number}` : ''}
                      </div>
                    )}

                    {order.catatan && (
                      <div className="rounded-lg border-[1.5px] border-[#D97706] border-l-[3px] bg-[#FEF0C7] px-3 py-1.5 text-[13px] font-semibold text-[#3B2104] dark:bg-amber-500/20 dark:border-amber-500/40 dark:border-l-amber-400 dark:text-amber-100">
                        Catatan: {order.catatan}
                      </div>
                    )}
                  </div>

                  <div className="px-3.5 py-2.5 border-t border-[var(--border)] bg-[var(--surface)] flex items-center gap-2">
                    <div className="flex-1 min-w-0">
                      <CustomSelect
                        value={order.status}
                        onChange={e => onMerchOrderStatusChange(order.id, e.target.value)}
                        loading={updatingMerchOrderIds?.has(order.id)}
                        variant="status"
                        options={[
                          { value: 'pending', label: 'Pending' },
                          { value: 'paid', label: 'Lunas' },
                          { value: 'packing', label: 'Dikemas' },
                          { value: 'shipped', label: 'Sudah Dikirim' },
                          { value: 'completed', label: 'Selesai' },
                          { value: 'cancelled', label: 'Dibatalkan' }
                        ]}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => openShippingModal(order)}
                      className="h-9 px-3 flex items-center justify-center gap-1.5 rounded-xl bg-[var(--background)] hover:bg-[var(--primary)]/15 text-[var(--primary-text)] border border-[var(--border)] text-xs font-bold transition-colors active:scale-95 shrink-0"
                      title="Ubah Pengiriman & Status"
                    >
                      <FaTruck className="text-xs" />
                      <span>Resi</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteMerchOrder(order.id)}
                      className="w-9 h-9 flex items-center justify-center rounded-xl bg-[var(--danger)]/10 hover:bg-[var(--danger)]/20 text-[var(--danger)] border border-[var(--danger)]/25 transition-colors active:scale-95 shrink-0"
                      title="Hapus Order"
                    >
                      <FaTrash className="text-xs" />
                    </button>
                  </div>
                </div>
              )
            })
          )}
        </div>

        <div className="hidden md:block overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[var(--surface-sub)] text-[var(--text-secondary)] uppercase text-[13px] font-bold tracking-wider border-b border-[var(--border)]">
              <tr>
                <th className="px-4 py-3.5">Order</th>
                <th className="px-4 py-3.5">Pembeli</th>
                <th className="px-4 py-3.5">Items</th>
                <th className="px-4 py-3.5">Total</th>
                <th className="px-4 py-3.5">Pengambilan / Resi</th>
                <th className="px-4 py-3.5 text-center">Status</th>
                <th className="px-4 py-3.5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDD3C5] dark:divide-[var(--border)] text-[14px] text-[var(--text-secondary)]">
              {loadingMerchOrders && (!merchOrders || merchOrders.length === 0) ? (
                <tr><td colSpan="7" className="text-center py-10 text-[var(--text-secondary)]">Loading...</td></tr>
              ) : filteredMerchOrders.length === 0 ? (
                <tr><td colSpan="7" className="text-center py-10 text-[var(--text-secondary)]">{emptyText}</td></tr>
              ) : (
                filteredMerchOrders.map((order) => (
                  <tr key={order.id} className="odd:bg-[#FAF8F4] even:bg-[#F3EEE5] hover:bg-[#ECE4D7] dark:odd:bg-transparent dark:even:bg-transparent dark:hover:bg-[var(--primary)]/5 transition-colors">
                    <td className="px-4 py-3.5 font-mono text-[13px]">
                      <p className="font-bold text-[var(--text-primary)]">{order.order_number}</p>
                      <p className="text-[12.5px] font-medium text-[var(--text-secondary)] tabular-nums">{new Date(order.created_at).toLocaleDateString('id-ID')}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-[15px] font-semibold text-[var(--text-primary)]">{order.nama_lengkap || '-'}</p>
                      <p className="text-[13px] text-[var(--text-secondary)] font-medium tabular-nums">WA: {order.whatsapp}</p>
                      {order.instagram && <p className="text-[13px] font-medium text-[var(--text-secondary)]">IG: {order.instagram}</p>}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="space-y-1">
                        {order.merch_order_items?.map((item, i) => (
                          <p key={i} className="text-[14px] leading-relaxed font-medium text-[var(--text-primary)]">
                            {item.item_name} {item.size && <span className="text-[var(--text-secondary)] font-semibold">({item.size})</span>} <span className="font-bold text-[var(--primary-text)] tabular-nums">x{item.quantity}</span>
                          </p>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-[15px] font-bold text-[var(--primary-text)] tabular-nums whitespace-nowrap">
                      Rp {Number(order.total_harga || 0).toLocaleString('id-ID')}
                    </td>
                    <td className="px-4 py-3.5 text-[13px] text-[var(--text-secondary)] max-w-[260px] space-y-1.5">
                      <button
                        type="button"
                        onClick={() => openShippingModal(order)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[12.5px] font-bold border transition-all cursor-pointer group select-none ${order.delivery_method === 'shipping'
                          ? 'bg-[var(--surface)] text-[var(--primary-text)] border-[var(--primary)]/35 hover:border-[var(--primary)] hover:bg-[var(--primary)]/10'
                          : 'bg-[#FFEDD5] text-[#7C2D12] border-[#EA580C]/40 hover:bg-[#FED7AA] dark:bg-[var(--surface)] dark:text-amber-300 dark:border-amber-500/30 dark:hover:border-amber-500 dark:hover:bg-amber-500/10'
                          }`}
                        title="Klik untuk ubah metode pengiriman atau alamat"
                      >
                        {order.delivery_method === 'shipping' ? <FaTruck size={11} /> : <FaStore size={11} />}
                        <span>{order.delivery_method === 'shipping' ? 'Dikirim' : 'Ambil di Event'}</span>
                        <FaEdit size={10} className="opacity-60 group-hover:opacity-100 ml-0.5" />
                      </button>
                      {order.delivery_method === 'shipping' && order.shipping_address && (
                        <p className="text-[13px] font-medium text-[var(--text-primary)] line-clamp-2" title={`${order.shipping_address}${order.shipping_city ? `, ${order.shipping_city}` : ''}${order.shipping_postal_code ? ` (${order.shipping_postal_code})` : ''}`}>
                          <FaMapMarkerAlt className="inline mr-1 text-[var(--primary-text)] shrink-0" size={11} />
                          <span>{order.shipping_address}{order.shipping_city ? `, ${order.shipping_city}` : ''}{order.shipping_postal_code ? ` (${order.shipping_postal_code})` : ''}</span>
                        </p>
                      )}
                      {(order.shipping_courier || order.tracking_number) && (
                        <p className="text-[12.5px] font-mono font-semibold text-[var(--text-primary)] bg-[var(--surface-sub)] border border-[var(--border)] px-2.5 py-0.5 rounded inline-block">
                          {order.shipping_courier || 'Kurir'}{order.tracking_number ? `: ${order.tracking_number}` : ''}
                        </p>
                      )}
                      {order.catatan && (
                        <div
                          className="inline-flex max-w-full items-start gap-1.5 rounded-lg border-[1.5px] border-[#D97706] border-l-[3px] bg-[#FEF0C7] px-3 py-1.5 text-[13px] font-semibold text-[#3B2104] dark:bg-amber-500/20 dark:border-amber-500/40 dark:border-l-amber-400 dark:text-amber-100"
                          title={order.catatan}
                        >
                          <FaCommentDots className="mt-0.5 shrink-0 text-xs text-[#7C2D12] dark:text-amber-300" />
                          <span className="line-clamp-2 break-words">Catatan: {order.catatan}</span>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-center space-y-1">
                      <CustomSelect
                        value={order.status}
                        onChange={e => onMerchOrderStatusChange(order.id, e.target.value)}
                        loading={updatingMerchOrderIds?.has(order.id)}
                        variant="status"
                        options={[
                          { value: 'pending', label: 'Pending' },
                          { value: 'paid', label: 'Lunas' },
                          { value: 'packing', label: 'Dikemas' },
                          { value: 'shipped', label: 'Sudah Dikirim' },
                          { value: 'completed', label: 'Selesai' },
                          { value: 'cancelled', label: 'Dibatalkan' }
                        ]}
                      />
                      {order.status === 'completed' && order.confirmed_by && (
                        <p className="text-[12.5px] text-[#14532D] dark:text-emerald-400 font-semibold">
                          {order.confirmed_by === 'customer' ? 'Dikonfirmasi User' : 'Dikonfirmasi Admin'}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openShippingModal(order)}
                          className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center text-[var(--primary-text)] hover:text-white p-2 hover:bg-[var(--primary)] rounded-lg transition-colors"
                          title="Ubah Pengiriman & Status Pesanan"
                        >
                          <FaTruck className="text-base" />
                        </button>
                        {order.payment_proof_url && (
                          <a
                            href={order.payment_proof_url}
                            target="_blank"
                            rel="noreferrer"
                            className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center text-[#3A2D24] dark:text-[var(--text-secondary)] hover:text-[var(--text-primary)] p-2 hover:bg-[var(--border)] rounded-lg transition-colors"
                            title="Lihat Bukti Bayar"
                          >
                            <FaEye className="text-base" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteMerchOrder(order.id)}
                          className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center text-[#991B1B] dark:text-red-400 p-2 hover:bg-red-500/15 rounded-lg transition-colors"
                          title="Hapus Order"
                        >
                          <FaTrash className="text-base" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editingShippingOrder && (
        <>
          <div className="fixed inset-0 z-50 hidden md:flex flex-col bg-[var(--background)] animate-fade-in overflow-hidden">
            <form
              onSubmit={handleSaveShippingModal}
              className="flex flex-col h-full w-full overflow-hidden"
            >
              <div className="px-8 py-4 bg-[var(--surface)] border-b border-[var(--border)] flex items-center justify-between shrink-0 shadow-sm">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setEditingShippingOrder(null)}
                    className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--border)] rounded-xl transition mr-1"
                    title="Kembali"
                  >
                    <FaArrowLeft size={15} />
                  </button>
                  <div className="w-10 h-10 rounded-xl bg-[var(--primary)]/15 border border-[var(--primary)]/30 flex items-center justify-center text-[var(--primary-text)] text-lg shrink-0">
                    <FaTruck />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-[var(--text-primary)] uppercase tracking-tight flex items-center gap-2">
                      Pengiriman & Status Pesanan
                    </h3>
                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                      <span className="font-mono text-xs font-bold text-[var(--primary-text)] bg-[var(--background)] px-2 py-0.5 rounded border border-[var(--border)]">
                        #{editingShippingOrder.order_number}
                      </span>
                      <span className="text-xs text-[var(--text-secondary)]">·</span>
                      <span className="text-xs font-bold text-[var(--text-primary)]">
                        {editingShippingOrder.nama_lengkap || 'Customer'}
                      </span>
                      {editingShippingOrder.whatsapp && (
                        <a
                          href={`https://wa.me/${String(editingShippingOrder.whatsapp).replace(/[^0-9]/g, '').replace(/^0/, '62')}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-bold bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/25 transition ml-1"
                          title="Hubungi pembeli di WhatsApp"
                        >
                          <FaWhatsapp size={12} /> WA: {editingShippingOrder.whatsapp}
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-[10px] uppercase font-bold tracking-wider text-[var(--text-secondary)]">Total Order</div>
                    <div className="text-sm font-black text-[var(--primary-text)] font-mono">
                      Rp {(editingShippingOrder.total_harga || 0).toLocaleString('id-ID')}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingShippingOrder(null)}
                    className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-xl hover:bg-[var(--border)] transition ml-1"
                    title="Tutup Modal"
                  >
                    <FaTimes size={16} />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                <div className="max-w-6xl mx-auto w-full">
                  <div className="grid grid-cols-12 gap-8">
                    <div className="col-span-5 space-y-4">
                      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-3">
                        <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
                          <span className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider flex items-center gap-1.5">
                            <FaBox className="text-[var(--primary-text)] text-xs" /> Item Dipesan ({editingShippingOrder.merch_order_items?.length || 0})
                          </span>
                          <span className="text-[10px] text-[var(--text-secondary)] font-mono">
                            {new Date(editingShippingOrder.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </span>
                        </div>
                        <div className="max-h-56 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                          {editingShippingOrder.merch_order_items && editingShippingOrder.merch_order_items.length > 0 ? (
                            editingShippingOrder.merch_order_items.map((item, idx) => (
                              <div key={idx} className="flex items-start justify-between text-xs py-1.5 border-b border-[var(--border-sub)] last:border-0">
                                <div>
                                  <p className="font-bold text-[var(--text-primary)] leading-tight">{item.item_name}</p>
                                  {item.size && (
                                    <span className="text-[10px] text-[var(--text-secondary)] font-medium">Ukuran: {item.size}</span>
                                  )}
                                </div>
                                <div className="text-right shrink-0 ml-2">
                                  <span className="font-mono font-bold text-[var(--primary-text)] tabular-nums">x{item.quantity}</span>
                                  {item.subtotal_price && (
                                    <p className="text-[10px] text-[var(--text-secondary)] tabular-nums">Rp {Number(item.subtotal_price).toLocaleString('id-ID')}</p>
                                  )}
                                </div>
                              </div>
                            ))
                          ) : (
                            <p className="text-xs text-[var(--text-secondary)] italic">Tidak ada rincian item.</p>
                          )}
                        </div>
                      </div>

                      {renderBuyerNoteHighlight(editingShippingOrder.catatan)}
                    </div>

                    <div className="col-span-7 space-y-4">
                      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-2.5">
                        <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">
                          Status Pesanan <span className="text-red-400">*</span>
                        </label>
                        <CustomSelect
                          value={shippingForm.status}
                          onChange={e => setShippingForm({ ...shippingForm, status: e.target.value })}
                          options={[
                            { value: 'pending', label: 'Pending (Menunggu Verifikasi)' },
                            { value: 'paid', label: 'Lunas / Terverifikasi' },
                            { value: 'packing', label: 'Sedang Dikemas' },
                            { value: 'shipped', label: 'Sudah Dikirim' },
                            { value: 'completed', label: 'Selesai (Konfirmasi Admin)' },
                            { value: 'cancelled', label: 'Dibatalkan' }
                          ]}
                        />
                        <p className="text-[10px] text-[var(--text-secondary)] mt-1">
                          Status saat ini: <span className="font-bold text-[var(--primary-text)]">{shippingForm.status.toUpperCase()}</span>
                        </p>
                      </div>

                      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 space-y-4">
                        <div>
                          <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2">
                            Metode Pengambilan / Pengiriman <span className="text-red-400">*</span>
                          </label>
                          <div className="grid grid-cols-2 gap-3">
                            <button
                              type="button"
                              onClick={() => setShippingForm(prev => ({ ...prev, delivery_method: 'pickup_event' }))}
                              className={`p-3.5 rounded-xl text-left transition-all flex flex-col gap-1.5 ${shippingForm.delivery_method === 'pickup_event'
                                ? 'bg-[var(--delivery-active-bg)] border-[1.5px] border-[var(--delivery-active-border)] text-[var(--delivery-active-text)] shadow-sm'
                                : 'bg-[var(--surface-sub)] border border-[var(--pill-border)] text-[var(--text-secondary)] hover:border-[#B8AA99] hover:text-[var(--text-primary)]'
                                }`}
                            >
                              <div className="flex items-center gap-2 font-bold text-xs">
                                <FaStore className="text-sm shrink-0" /> Ambil di Event
                              </div>
                              <p className="text-[11px] opacity-80 leading-tight">
                                Diambil langsung pembeli di booth official venue
                              </p>
                            </button>

                            <button
                              type="button"
                              onClick={() => setShippingForm(prev => ({ ...prev, delivery_method: 'shipping' }))}
                              className={`p-3.5 rounded-xl text-left transition-all flex flex-col gap-1.5 ${shippingForm.delivery_method === 'shipping'
                                ? 'bg-[var(--delivery-active-bg)] border-[1.5px] border-[var(--delivery-active-border)] text-[var(--delivery-active-text)] shadow-sm'
                                : 'bg-[var(--surface-sub)] border border-[var(--pill-border)] text-[var(--text-secondary)] hover:border-[#B8AA99] hover:text-[var(--text-primary)]'
                                }`}
                            >
                              <div className="flex items-center gap-2 font-bold text-xs">
                                <FaTruck className="text-sm shrink-0" /> Dikirim ke Alamat
                              </div>
                              <p className="text-[11px] opacity-80 leading-tight">
                                Dikirim ekspedisi via kurir ke alamat pembeli
                              </p>
                            </button>
                          </div>
                        </div>

                        {shippingForm.delivery_method === 'shipping' ? (
                          <div className="space-y-4 p-4 rounded-xl bg-[var(--surface-sub)] border border-[var(--border-sub)]">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--primary-text)] border-b border-[var(--border-sub)] pb-2.5">
                              <FaMapMarkerAlt size={13} /> Detail Alamat &amp; Ekspedisi Pengiriman
                            </div>

                            <div>
                              <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                                Alamat Lengkap <span className="text-red-400">*</span>
                              </label>
                              <textarea
                                rows={3}
                                value={shippingForm.shipping_address}
                                onChange={e => setShippingForm({ ...shippingForm, shipping_address: e.target.value })}
                                placeholder="Nama jalan, nomor rumah/kantor, RT/RW, kelurahan, kecamatan"
                                className="w-full px-3.5 py-2.5 bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)] text-xs rounded-xl placeholder:text-[var(--input-placeholder)] focus:bg-[var(--input-bg-focus)] focus:outline-none focus:border-[var(--input-focus)] resize-none transition"
                                required
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                                  Kota / Kabupaten <span className="text-red-400">*</span>
                                </label>
                                <input
                                  type="text"
                                  value={shippingForm.shipping_city}
                                  onChange={e => setShippingForm({ ...shippingForm, shipping_city: e.target.value })}
                                  placeholder="Contoh: Jakarta Selatan"
                                  className="w-full px-3 py-2 bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)] text-xs rounded-xl placeholder:text-[var(--input-placeholder)] focus:bg-[var(--input-bg-focus)] focus:outline-none focus:border-[var(--input-focus)] transition"
                                  required
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                                  Kode Pos <span className="font-normal text-[10px] text-[var(--text-secondary)]">(opsional)</span>
                                </label>
                                <input
                                  type="text"
                                  value={shippingForm.shipping_postal_code}
                                  onChange={e => setShippingForm({ ...shippingForm, shipping_postal_code: e.target.value })}
                                  placeholder="Contoh: 12810"
                                  className="w-full px-3 py-2 bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)] text-xs font-mono rounded-xl placeholder:text-[var(--input-placeholder)] focus:bg-[var(--input-bg-focus)] focus:outline-none focus:border-[var(--input-focus)] transition"
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[var(--border-sub)]">
                              <div>
                                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                                  Kurir / Ekspedisi <span className="font-normal text-[10px] text-[var(--text-secondary)]">(opsional)</span>
                                </label>
                                <input
                                  type="text"
                                  value={shippingForm.shipping_courier}
                                  onChange={e => setShippingForm({ ...shippingForm, shipping_courier: e.target.value })}
                                  placeholder="JNE, J&T, SiCepat, Wahana, dll"
                                  className="w-full px-3 py-2 bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)] text-xs rounded-xl placeholder:text-[var(--input-placeholder)] focus:bg-[var(--input-bg-focus)] focus:outline-none focus:border-[var(--input-focus)] transition"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                                  Nomor Resi <span className="font-normal text-[10px] text-[var(--text-secondary)]">(opsional)</span>
                                </label>
                                <input
                                  type="text"
                                  value={shippingForm.tracking_number}
                                  onChange={e => setShippingForm({ ...shippingForm, tracking_number: e.target.value })}
                                  placeholder="Contoh: JP1234567890"
                                  className="w-full px-3 py-2 bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)] text-xs font-mono rounded-xl placeholder:text-[var(--input-placeholder)] focus:bg-[var(--input-bg-focus)] focus:outline-none focus:border-[var(--input-focus)] transition"
                                />
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="p-4 rounded-xl bg-[var(--surface-sub)] border border-[var(--border-sub)] text-xs text-[var(--text-secondary)] space-y-3">
                            <p className="font-bold text-amber-800 dark:text-amber-300 flex items-center gap-2 text-sm">
                              <FaStore size={14} /> Pengambilan Langsung di Venue
                            </p>
                            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                              Pesanan ini disiapkan untuk diambil langsung oleh pembeli di booth merchandise resmi Kohi Sekai pada saat event berlangsung.
                            </p>
                            <div className="p-3.5 rounded-lg bg-[var(--surface)] border border-[var(--border-sub)] text-[11px] text-[var(--text-primary)] space-y-1.5">
                              <p className="font-bold text-[var(--primary-text)]">Petunjuk Operasional Booth:</p>
                              <ul className="list-disc list-inside space-y-1 text-[var(--text-secondary)]">
                                <li>Cukup tunjukkan Order #{editingShippingOrder.order_number} atau nama &quot;{editingShippingOrder.nama_lengkap}&quot;</li>
                                <li>Pastikan status telah diverifikasi menjadi &quot;Lunas&quot; sebelum barang diserahkan ke pembeli</li>
                              </ul>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-8 py-4 bg-[var(--surface)] border-t border-[var(--border)] flex items-center justify-between shrink-0 shadow-lg">
                <div className="max-w-6xl mx-auto w-full flex items-center justify-between flex-wrap gap-4">
                  <span className="text-xs text-[var(--text-secondary)]">
                    Semua perubahan status & pengiriman langsung tersinkronisasi ke database.
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setEditingShippingOrder(null)}
                      className="px-6 py-2.5 rounded-xl bg-[var(--surface)] hover:bg-[#F3EDE4] dark:hover:bg-[var(--surface-sub)] border border-[var(--border-cancel)] text-xs font-bold text-[#2B2018] dark:text-[var(--text-secondary)] transition active:scale-95"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="px-7 py-2.5 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs font-black transition shadow-sm active:scale-95 flex items-center gap-2"
                    >
                      <FaTruck size={12} /> Simpan Perubahan
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>

          <div className="fixed inset-0 z-50 md:hidden flex flex-col justify-end bg-black/85">
            <div
              className="absolute inset-0"
              onClick={() => setEditingShippingOrder(null)}
            />
            <form
              onSubmit={handleSaveShippingModal}
              className="relative w-full max-h-[92vh] bg-[var(--surface)] border-t border-[var(--border)] rounded-t-3xl shadow-2xl flex flex-col overflow-hidden z-10 animate-slide-up"
            >
              <div className="w-12 h-1.5 bg-[var(--border)] rounded-full mx-auto my-3 shrink-0" />

              <div className="px-5 pb-3 border-b border-[var(--border)] flex items-start justify-between shrink-0">
                <div>
                  <h3 className="text-base font-black text-[var(--text-primary)] uppercase tracking-tight flex items-center gap-2">
                    <FaTruck className="text-[var(--primary-text)] text-sm" /> Pengiriman & Status
                  </h3>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className="font-mono text-xs font-bold text-[var(--primary-text)]">
                      #{editingShippingOrder.order_number}
                    </span>
                    <span className="text-xs text-[var(--text-secondary)]">·</span>
                    <span className="text-xs font-bold text-[var(--text-primary)]">
                      {editingShippingOrder.nama_lengkap || 'Customer'}
                    </span>
                    {editingShippingOrder.whatsapp && (
                      <a
                        href={`https://wa.me/${String(editingShippingOrder.whatsapp).replace(/[^0-9]/g, '').replace(/^0/, '62')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 border border-emerald-500/30 text-emerald-400"
                      >
                        <FaWhatsapp size={10} /> WA
                      </a>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingShippingOrder(null)}
                  className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-lg hover:bg-[var(--border)] transition"
                >
                  <FaTimes size={16} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scrollbar">
                <div className="p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-[var(--text-secondary)] border-b border-[var(--border)] pb-1.5">
                    <span className="flex items-center gap-1.5 text-[var(--primary-text)]">
                      <FaBox size={11} /> Item ({editingShippingOrder.merch_order_items?.length || 0})
                    </span>
                    <span className="text-[var(--primary-text)] font-black">
                      Rp {(editingShippingOrder.total_harga || 0).toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="space-y-1.5 max-h-28 overflow-y-auto custom-scrollbar">
                    {editingShippingOrder.merch_order_items && editingShippingOrder.merch_order_items.length > 0 ? (
                      editingShippingOrder.merch_order_items.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-xs">
                          <span className="text-[var(--text-primary)] truncate max-w-[200px]">
                            {item.item_name} {item.size ? `(${item.size})` : ''}
                          </span>
                          <span className="font-mono font-bold text-[var(--primary-text)] shrink-0 tabular-nums">x{item.quantity}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-[11px] text-[var(--text-secondary)] italic">Tidak ada rincian item.</p>
                    )}
                  </div>
                </div>

                {renderBuyerNoteHighlight(editingShippingOrder.catatan)}

                <div>
                  <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2">
                    Metode Pengiriman <span className="text-red-400">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setShippingForm(prev => ({ ...prev, delivery_method: 'pickup_event' }))}
                      className={`p-3 rounded-xl border text-left transition-all flex flex-col gap-1 ${shippingForm.delivery_method === 'pickup_event'
                        ? 'bg-amber-500/15 border-amber-500 text-amber-300 ring-1 ring-amber-500'
                        : 'bg-[var(--background)] border-[var(--border)] text-[var(--text-secondary)]'
                        }`}
                    >
                      <div className="flex items-center gap-1.5 font-bold text-xs">
                        <FaStore className="text-xs shrink-0" /> Ambil di Event
                      </div>
                      <p className="text-[10px] text-[var(--text-secondary)]">Booth venue</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShippingForm(prev => ({ ...prev, delivery_method: 'shipping' }))}
                      className={`p-3 rounded-xl border text-left transition-all flex flex-col gap-1 ${shippingForm.delivery_method === 'shipping'
                        ? 'bg-[var(--primary)]/15 border-[var(--primary)] text-[var(--primary-text)] ring-1 ring-[var(--primary)]'
                        : 'bg-[var(--background)] border-[var(--border)] text-[var(--text-secondary)]'
                        }`}
                    >
                      <div className="flex items-center gap-1.5 font-bold text-xs">
                        <FaTruck className="text-xs shrink-0" /> Dikirim
                      </div>
                      <p className="text-[10px] text-[var(--text-secondary)]">Ekspedisi kurir</p>
                    </button>
                  </div>
                </div>

                {shippingForm.delivery_method === 'shipping' ? (
                  <div className="space-y-3 p-3.5 rounded-xl bg-[var(--background)] border border-[var(--border)]">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--primary-text)]">
                      <FaMapMarkerAlt size={12} /> Detail Alamat Pengiriman
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                        Alamat Lengkap <span className="text-red-400">*</span>
                      </label>
                      <textarea
                        rows={2}
                        value={shippingForm.shipping_address}
                        onChange={e => setShippingForm({ ...shippingForm, shipping_address: e.target.value })}
                        placeholder="Nama jalan, nomor rumah, RT/RW"
                        className="w-full px-3 py-2 bg-[var(--surface)] border border-[var(--border)] text-[var(--text-primary)] text-xs rounded-xl focus:outline-none focus:border-[var(--primary)] resize-none"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                          Kota <span className="text-red-400">*</span>
                        </label>
                        <input
                          type="text"
                          value={shippingForm.shipping_city}
                          onChange={e => setShippingForm({ ...shippingForm, shipping_city: e.target.value })}
                          placeholder="Jakarta Selatan"
                          className="w-full px-3 py-2 bg-[var(--surface)] border border-[var(--border)] text-[var(--text-primary)] text-xs rounded-xl focus:outline-none focus:border-[var(--primary)]"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                          Kode Pos
                        </label>
                        <input
                          type="text"
                          value={shippingForm.shipping_postal_code}
                          onChange={e => setShippingForm({ ...shippingForm, shipping_postal_code: e.target.value })}
                          placeholder="12810"
                          className="w-full px-3 py-2 bg-[var(--surface)] border border-[var(--border)] text-[var(--text-primary)] text-xs font-mono rounded-xl focus:outline-none focus:border-[var(--primary)]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--border)]/60">
                      <div>
                        <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                          Kurir
                        </label>
                        <input
                          type="text"
                          value={shippingForm.shipping_courier}
                          onChange={e => setShippingForm({ ...shippingForm, shipping_courier: e.target.value })}
                          placeholder="JNE, J&T"
                          className="w-full px-3 py-2 bg-[var(--surface)] border border-[var(--border)] text-[var(--text-primary)] text-xs rounded-xl focus:outline-none focus:border-[var(--primary)]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                          Nomor Resi
                        </label>
                        <input
                          type="text"
                          value={shippingForm.tracking_number}
                          onChange={e => setShippingForm({ ...shippingForm, tracking_number: e.target.value })}
                          placeholder="Resi"
                          className="w-full px-3 py-2 bg-[var(--surface)] border border-[var(--border)] text-[var(--text-primary)] text-xs font-mono rounded-xl focus:outline-none focus:border-[var(--primary)]"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--text-secondary)] space-y-1">
                    <p className="font-bold text-amber-300 flex items-center gap-1.5">
                      <FaStore size={12} /> Ambil di Booth Venue
                    </p>
                    <p className="text-[11px] leading-relaxed">
                      Pesanan diambil langsung di booth merchandise event oleh pembeli.
                    </p>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
                    Status Pesanan
                  </label>
                  <CustomSelect
                    value={shippingForm.status}
                    onChange={e => setShippingForm({ ...shippingForm, status: e.target.value })}
                    options={[
                      { value: 'pending', label: 'Pending (Menunggu Verifikasi)' },
                      { value: 'paid', label: 'Lunas / Terverifikasi' },
                      { value: 'packing', label: 'Sedang Dikemas' },
                      { value: 'shipped', label: 'Sudah Dikirim' },
                      { value: 'completed', label: 'Selesai (Konfirmasi Admin)' },
                      { value: 'cancelled', label: 'Dibatalkan' }
                    ]}
                  />
                </div>
              </div>

              <div className="p-4 bg-[var(--surface)] border-t border-[var(--border)] flex gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditingShippingOrder(null)}
                  className="w-1/3 py-2.5 rounded-xl bg-[var(--surface)] hover:bg-[#F3EDE4] dark:hover:bg-[var(--surface-sub)] border border-[var(--border-cancel)] text-xs font-bold text-[#2B2018] dark:text-[var(--text-secondary)] active:scale-95 text-center"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="w-2/3 py-2.5 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs font-black active:scale-95 text-center shadow-sm"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </>
      )}

      {showManualMerchModal && (
        <ManualMerchOrderModal
          isOpen={showManualMerchModal}
          onClose={() => setShowManualMerchModal(false)}
          merch={merch}
          onSuccess={() => {
            if (onFetchMerchOrders) onFetchMerchOrders()
            if (onRefreshMerch) onRefreshMerch()
            if (onRefreshPending) onRefreshPending()
          }}
        />
      )}
    </div>
  )
}

export default MerchOrdersView
