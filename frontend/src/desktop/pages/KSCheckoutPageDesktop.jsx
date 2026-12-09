import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  FaArrowLeft,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaClock,
  FaUsers,
  FaCheckCircle,
  FaCheck,
  FaCopy,
  FaInstagram,
  FaUser,
  FaExternalLinkAlt,
  FaCreditCard,
  FaQrcode,
  FaTrash,
  FaShoppingCart,
  FaUserCheck,
  FaEdit,
  FaInfoCircle,
  FaSearchPlus,
  FaDownload,
  FaTimes
} from 'react-icons/fa'
import KSHeader from '../../components/KSHeader'
import { useCheckout } from '../../shared/context/CheckoutContext'
import { QrisDynamicCode } from '../../components/ui/QrisDynamicCode'
import { downloadQrisPng } from '../../utils/qris'
import { getAssetPath } from '../../lib/pathUtils'
import ImageUploadDropzone from '../../components/ui/ImageUploadDropzone'

const KSCheckoutPageDesktop = () => {
  const [showQrisModal, setShowQrisModal] = useState(false)
  const [downloadingQris, setDownloadingQris] = useState(false)

  const {
    event,
    filteredMembers,
    selectedMember,
    ticketType,
    handleSelectMember,
    handleSelectGroup,
    isRegularEnabled,
    wideChekiEnabled,
    chekiGrupEnabled,
    customOptions,
    regularPrice,
    widePrice,
    groupChekiPrice,
    unitPrice,
    totalPrice,
    chekiVariant,
    setChekiVariant,
    sesiMode,
    setSesiMode,
    quantity,
    setQuantity,
    cartItems,
    handleAddToCart,
    handleRemoveCartItem,
    getCartItemQty,
    getMemberTotalInCart,
    updateCartItemDelta,
    grandTotal,
    catatan,
    setCatatan,
    form,
    file,
    setFile,
    filePreview,
    setFilePreview,
    uploading,
    submitting,
    orderSuccess,
    copiedRekening,
    handleCopyRekening,
    paymentMethodSelected,
    setPaymentMethodSelected,
    enableTf,
    enableQris,
    qrisImageUrl,
    qrisPayload,
    qrisMerchantName,
    qrisMode,
    bankName,
    rekeningNumber,
    rekeningName,
    handleSubmitOrder,
    loading
  } = useCheckout()

  // QRIS rendering mode: dynamic locks the nominal, static asks the buyer to type it.
  const hasQris = Boolean(qrisPayload || qrisImageUrl)
  const showDynamicQris = qrisMode === 'dynamic' && Boolean(qrisPayload)

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-xs font-black tracking-widest text-text-secondary uppercase">
            Memuat Checkout Tiket...
          </p>
        </div>
      </div>
    )
  }

  // Active member preview photo for dashed live preview
  const activeSelectedPhoto = ticketType === 'group'
    ? '/images/members/group.webp'
    : (selectedMember?.shop_image_url || selectedMember?.image_url || '/images/members/placeholder.webp')

  const activeSelectedName = ticketType === 'group'
    ? 'Cheki Grup (Semua Member)'
    : `${chekiVariant === 'wide' ? 'Wide Cheki' : 'Regular Cheki'} ${selectedMember?.nama_panggung || 'Member'}`

  return (
    <div className="min-h-screen bg-background bg-pattern-dots text-text-primary selection:bg-primary/30">
      <KSHeader />

      <main className="pt-24 sm:pt-28 pb-20">
        <div className="container mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-6">

          {/* === NAVIGATION BREADCRUMB & HEADER === */}
          <div className="flex items-center justify-between border-b border-border pb-3">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-text-secondary hover:text-primary transition-colors group"
            >
              <FaArrowLeft className="group-hover:-translate-x-1 transition-transform" />
              <span>Kembali ke Kalender Shop</span>
            </Link>

            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-text-secondary">
                Checkout tiket
              </span>
            </div>
          </div>

          {/* === SUCCESS VIEW === */}
          {orderSuccess ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-2xl mx-auto bg-surface border border-border rounded-3xl p-6 sm:p-12 text-center space-y-8 shadow-sm"
            >
              <div className="w-20 h-20 rounded-full bg-success/15 text-success flex items-center justify-center mx-auto border border-success/30">
                <FaCheckCircle size={40} />
              </div>

              <div>
                <span className="text-xs font-mono font-bold text-primary tracking-widest block uppercase mb-1">
                  ORDER RECAP #{orderSuccess.order_number}
                </span>
                <h1 className="text-3xl sm:text-4xl font-black uppercase text-text-primary tracking-tight">
                  PESANAN TIKET BERHASIL!
                </h1>
                <p className="text-xs sm:text-sm text-text-secondary mt-2 max-w-md mx-auto leading-relaxed font-medium">
                  Bukti pembayaran atas nama <strong className="text-text-primary font-bold">{form.nama_lengkap}</strong> telah diterima dan sedang diproses oleh staf Kohi Sekai.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-background border border-border text-left space-y-3 text-xs">
                <div className="flex justify-between items-center pb-3 border-b border-border">
                  <span className="text-text-secondary font-medium">Jadwal Event:</span>
                  <span className="font-bold text-text-primary">{event?.nama}</span>
                </div>
                <div className="flex justify-between items-start pb-3 border-b border-border">
                  <span className="text-text-secondary font-medium">Rincian Tiket:</span>
                  <div className="text-right space-y-1">
                    {orderSuccess.submittedItems && orderSuccess.submittedItems.length > 0 ? (
                      orderSuccess.submittedItems.map((it, idx) => (
                        <div key={idx} className="font-bold text-text-primary">
                          {it.quantity}x {it.memberName} ({it.chekiVariant === 'wide' ? 'Wide' : 'Regular'} · {it.sesiMode})
                        </div>
                      ))
                    ) : (
                      <span className="font-bold text-text-primary">
                        {quantity}x {ticketType === 'group' ? 'Group Cheki' : `2-Shot with ${selectedMember?.nama_panggung || 'Member'}`}
                      </span>
                    )}
                  </div>
                </div>
                {catatan && (
                  <div className="flex justify-between items-start pb-3 border-b border-border">
                    <span className="text-text-secondary font-medium shrink-0">Catatan / Request:</span>
                    <span className="font-bold text-text-primary text-right max-w-xs break-words [overflow-wrap:anywhere]">{catatan}</span>
                  </div>
                )}
                <div className="flex justify-between items-center pt-1 text-sm">
                  <span className="font-black text-text-primary uppercase">Total Pembayaran:</span>
                  <span className="font-black text-primary text-base font-mono">
                    Rp {orderSuccess.finalTotal.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 pt-2">
                <Link
                  to="/profile"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-primary text-white font-bold text-xs uppercase tracking-wider hover:opacity-90 transition-all shadow-sm"
                >
                  <FaUser size={13} />
                  <span>Lihat di Profil</span>
                </Link>

                <a
                  href="https://instagram.com/kohisekai"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-surface border border-border text-text-primary font-bold text-xs uppercase tracking-wider hover:border-primary transition-all shadow-sm"
                >
                  <FaInstagram size={15} />
                  <span>Instagram Official</span>
                  <FaExternalLinkAlt size={10} className="opacity-60" />
                </a>

                <Link
                  to="/shop"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-background border border-border text-text-secondary hover:text-text-primary font-bold text-xs uppercase tracking-wider hover:border-border/80 transition-all"
                >
                  <span>Cek Event Lain</span>
                </Link>
              </div>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmitOrder} className="space-y-6">

              {/* === RINGKAS ATAS: JUDUL + STRIP EVENT + STRIP PEMBELI === */}
              <div className="space-y-3">
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-primary">Langkah terakhir</p>
                  <h1 className="text-2xl sm:text-3xl font-black uppercase text-text-primary tracking-tight">
                    Selesaikan pesanan cheki
                  </h1>
                  <p className="text-sm text-text-secondary max-w-xl leading-relaxed">Pilih member, atur sesi, lalu kirim bukti pembayaran. Tim Kohi Sekai akan memverifikasi pesananmu.</p>
                </div>

                {/* Strip Event (1 baris tipis ringkas) */}
                {event && (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-text-secondary py-2.5 px-3.5 rounded-xl bg-surface border border-border">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-primary bg-primary/10 px-2.5 py-1 rounded-full border border-primary/20 shrink-0">
                      Jadwal panggung
                    </span>
                    <strong className="font-black text-text-primary uppercase tracking-wide">
                      {event.nama}
                    </strong>
                    <span className="hidden sm:inline text-border">·</span>
                    <span className="flex items-center gap-1.5 font-medium">
                      <FaCalendarAlt className="text-primary text-[11px]" />
                      <span>{event.tanggal} {event.bulan} {event.tahun}</span>
                    </span>
                    <span className="hidden sm:inline text-border">·</span>
                    <span className="flex items-center gap-1.5 font-medium">
                      <FaMapMarkerAlt className="text-primary text-[11px]" />
                      <span>{event.lokasi}</span>
                    </span>
                    <span className="hidden sm:inline text-border">·</span>
                    <span className="flex items-center gap-1.5 font-medium">
                      <FaClock className="text-primary text-[11px]" />
                      <span>{event.cheki_time || event.event_time || 'Sesi Cheki'}</span>
                    </span>
                  </div>
                )}

                {/* Strip Pembeli (1 baris tipis ringkas dengan tombol Ubah Profil) */}
                <div className="flex flex-wrap items-center justify-between gap-3 py-2 px-3.5 rounded-xl bg-surface border border-border text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <FaUserCheck className="text-success text-xs shrink-0" />
                    <span className="text-text-secondary">Pemesan</span>
                    <strong className="text-text-primary font-bold">{form.nama_lengkap || 'Penggemar'}</strong>
                    <span className="text-border">·</span>
                    <span className="text-text-secondary font-mono">{form.whatsapp || 'WA belum diisi'}</span>
                    {form.instagram && (
                      <>
                        <span className="text-border">·</span>
                        <span className="text-text-secondary">{form.instagram}</span>
                      </>
                    )}
                  </div>
                  <Link
                    to="/profile"
                    className="px-3 py-1 rounded-lg bg-background border border-border text-[11px] font-bold text-primary hover:border-primary transition-colors inline-flex items-center gap-1.5 shrink-0"
                  >
                    <FaEdit size={11} />
                    <span>Ubah profil</span>
                  </Link>
                </div>
              </div>

              {/* === GRID 2 KOLOM (KIRI ~58%, KANAN ~42% STICKY) === */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

                {/* === KOLOM KIRI (lg:col-span-7): PILIH MEMBER & SESI === */}
                <div className="lg:col-span-7 bg-surface border border-border rounded-3xl p-6 space-y-6">
                  
                  {/* Header Panel Kiri */}
                  <div className="flex items-center justify-between border-b border-border pb-4">
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-lg bg-primary/15 text-primary text-xs font-black flex items-center justify-center">
                        1
                      </span>
                      <div>
                        <h2 className="text-base sm:text-lg font-black uppercase text-text-primary tracking-tight">
                          Pilih member &amp; sesi
                        </h2>
                        <p className="text-[11px] text-text-secondary mt-0.5">Tentukan siapa yang ingin kamu temui di sesi cheki.</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-text-secondary bg-background border border-border px-3 py-1 rounded-full">
                      {filteredMembers.length} Member Lineup
                    </span>
                  </div>

                  {/* Top Segmented Toggle: 2-Shot vs 1-Shot */}
                  <div className="p-1 rounded-2xl bg-background border border-border grid grid-cols-2 gap-1">
                    <button
                      type="button"
                      onClick={() => setSesiMode('2SHT')}
                      className={`py-2.5 px-3 rounded-xl text-xs font-black uppercase tracking-wider text-center transition-all ${
                        sesiMode === '2SHT'
                          ? 'bg-primary text-white shadow'
                          : 'text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      2-Shot
                    </button>

                    <button
                      type="button"
                      onClick={() => setSesiMode('1SHT')}
                      className={`py-2.5 px-3 rounded-xl text-xs font-black uppercase tracking-wider text-center transition-all ${
                        sesiMode === '1SHT'
                          ? 'bg-primary text-white shadow'
                          : 'text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      1-Shot
                    </button>
                  </div>

                  {/* Member Grid */}
                  <div className="space-y-3">
                    <label className="block text-xs font-black uppercase tracking-wider text-text-secondary">
                      Lineup Member
                    </label>

                    {(() => {
                      const variants = [
                        ...(isRegularEnabled ? [{ key: 'regular', label: 'Regular Cheki', price: regularPrice }] : []),
                        ...(wideChekiEnabled ? [{ key: 'wide', label: 'Wide Cheki', price: widePrice }] : []),
                        ...customOptions.map((opt) => ({
                          key: opt.label,
                          label: opt.label,
                          price: Number(opt.price || 0)
                        }))
                      ]

                      return (
                        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                          {/* Cheki Grup (Semua Member) jika aktif */}
                          {chekiGrupEnabled && (() => {
                            const groupQty = getCartItemQty({
                              ticketType: 'group',
                              memberId: null,
                              chekiVariant: 'group',
                              sesiMode
                            })

                            return (
                              <div
                                className={`rounded-2xl overflow-hidden border bg-surface flex flex-col transition-all ${
                                  groupQty > 0 ? 'border-primary ring-1 ring-primary/40' : 'border-border'
                                }`}
                              >
                                <div className="relative aspect-[3/4] w-full overflow-hidden bg-background flex flex-col items-center justify-center p-3">
                                  {groupQty > 0 && (
                                    <span className="absolute top-2 right-2 min-w-[22px] h-[22px] px-1.5 rounded-md bg-primary text-white text-[11px] font-black font-mono flex items-center justify-center shadow z-10">
                                      {groupQty}
                                    </span>
                                  )}
                                  <div className="w-12 h-12 rounded-xl bg-primary/15 text-primary flex items-center justify-center mb-2">
                                    <FaUsers size={22} />
                                  </div>
                                  <span className="text-[11px] font-black uppercase text-text-primary text-center tracking-wide block">
                                    Cheki Grup
                                  </span>
                                  <span className="text-[9px] text-text-secondary text-center mt-0.5 font-medium">
                                    Semua Member
                                  </span>
                                </div>

                                <div className="p-3 pt-2.5 flex-1 flex flex-col justify-between">
                                  <h3 className="text-xs font-black uppercase tracking-wide text-text-primary truncate pb-2">
                                    Cheki Grup
                                  </h3>

                                  <div className="space-y-1.5 pt-2 border-t border-border/60">
                                    {(() => {
                                      const shortLabel = `Grup (${sesiMode === '2SHT' ? '2-Shot' : '1-Shot'})`
                                      const price = Number(groupChekiPrice || 0)

                                      if (groupQty === 0) {
                                        return (
                                          <button
                                            type="button"
                                            onClick={() =>
                                              updateCartItemDelta({
                                                ticketType: 'group',
                                                member: null,
                                                chekiVariant: 'group',
                                                unitPrice: price,
                                                sesiMode,
                                                delta: 1
                                              })
                                            }
                                            aria-label="Tambah Cheki Grup"
                                            className="w-full min-h-[42px] px-2.5 py-2 rounded-xl bg-background/60 hover:bg-primary/10 border border-border/70 hover:border-primary/50 flex items-center justify-between gap-2 text-left transition-all active:scale-[0.98] group"
                                          >
                                            <span className="text-xs font-bold text-text-primary group-hover:text-primary transition-colors truncate">
                                              {shortLabel}
                                            </span>
                                            <span className="text-xs font-mono font-bold text-primary shrink-0">
                                              Rp {price.toLocaleString('id-ID')}
                                            </span>
                                          </button>
                                        )
                                      }

                                      return (
                                        <div className="w-full min-h-[42px] px-2.5 py-1.5 rounded-xl bg-primary/10 border border-primary/50 flex items-center justify-between gap-2 transition-all">
                                          <div className="min-w-0">
                                            <span className="text-[11px] font-black text-text-primary block leading-tight truncate">
                                              {shortLabel}
                                            </span>
                                            <span className="text-[10px] font-mono font-semibold text-primary block">
                                              Rp {price.toLocaleString('id-ID')}
                                            </span>
                                          </div>

                                          <div className="flex items-center gap-1 shrink-0">
                                            <button
                                              type="button"
                                              onClick={() =>
                                                updateCartItemDelta({
                                                  ticketType: 'group',
                                                  member: null,
                                                  chekiVariant: 'group',
                                                  unitPrice: price,
                                                  sesiMode,
                                                  delta: -1
                                                })
                                              }
                                              aria-label="Kurangi Cheki Grup"
                                              className="w-7 h-7 rounded-lg bg-surface border border-border hover:border-primary text-primary font-black text-sm flex items-center justify-center transition-colors"
                                            >
                                              -
                                            </button>
                                            <span className="min-w-[20px] text-center text-xs font-black font-mono text-text-primary">
                                              {groupQty}
                                            </span>
                                            <button
                                              type="button"
                                              onClick={() =>
                                                updateCartItemDelta({
                                                  ticketType: 'group',
                                                  member: null,
                                                  chekiVariant: 'group',
                                                  unitPrice: price,
                                                  sesiMode,
                                                  delta: 1
                                                })
                                              }
                                              aria-label="Tambah Cheki Grup"
                                              disabled={groupQty >= 10}
                                              className="w-7 h-7 rounded-lg bg-primary text-white font-black text-sm flex items-center justify-center transition-colors disabled:opacity-30"
                                            >
                                              +
                                            </button>
                                          </div>
                                        </div>
                                      )
                                    })()}
                                  </div>
                                </div>
                              </div>
                            )
                          })()}

                          {/* Individual Members */}
                          {filteredMembers.map((m) => {
                            const memberId = m.id || m.member_id
                            const totalInCart = getMemberTotalInCart(memberId)
                            const photoSrc = m.shop_image_url || m.image_url || '/images/members/placeholder.webp'

                            return (
                              <div
                                key={memberId}
                                className={`rounded-2xl overflow-hidden border bg-surface flex flex-col transition-all ${
                                  totalInCart > 0 ? 'border-primary ring-1 ring-primary/40' : 'border-border'
                                }`}
                              >
                                <div className="relative aspect-[3/4] w-full overflow-hidden bg-background">
                                  {totalInCart > 0 && (
                                    <span className="absolute top-2 right-2 min-w-[22px] h-[22px] px-1.5 rounded-md bg-primary text-white text-[11px] font-black font-mono flex items-center justify-center shadow z-10">
                                      {totalInCart}
                                    </span>
                                  )}
                                  <img
                                    src={getAssetPath(photoSrc)}
                                    alt={m.nama_panggung}
                                    className="w-full h-full object-cover object-top"
                                    onError={(e) => {
                                      e.target.onerror = null
                                      e.target.src = getAssetPath('/images/members/placeholder.webp')
                                    }}
                                  />
                                </div>

                                <div className="p-3 pt-2.5 flex-1 flex flex-col justify-between">
                                  <h3 className="text-xs font-black uppercase tracking-wide text-text-primary truncate pb-2">
                                    {m.nama_panggung}
                                  </h3>

                                  <div className="space-y-1.5 pt-2 border-t border-border/60">
                                    {variants.map((v) => {
                                      const qty = getCartItemQty({
                                        ticketType: 'member',
                                        memberId,
                                        chekiVariant: v.key,
                                        sesiMode
                                      })

                                      const shortLabel = v.key === 'regular' ? 'Regular' : v.key === 'wide' ? 'Wide' : v.label

                                      if (qty === 0) {
                                        return (
                                          <button
                                            key={v.key}
                                            type="button"
                                            onClick={() =>
                                              updateCartItemDelta({
                                                ticketType: 'member',
                                                member: m,
                                                chekiVariant: v.key,
                                                unitPrice: v.price,
                                                sesiMode,
                                                delta: 1
                                              })
                                            }
                                            aria-label={`Tambah ${v.label} ${m.nama_panggung}`}
                                            className="w-full min-h-[42px] px-2.5 py-2 rounded-xl bg-background/60 hover:bg-primary/10 border border-border/70 hover:border-primary/50 flex items-center justify-between gap-2 text-left transition-all active:scale-[0.98] group"
                                          >
                                            <span className="text-xs font-bold text-text-primary group-hover:text-primary transition-colors truncate">
                                              {shortLabel}
                                            </span>
                                            <span className="text-xs font-mono font-bold text-primary shrink-0">
                                              Rp {v.price.toLocaleString('id-ID')}
                                            </span>
                                          </button>
                                        )
                                      }

                                      return (
                                        <div
                                          key={v.key}
                                          className="w-full min-h-[42px] px-2.5 py-1.5 rounded-xl bg-primary/10 border border-primary/50 flex items-center justify-between gap-2 transition-all"
                                        >
                                          <div className="min-w-0">
                                            <span className="text-[11px] font-black text-text-primary block leading-tight truncate">
                                              {shortLabel}
                                            </span>
                                            <span className="text-[10px] font-mono font-semibold text-primary block">
                                              Rp {v.price.toLocaleString('id-ID')}
                                            </span>
                                          </div>

                                          <div className="flex items-center gap-1 shrink-0">
                                            <button
                                              type="button"
                                              onClick={() =>
                                                updateCartItemDelta({
                                                  ticketType: 'member',
                                                  member: m,
                                                  chekiVariant: v.key,
                                                  unitPrice: v.price,
                                                  sesiMode,
                                                  delta: -1
                                                })
                                              }
                                              aria-label={`Kurangi ${v.label} ${m.nama_panggung}`}
                                              className="w-7 h-7 rounded-lg bg-surface border border-border hover:border-primary text-primary font-black text-sm flex items-center justify-center transition-colors"
                                            >
                                              -
                                            </button>
                                            <span className="min-w-[20px] text-center text-xs font-black font-mono text-text-primary">
                                              {qty}
                                            </span>
                                            <button
                                              type="button"
                                              onClick={() =>
                                                updateCartItemDelta({
                                                  ticketType: 'member',
                                                  member: m,
                                                  chekiVariant: v.key,
                                                  unitPrice: v.price,
                                                  sesiMode,
                                                  delta: 1
                                                })
                                              }
                                              aria-label={`Tambah ${v.label} ${m.nama_panggung}`}
                                              disabled={qty >= 10}
                                              className="w-7 h-7 rounded-lg bg-primary text-white font-black text-sm flex items-center justify-center transition-colors disabled:opacity-30"
                                            >
                                              +
                                            </button>
                                          </div>
                                        </div>
                                      )
                                    })}
                                  </div>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      )
                    })()}
                  </div>

                  {/* Catatan / Request Pose (Dipindah dari kolom kanan ke kiri) */}
                  <div className="space-y-1.5 pt-2 border-t border-border/60">
                    <label className="block text-xs font-black uppercase tracking-wider text-text-secondary">
                      Catatan / Request Pose Pesanan
                    </label>
                    <textarea
                      rows={3}
                      value={catatan}
                      onChange={(e) => setCatatan(e.target.value)}
                      placeholder="Tuliskan request pose khusus, nama panggilan, atau pesan untuk idol dalam pesanan ini..."
                      className="w-full px-4 py-3 rounded-2xl text-xs bg-background border border-border text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-primary transition-colors resize-none font-medium"
                    />
                  </div>

                </div>

                {/* === KOLOM KANAN (lg:col-span-5 sticky top-24): RINGKASAN & PEMBAYARAN === */}
                <div className="lg:col-span-5 sticky top-24 space-y-5">
                  <div className="bg-surface border border-border rounded-3xl p-6 space-y-5">
                    
                    {/* Header Panel Kanan */}
                    <div className="flex items-center justify-between border-b border-border pb-3.5">
                      <div className="flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-lg bg-primary/15 text-primary text-xs font-black flex items-center justify-center">
                          2
                        </span>
                        <div>
                          <h3 className="text-base sm:text-lg font-black uppercase text-text-primary tracking-tight">
                            Ringkasan &amp; pembayaran
                          </h3>
                          <p className="text-[11px] text-text-secondary mt-0.5">Cek rincian, lalu selesaikan pembayaran.</p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full font-mono border border-primary/20">
                        {cartItems.length} Item
                      </span>
                    </div>

                    {/* Rincian Pesanan: Item List ATAU Dashed Live Preview jika kosong */}
                    {cartItems.length === 0 ? (
                      <div className="p-4 rounded-2xl bg-primary/5 border border-dashed border-primary/40 space-y-2">
                        <div className="flex items-center justify-between text-xs text-primary font-bold">
                          <span className="flex items-center gap-1.5">
                            <FaShoppingCart size={11} />
                            <span>Preview Pilihan Saat Ini</span>
                          </span>
                          <span className="font-mono">Rp {totalPrice.toLocaleString('id-ID')}</span>
                        </div>

                        <div className="flex items-center gap-3 pt-1">
                          <div className="w-10 h-12 rounded-lg overflow-hidden bg-background border border-border shrink-0">
                            <img
                              src={getAssetPath(activeSelectedPhoto)}
                              alt="Preview"
                              className="w-full h-full object-cover object-top"
                              onError={(e) => {
                                e.target.onerror = null
                                e.target.src = getAssetPath('/images/members/placeholder.webp')
                              }}
                            />
                          </div>
                          <div className="truncate text-xs space-y-0.5">
                            <div className="font-black text-text-primary uppercase truncate">
                              {activeSelectedName}
                            </div>
                            <div className="text-[10px] text-text-secondary truncate">
                              {quantity}x · {chekiVariant === 'wide' ? 'Wide (16:9)' : 'Regular'} · {sesiMode === '2SHT' ? 'Hadir Event' : '1-Shot Nitip'}
                            </div>
                          </div>
                        </div>

                        <p className="text-[10px] text-text-secondary/80 pt-1 leading-relaxed border-t border-primary/20">
                          Klik tombol <strong>"+ Tambah"</strong> pada kartu member atau Cheki Grup di kolom kiri untuk memasukkan ke keranjang.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                        {cartItems.map((item, idx) => (
                          <div
                            key={item.id || idx}
                            className="p-3 rounded-2xl bg-background border border-border flex items-center justify-between gap-3 hover:border-primary/40 transition-colors"
                          >
                            <div className="flex items-center gap-2.5 truncate">
                              <div className="w-9 h-11 aspect-[3/4] rounded-lg overflow-hidden bg-surface border border-border shrink-0">
                                <img
                                  src={getAssetPath(item.memberPhoto)}
                                  alt={item.memberName}
                                  className="w-full h-full object-cover object-top"
                                  onError={(e) => {
                                    e.target.onerror = null
                                    e.target.src = getAssetPath('/images/members/placeholder.webp')
                                  }}
                                />
                              </div>
                              <div className="truncate space-y-0.5 text-xs">
                                <h5 className="font-black uppercase text-text-primary truncate text-[11px]">
                                  {item.memberName}
                                </h5>
                                <span className="text-[10px] text-text-secondary block truncate">
                                  {item.quantity}x {item.chekiVariant} ({item.sesiMode})
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2.5 shrink-0">
                              <span className="text-xs font-black text-primary font-mono">
                                Rp {item.totalPrice.toLocaleString('id-ID')}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleRemoveCartItem(idx)}
                                className="text-text-secondary hover:text-danger transition-colors p-1"
                                title="Hapus Item"
                              >
                                <FaTrash size={11} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Total Akhir Pembayaran */}
                    <div className="pt-3 border-t border-border flex items-center justify-between">
                      <div>
                        <span className="text-xs uppercase font-black text-text-secondary tracking-wider block">
                          Total pembayaran
                        </span>
                        <span className="text-[10px] text-text-secondary">Termasuk semua item di rincian.</span>
                      </div>
                      <div className="text-2xl sm:text-3xl font-black text-primary font-mono leading-none">
                        Rp {grandTotal.toLocaleString('id-ID')}
                      </div>
                    </div>

                    {/* Metode Pembayaran & Upload Bukti (Nonaktif jika cartItems kosong) */}
                    <div className={`space-y-4 pt-3 border-t border-border transition-opacity ${
                      cartItems.length === 0 ? 'opacity-40 pointer-events-none select-none' : 'opacity-100'
                    }`}>
                      {cartItems.length === 0 && (
                        <p className="text-[10px] text-[var(--warning)] font-bold text-center">
                          Tambahkan minimal 1 item ke keranjang untuk menyelesaikan pembayaran
                        </p>
                      )}

                      {/* Payment Method Switch Tabs */}
                      {enableTf && enableQris && (
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setPaymentMethodSelected('tf')}
                            className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2 text-xs ${
                              paymentMethodSelected === 'tf'
                                ? 'bg-primary/10 border-primary text-text-primary font-bold'
                                : 'bg-background border-border text-text-secondary hover:border-text-secondary/40'
                            }`}
                          >
                            <FaCreditCard size={13} />
                            <span className="uppercase font-black text-[11px]">Transfer Bank</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setPaymentMethodSelected('qris')}
                            className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2 text-xs ${
                              paymentMethodSelected === 'qris'
                                ? 'bg-primary/10 border-primary text-text-primary font-bold'
                                : 'bg-background border-border text-text-secondary hover:border-text-secondary/40'
                            }`}
                          >
                            <FaQrcode size={13} />
                            <span className="uppercase font-black text-[11px]">Scan QRIS</span>
                          </button>
                        </div>
                      )}

                      {/* Bank Transfer Info */}
                      {paymentMethodSelected === 'tf' && (
                        <div className="p-3.5 rounded-2xl bg-background border border-border flex items-center justify-between gap-2 text-xs">
                          <div>
                            <span className="text-[10px] font-black uppercase tracking-wider text-text-secondary block">
                              {bankName}
                            </span>
                            <span className="font-mono text-base font-black text-text-primary tracking-wider block">
                              {rekeningNumber}
                            </span>
                            <span className="text-[10px] text-text-secondary block">
                              a.n. <strong className="text-text-primary">{rekeningName}</strong>
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={handleCopyRekening}
                            className="px-3 py-1.5 rounded-xl bg-surface border border-border text-xs font-bold text-text-primary hover:border-primary transition-colors shrink-0 flex items-center gap-1.5"
                          >
                            <FaCopy className="text-primary" size={11} />
                            <span className="text-[11px]">{copiedRekening ? 'Tersalin!' : 'Salin'}</span>
                          </button>
                        </div>
                      )}

                      {/* QRIS Scan Info */}
                      {paymentMethodSelected === 'qris' && (
                        <div className="p-4 rounded-2xl bg-background border border-border flex flex-col items-center text-center space-y-3">
                          {hasQris ? (
                            <>
                              <button
                                type="button"
                                onClick={() => setShowQrisModal(true)}
                                className="group relative rounded-xl overflow-hidden border border-border bg-white p-1 cursor-zoom-in focus:outline-none focus:border-primary"
                                title="Klik untuk memperbesar QRIS"
                              >
                                {showDynamicQris ? (
                                  <QrisDynamicCode
                                    payload={qrisPayload}
                                    amount={grandTotal}
                                    size={160}
                                  />
                                ) : qrisPayload ? (
                                  <QrisDynamicCode
                                    payload={qrisPayload}
                                    mode="static"
                                    size={160}
                                  />
                                ) : (
                                  <img
                                    src={qrisImageUrl}
                                    alt="QRIS Statis"
                                    className="w-40 h-40 object-contain bg-white"
                                  />
                                )}
                              </button>
                              {qrisMerchantName && (
                                <p className="text-[11px] font-black text-text-primary uppercase tracking-wider">{qrisMerchantName}</p>
                              )}
                              {!showDynamicQris && (
                                <div className="w-full rounded-xl border border-amber-500/40 bg-amber-500/10 p-2.5 text-left">
                                  <p className="text-[11px] font-bold text-amber-300 leading-relaxed">
                                    QRIS Statis — masukkan nominal tepat Rp {Number(grandTotal || 0).toLocaleString('id-ID')} secara manual di aplikasi pembayaran Anda.
                                  </p>
                                </div>
                              )}
                              <div className="flex items-center justify-center gap-2 w-full">
                                <button
                                  type="button"
                                  onClick={() => setShowQrisModal(true)}
                                  className="flex-1 py-2 px-3 rounded-xl bg-surface border border-border hover:border-primary text-xs font-bold text-text-primary flex items-center justify-center gap-1.5 transition-colors"
                                >
                                  <FaSearchPlus size={11} />
                                  <span>Perbesar</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={downloadingQris}
                                  onClick={async () => {
                                    try {
                                      setDownloadingQris(true)
                                      await downloadQrisPng(qrisPayload, {
                                        mode: showDynamicQris ? 'dynamic' : 'static',
                                        amount: grandTotal,
                                        merchantName: qrisMerchantName,
                                        fallbackImageUrl: qrisImageUrl,
                                        filename: `QRIS-Kohi-Sekai-${grandTotal}.png`,
                                      })
                                    } catch {
                                      if (qrisImageUrl) window.open(qrisImageUrl, '_blank', 'noopener,noreferrer')
                                    } finally {
                                      setDownloadingQris(false)
                                    }
                                  }}
                                  className="flex-1 py-2 px-3 rounded-xl bg-primary hover:bg-primary/85 text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                                >
                                  <FaDownload size={11} />
                                  <span>{downloadingQris ? 'Mengunduh...' : 'Download QRIS'}</span>
                                </button>
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="w-40 h-40 flex flex-col items-center justify-center bg-surface rounded-xl p-3 text-text-secondary border border-dashed border-border">
                                <FaQrcode size={40} className="mb-2 text-text-secondary" />
                                <span className="text-[11px] font-black uppercase text-text-primary">QRIS Kohi Sekai</span>
                              </div>
                              {qrisMerchantName && (
                                <p className="text-[11px] font-black text-text-primary uppercase tracking-wider">{qrisMerchantName}</p>
                              )}
                            </>
                          )}
                        </div>
                      )}

                      {/* Unggah Bukti Transfer */}
                      <div className="space-y-1.5">
                        <label className="block text-xs font-black uppercase tracking-wider text-text-secondary">
                          Unggah Bukti Pembayaran <span className="text-danger">*</span>
                        </label>
                        <ImageUploadDropzone
                          previewUrl={filePreview}
                          onImageChange={(compressedWebpFile, blobUrl) => {
                            setFile(compressedWebpFile)
                            setFilePreview(blobUrl)
                          }}
                          onRemove={() => {
                            setFile(null)
                            setFilePreview(null)
                          }}
                          hint="Drop foto bukti (JPG, PNG, WebP) ke sini"
                        />
                      </div>
                    </div>

                    {/* Tombol Submit Order (Disabled jika cart kosong atau bukti belum ada) */}
                    <button
                      type="submit"
                      disabled={submitting || uploading || cartItems.length === 0 || !file}
                      className="w-full py-4 px-6 rounded-2xl bg-primary hover:bg-primary-hover text-white font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 disabled:opacity-40 min-h-[48px] active:scale-[0.99] shadow-sm"
                    >
                      {submitting || uploading ? (
                        <>
                          <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                          <span>Memproses Pesanan...</span>
                        </>
                      ) : (
                        <>
                          <FaCheckCircle size={15} />
                          <span>Kirim pesanan</span>
                        </>
                      )}
                    </button>

                  </div>
                </div>

              </div>

            </form>
          )}

        </div>
      </main>

      {/* QRIS Enlarge Modal */}
      {showQrisModal && hasQris && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setShowQrisModal(false)}
        >
          <div
            className="bg-surface border border-border rounded-2xl p-5 max-w-md w-full space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-text-primary uppercase tracking-wider">
                  Scan QRIS {showDynamicQris ? 'Dinamis' : 'Statis'}
                </h3>
                {qrisMerchantName && (
                  <p className="text-xs text-text-secondary mt-0.5">{qrisMerchantName}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setShowQrisModal(false)}
                className="p-2 rounded-xl bg-background border border-border text-text-secondary hover:text-text-primary transition-colors"
                title="Tutup"
              >
                <FaTimes />
              </button>
            </div>

            <div className="bg-white rounded-xl p-3 border border-border flex items-center justify-center">
              {showDynamicQris ? (
                <QrisDynamicCode
                  payload={qrisPayload}
                  amount={grandTotal}
                  size={280}
                />
              ) : qrisPayload ? (
                <QrisDynamicCode
                  payload={qrisPayload}
                  mode="static"
                  size={280}
                />
              ) : (
                <img
                  src={qrisImageUrl}
                  alt="QRIS Statis"
                  className="max-h-[60vh] w-auto object-contain"
                />
              )}
            </div>

            {!showDynamicQris && (
              <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3">
                <p className="text-xs font-bold text-amber-300 leading-relaxed">
                  QRIS Statis — masukkan nominal tepat Rp {Number(grandTotal || 0).toLocaleString('id-ID')} secara manual di aplikasi pembayaran Anda.
                </p>
              </div>
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowQrisModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-background border border-border text-xs font-bold text-text-secondary hover:text-text-primary transition-colors"
              >
                Tutup
              </button>
              <button
                type="button"
                disabled={downloadingQris}
                onClick={async () => {
                  try {
                    setDownloadingQris(true)
                    await downloadQrisPng(qrisPayload, {
                      mode: showDynamicQris ? 'dynamic' : 'static',
                      amount: grandTotal,
                      merchantName: qrisMerchantName,
                      fallbackImageUrl: qrisImageUrl,
                      filename: `QRIS-Kohi-Sekai-${grandTotal}.png`,
                    })
                  } catch {
                    if (qrisImageUrl) window.open(qrisImageUrl, '_blank', 'noopener,noreferrer')
                  } finally {
                    setDownloadingQris(false)
                  }
                }}
                className="flex-[2] py-2.5 rounded-xl bg-primary hover:bg-primary/85 text-xs font-bold text-white flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                <FaDownload size={12} />
                <span>{downloadingQris ? 'Mengunduh...' : 'Download QRIS'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default KSCheckoutPageDesktop
