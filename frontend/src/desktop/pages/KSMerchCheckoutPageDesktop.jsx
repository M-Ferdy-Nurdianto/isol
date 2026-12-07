import { useState, useEffect, useMemo, useRef } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FaArrowLeft,
  FaShoppingBag,
  FaStore,
  FaTruck,
  FaMapMarkerAlt,
  FaCopy,
  FaQrcode,
  FaCheck,
  FaInfoCircle,
  FaBox,
  FaShieldAlt,
  FaUserCheck,
  FaTrash,
  FaMinus,
  FaPlus,
  FaSearchPlus,
  FaDownload,
  FaTimes
} from 'react-icons/fa'
import KSHeader from '../../components/KSHeader'
import KSFooter from '../../components/KSFooter'
import Price from '../../components/ui/Price'
import { QrisDynamicCode } from '../../components/ui/QrisDynamicCode'
import { downloadQrisPng } from '../../utils/qris'
import { useMerchCart } from '../../context/MerchCartContext'
import { useFanAuth } from '../../context/FanAuthContext'
import { kohiToast } from '../../components/ui/KohiToast'
import ImageUploadDropzone from '../../components/ui/ImageUploadDropzone'
import { getAssetPath } from '../../lib/pathUtils'
import { useHideBottomNav } from '../../context/UIContext'
import api from '../../lib/api'

const KSMerchCheckoutPage = () => {
  const navigate = useNavigate()
  const location = useLocation()
  useHideBottomNav(true)
  const shippingFormRef = useRef(null)
  const prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const { fanUser, isLoggedIn, openAuthModal } = useFanAuth()
  const { cart, clearCart, updateQuantity, removeFromCart, totalItems: cartTotalItems, totalPrice: cartTotalPrice } = useMerchCart()

  // Support direct buy item passed via location.state (from "Beli Sekarang" modal)
  const [directItem, setDirectItem] = useState(location.state?.directBuyItem || null)

  const checkoutItems = useMemo(() => {
    if (directItem) {
      return [directItem]
    }
    return cart
  }, [directItem, cart])

  const totalItemCount = useMemo(() => {
    return checkoutItems.reduce((sum, i) => sum + (Number(i.quantity) || 1), 0)
  }, [checkoutItems])

  const subtotalPrice = useMemo(() => {
    return checkoutItems.reduce((sum, i) => sum + ((Number(i.harga) || 0) * (Number(i.quantity) || 1)), 0)
  }, [checkoutItems])

  const handleItemQtyChange = (item, delta) => {
    if (directItem) {
      const newQty = (directItem.quantity || 1) + delta
      if (newQty <= 0) {
        setDirectItem(null)
      } else {
        setDirectItem({ ...directItem, quantity: newQty })
      }
    } else {
      updateQuantity(item.cartId, delta)
    }
  }

  const handleItemRemove = (item) => {
    if (directItem) {
      setDirectItem(null)
    } else {
      removeFromCart(item.cartId)
    }
  }

  // Form State
  const [buyer, setBuyer] = useState({
    nama: fanUser?.nama || '',
    whatsapp: fanUser?.whatsapp || fanUser?.nomor_telepon || '',
    instagram: fanUser?.instagram || '',
    catatan: '',
    delivery_method: 'pickup_event', // 'pickup_event' | 'shipping'
    shipping_address: '',
    shipping_city: '',
    shipping_postal_code: ''
  })

  const [paymentMethod, setPaymentMethod] = useState('tf') // 'tf' | 'qris'
  const [siteConfig, setSiteConfig] = useState(null)
  const [showQrisModal, setShowQrisModal] = useState(false)
  const [downloadingQris, setDownloadingQris] = useState(false)
  const [proofFile, setProofFile] = useState(null)
  const [proofPreview, setProofPreview] = useState('')
  const [copiedRekening, setCopiedRekening] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [successOrder, setSuccessOrder] = useState(null)

  useEffect(() => {
    api.get('/config', { params: { _t: Date.now() }, skipCache: true })
      .then((res) => {
        if (res.data?.success) setSiteConfig(res.data.data || {})
      })
      .catch(() => {})
  }, [])

  const enableTf = siteConfig ? (siteConfig.payment_enable_tf !== 'false' && siteConfig.payment_enable_tf !== false) : true
  const enableQris = siteConfig ? (siteConfig.payment_enable_qris === 'true' || siteConfig.payment_enable_qris === true) : true
  const qrisImageUrl = siteConfig?.payment_qris_image_url || ''
  const qrisPayload = siteConfig?.payment_qris_payload || ''
  const qrisMerchantName = siteConfig?.payment_qris_merchant_name || 'Kohi Sekai Official'
  // 'static' = buyer types the nominal manually, 'dynamic' = nominal locked in the QR.
  const qrisMode = (siteConfig?.payment_qris_mode === 'static' || siteConfig?.payment_qris_mode === 'dynamic')
    ? siteConfig.payment_qris_mode
    : (qrisPayload ? 'dynamic' : 'static')
  const hasQris = Boolean(qrisPayload || qrisImageUrl)
  const showDynamicQris = qrisMode === 'dynamic' && Boolean(qrisPayload)

  useEffect(() => {
    if (!enableTf && enableQris) {
      setPaymentMethod('qris')
    } else if (enableTf && !enableQris) {
      setPaymentMethod('tf')
    }
  }, [enableTf, enableQris])

  // Config with fallback (Bank info & QRIS)
  const bankConfig = {
    bank: siteConfig?.payment_bank || 'BCA',
    rekening: siteConfig?.payment_rekening || '0902683273',
    atas_nama: siteConfig?.payment_atas_nama || 'Kohi Sekai Official',
    qris_merchant: qrisMerchantName
  }

  const handleDownloadQris = async () => {
    if (!hasQris) return
    const resolvedUrl = qrisImageUrl ? getAssetPath(qrisImageUrl) : ''
    try {
      setDownloadingQris(true)
      await downloadQrisPng(qrisPayload, {
        mode: showDynamicQris ? 'dynamic' : 'static',
        amount: subtotalPrice,
        merchantName: qrisMerchantName,
        fallbackImageUrl: resolvedUrl,
        filename: `QRIS-Kohi-Sekai-${subtotalPrice}.png`,
      })
    } catch {
      if (resolvedUrl) window.open(resolvedUrl, '_blank', 'noopener,noreferrer')
    } finally {
      setDownloadingQris(false)
    }
  }

  const handleCopyRekening = () => {
    navigator.clipboard.writeText(bankConfig.rekening)
    setCopiedRekening(true)
    kohiToast.success('Nomor rekening berhasil disalin!')
    setTimeout(() => setCopiedRekening(false), 2000)
  }

  const handleSubmitOrder = async (e) => {
    e.preventDefault()

    if (checkoutItems.length === 0) {
      kohiToast.error('Keranjang kosong, pilih merchandise terlebih dahulu.')
      return
    }

    if (!buyer.nama.trim()) {
      kohiToast.error('Nama lengkap pemesan wajib diisi.')
      return
    }

    if (buyer.delivery_method === 'shipping') {
      if (!buyer.shipping_address?.trim() || buyer.shipping_address.trim().length < 5) {
        kohiToast.error('Alamat lengkap pengiriman wajib diisi minimal 5 karakter.')
        return
      }
      if (!buyer.shipping_city?.trim() || buyer.shipping_city.trim().length < 2) {
        kohiToast.error('Kota / Kabupaten tujuan wajib diisi.')
        return
      }
    }

    setSubmitting(true)
    let paymentProofUrl = ''

    try {
      // 1. Upload payment proof if provided
      if (proofFile) {
        const uploadData = new FormData()
        uploadData.append('file', proofFile)
        const uploadRes = await api.post('/upload/payment-proof', uploadData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
        paymentProofUrl = uploadRes.data?.data?.url || uploadRes.data?.url || ''
      }

      // 2. Prepare order payload
      const payload = {
        nama_lengkap: buyer.nama.trim(),
        whatsapp: buyer.whatsapp?.trim() || '-',
        instagram: buyer.instagram?.trim() || null,
        catatan: buyer.catatan?.trim() || null,
        delivery_method: buyer.delivery_method,
        shipping_address: buyer.delivery_method === 'shipping' ? buyer.shipping_address.trim() : null,
        shipping_city: buyer.delivery_method === 'shipping' ? buyer.shipping_city.trim() : null,
        shipping_postal_code: buyer.delivery_method === 'shipping' ? (buyer.shipping_postal_code?.trim() || null) : null,
        payment_proof_url: paymentProofUrl || null,
        user_id: fanUser?.id || null,
        email: fanUser?.email || null,
        items: checkoutItems.map(item => ({
          merchandise_id: item.merchandise_id || item.id,
          nama: item.nama,
          harga: Number(item.harga || 0),
          quantity: Number(item.quantity || 1),
          size: item.size || null
        }))
      }

      const res = await api.post('/merch-orders', payload)
      if (res.data?.success && res.data?.order) {
        setSuccessOrder(res.data.order)
        // Clear cart or directItem
        if (directItem) {
          setDirectItem(null)
        } else {
          clearCart()
        }
        kohiToast.success('Pesanan merchandise berhasil dibuat!')
      } else {
        throw new Error(res.data?.error || 'Gagal memproses pesanan')
      }
    } catch (err) {
      console.error('Error submitting merch order:', err)
      kohiToast.error(err.response?.data?.error || err.message || 'Gagal memproses pesanan merchandise.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#1A1512] text-text-primary bg-pattern-dots overflow-x-hidden relative flex flex-col justify-between">
      <KSHeader />

      <main className="pt-16 sm:pt-36 pb-28 relative z-10 flex-1">
        <div className="container mx-auto max-w-[1200px] px-4 sm:px-6">

          {/* =========================================================================
              SUCCESS STATE (Celebration Receipt)
              ========================================================================= */}
          {successOrder ? (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="max-w-xl mx-auto bg-[#241E19] border border-[#3A2E24] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6"
            >
              <div className="text-center space-y-3">
                <div className="w-16 h-16 rounded-full bg-emerald-500 text-white flex items-center justify-center text-2xl mx-auto shadow-lg shadow-emerald-500/30">
                  <FaCheck />
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-text-primary uppercase tracking-tight">
                  Pesanan Merchandise Berhasil!
                </h2>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Pesananmu sudah tersimpan di sistem Kohi Sekai. Admin akan memverifikasi pembayaran & mengemas barangmu.
                </p>
              </div>

              {/* Receipt Summary Card */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#1A1512] border border-[#3A2E24] space-y-3">
                <div className="flex items-center justify-between pb-3 border-b border-[#3A2E24]">
                  <span className="text-[10px] uppercase font-bold text-text-secondary">Nomor Pesanan</span>
                  <span className="text-sm font-mono font-black text-[#E8944A]">
                    {successOrder.order_number}
                  </span>
                </div>

                <div className="space-y-2 py-1">
                  <span className="text-[10px] uppercase font-bold text-text-secondary block">Daftar Item</span>
                  {checkoutItems.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs">
                      <span className="font-bold text-text-primary truncate max-w-[220px]">
                        {item.nama} {item.size ? `(${item.size})` : ''} x{item.quantity}
                      </span>
                      <span className="font-mono text-text-secondary">
                        Rp {(Number(item.harga || 0) * (item.quantity || 1)).toLocaleString('id-ID')}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#3A2E24]">
                  <span className="text-[10px] uppercase font-bold text-text-secondary">Metode Pengambilan</span>
                  <span className="text-xs font-bold text-text-primary">
                    {successOrder.delivery_method === 'shipping' ? 'Dikirim via Ekspedisi' : 'Ambil di Event'}
                  </span>
                </div>

                {successOrder.delivery_method === 'shipping' && successOrder.shipping_address && (
                  <div className="pt-2 border-t border-[#3A2E24]">
                    <span className="text-[10px] uppercase font-bold text-text-secondary block mb-0.5">Alamat Tujuan</span>
                    <span className="text-xs text-text-primary block leading-relaxed">
                      {successOrder.shipping_address}
                      {successOrder.shipping_city ? `, ${successOrder.shipping_city}` : ''}
                      {successOrder.shipping_postal_code ? ` (${successOrder.shipping_postal_code})` : ''}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between pt-3 border-t border-[#3A2E24]">
                  <span className="text-xs font-black uppercase text-text-secondary">Total Bayar</span>
                  <span className="text-lg font-black text-[#E8944A] font-mono">
                    Rp {Number(successOrder.total_harga || 0).toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2">
                <Link
                  to="/profile"
                  className="w-full py-3 px-4 rounded-xl bg-[#E8944A] hover:bg-[#E8944A]/90 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition"
                >
                  Lihat Riwayat Pesanan di Profil
                </Link>

                <Link
                  to="/shop"
                  className="w-full py-2.5 px-4 rounded-xl bg-[#1A1512] hover:bg-[#241E19] border border-[#3A2E24] text-text-secondary hover:text-text-primary font-bold text-xs uppercase tracking-wider flex items-center justify-center transition"
                >
                  Kembali ke Toko
                </Link>
              </div>
            </motion.div>
          ) : checkoutItems.length === 0 ? (
            /* =========================================================================
                EMPTY STATE
                ========================================================================= */
            <div className="max-w-md mx-auto text-center py-20 space-y-4 bg-[#241E19] border border-[#3A2E24] rounded-3xl p-8 shadow-xl">
              <div className="w-16 h-16 rounded-full bg-[#1A1512] border border-[#3A2E24] flex items-center justify-center mx-auto text-text-secondary">
                <FaBox size={24} className="text-[#E8944A]/50" />
              </div>
              <h2 className="text-lg font-black text-text-primary uppercase">
                Tidak Ada Item untuk Di-Checkout
              </h2>
              <p className="text-xs text-text-secondary leading-relaxed">
                Keranjang belanjamu saat ini kosong. Silakan pilih official merchandise terlebih dahulu di halaman Shop.
              </p>
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#E8944A] text-white text-xs font-black uppercase tracking-wider shadow-lg hover:bg-[#E8944A]/90 transition"
              >
                <FaShoppingBag size={12} />
                <span>Lihat Official Merchandise</span>
              </Link>
            </div>
          ) : (
            /* =========================================================================
                CHECKOUT FORM CONTAINER
                ========================================================================= */
            <div>
              {/* Back link & Title */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-[#3A2E24]">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('/shop')}
                    className="w-9 h-9 rounded-xl bg-[#241E19] border border-[#3A2E24] flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors"
                    aria-label="Kembali"
                  >
                    <FaArrowLeft size={12} />
                  </button>
                  <div>
                    <h1 className="text-xl sm:text-2xl font-black text-text-primary uppercase tracking-tight">
                      Checkout Merchandise
                    </h1>
                    <p className="text-xs text-text-secondary">
                      {totalItemCount} item Â· Rincian pengiriman & konfirmasi pembayaran
                    </p>
                  </div>
                </div>

                {!isLoggedIn && (
                  <button
                    type="button"
                    onClick={() => openAuthModal()}
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#241E19] border border-[#3A2E24] text-xs text-text-secondary hover:text-[#E8944A] font-bold transition shrink-0"
                  >
                    <FaUserCheck className="text-[#E8944A]" />
                    <span>Masuk Fan ID untuk Auto-fill</span>
                  </button>
                )}
              </div>

              {/* Form starts */}
              <form onSubmit={handleSubmitOrder}>

                {/* =========================================================================
                    DESKTOP 2-COLUMN LAYOUT (hidden md:grid md:grid-cols-12 gap-8)
                    ========================================================================= */}
                <div className="hidden md:grid md:grid-cols-12 gap-8 items-start">
                  
                  {/* LEFT COLUMN: 2 Panels Only (7 cols ~58%) */}
                  <div className="md:col-span-7 space-y-6">

                    {/* Panel 1: Data Penerima */}
                    <div className="p-6 rounded-3xl bg-[#241E19] border border-[#3A2E24] shadow-xl space-y-4">
                      <div className="flex items-center gap-2.5 pb-3 border-b border-[#3A2E24]">
                        <span className="w-6 h-6 rounded-full bg-[#E8944A]/15 text-[#E8944A] text-xs font-black flex items-center justify-center">
                          1
                        </span>
                        <h2 className="text-sm font-black text-text-primary uppercase tracking-wider">
                          Data Penerima
                        </h2>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-bold text-text-secondary mb-1.5">
                            Nama Lengkap <span className="text-red-400">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={buyer.nama}
                            onChange={(e) => setBuyer({ ...buyer, nama: e.target.value })}
                            placeholder="Contoh: Rian Pratama"
                            className="w-full px-4 py-2.5 rounded-xl bg-[#1A1512] border border-[#3A2E24] text-xs text-text-primary focus:outline-none focus:border-[#E8944A] transition-colors"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold text-text-secondary mb-1.5">
                              No. WhatsApp <span className="text-[10px] text-text-secondary font-normal">(opsional)</span>
                            </label>
                            <input
                              type="tel"
                              value={buyer.whatsapp}
                              onChange={(e) => setBuyer({ ...buyer, whatsapp: e.target.value })}
                              placeholder="081234567890 (Opsional)"
                              className="w-full px-4 py-2.5 rounded-xl bg-[#1A1512] border border-[#3A2E24] text-xs text-text-primary focus:outline-none focus:border-[#E8944A] transition-colors"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-text-secondary mb-1.5">
                              Instagram <span className="text-[10px] text-text-secondary font-normal">(opsional)</span>
                            </label>
                            <input
                              type="text"
                              value={buyer.instagram}
                              onChange={(e) => setBuyer({ ...buyer, instagram: e.target.value })}
                              placeholder="@username (Opsional)"
                              className="w-full px-4 py-2.5 rounded-xl bg-[#1A1512] border border-[#3A2E24] text-xs text-text-primary focus:outline-none focus:border-[#E8944A] transition-colors"
                            />
                          </div>
                        </div>

                        {(!buyer.whatsapp || !buyer.whatsapp.trim()) && (
                          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#1A1512] border border-[#3A2E24] text-[11px] text-text-secondary">
                            <FaInfoCircle className="text-amber-400 shrink-0 mt-0.5" />
                            <span>
                              <strong className="text-text-primary font-bold">Pengingat Kontak:</strong> Nomor WhatsApp belum diisi. Anda tetap dapat melanjutkan pesanan merchandise ini dan melengkapinya nanti di profil.
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Panel 2: Metode Pengambilan & Alamat */}
                    <div className="p-6 rounded-3xl bg-[#241E19] border border-[#3A2E24] shadow-xl space-y-4">
                      <div className="flex items-center gap-2.5 pb-3 border-b border-[#3A2E24]">
                        <span className="w-6 h-6 rounded-full bg-[#E8944A]/15 text-[#E8944A] text-xs font-black flex items-center justify-center">
                          2
                        </span>
                        <h2 className="text-sm font-black text-text-primary uppercase tracking-wider">
                          Metode Pengambilan & Alamat
                        </h2>
                      </div>

                      {/* Radio cards matching Cheki Checkout style */}
                      <div className="grid grid-cols-2 gap-4">
                        <label
                          onClick={() => setBuyer({ ...buyer, delivery_method: 'pickup_event' })}
                          className={`cursor-pointer p-4 rounded-2xl border transition-all flex items-start gap-3 ${
                            buyer.delivery_method === 'pickup_event'
                              ? 'bg-[#E8944A]/10 border-[#E8944A] text-text-primary'
                              : 'bg-[#1A1512] border-[#3A2E24] text-text-secondary hover:border-text-secondary/40'
                          }`}
                        >
                          <input
                            type="radio"
                            name="delivery_method"
                            value="pickup_event"
                            checked={buyer.delivery_method === 'pickup_event'}
                            onChange={() => setBuyer({ ...buyer, delivery_method: 'pickup_event' })}
                            className="accent-[#E8944A] w-4 h-4 mt-0.5 cursor-pointer shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <FaStore className="text-[#E8944A] text-xs shrink-0" />
                              <span className="text-xs font-black uppercase text-text-primary block">
                                Ambil di Event
                              </span>
                            </div>
                            <p className="text-[11px] text-text-secondary mt-1 leading-snug">
                              Ambil langsung di merchandise booth saat event berikutnya
                            </p>
                          </div>
                        </label>

                        <label
                          onClick={() => setBuyer({ ...buyer, delivery_method: 'shipping' })}
                          className={`cursor-pointer p-4 rounded-2xl border transition-all flex items-start gap-3 ${
                            buyer.delivery_method === 'shipping'
                              ? 'bg-[#E8944A]/10 border-[#E8944A] text-text-primary'
                              : 'bg-[#1A1512] border-[#3A2E24] text-text-secondary hover:border-text-secondary/40'
                          }`}
                        >
                          <input
                            type="radio"
                            name="delivery_method"
                            value="shipping"
                            checked={buyer.delivery_method === 'shipping'}
                            onChange={() => setBuyer({ ...buyer, delivery_method: 'shipping' })}
                            className="accent-[#E8944A] w-4 h-4 mt-0.5 cursor-pointer shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <FaTruck className="text-[#E8944A] text-xs shrink-0" />
                              <span className="text-xs font-black uppercase text-text-primary block">
                                Dikirim ke Rumah
                              </span>
                            </div>
                            <p className="text-[11px] text-text-secondary mt-1 leading-snug">
                              Kirim via ekspedisi (J&T, JNE, SiCepat) dengan no. resi
                            </p>
                          </div>
                        </label>
                      </div>

                      {/* Conditional Shipping Form */}
                      {buyer.delivery_method === 'shipping' && (
                        <div className="p-4 rounded-2xl bg-[#1A1512] border border-[#E8944A]/30 space-y-3 mt-2">
                          <p className="text-xs font-black text-[#E8944A] uppercase tracking-wider flex items-center gap-1.5">
                            <FaMapMarkerAlt size={12} />
                            <span>Alamat Pengiriman Lengkap</span>
                          </p>

                          <div>
                            <label className="block text-xs font-bold text-text-secondary mb-1">
                              Alamat Jalan, RT/RW, Kelurahan, Kecamatan <span className="text-red-400">*</span>
                            </label>
                            <textarea
                              rows={3}
                              required={buyer.delivery_method === 'shipping'}
                              value={buyer.shipping_address}
                              onChange={(e) => setBuyer({ ...buyer, shipping_address: e.target.value })}
                              placeholder="Jl. Anggrek No. 12, RT 02/RW 05, Kel. Menteng, Kec. Menteng, patokan depan pos ronda"
                              className="w-full px-4 py-2.5 rounded-xl bg-[#241E19] border border-[#3A2E24] text-xs text-text-primary focus:outline-none focus:border-[#E8944A] resize-none transition-colors"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-text-secondary mb-1">
                                Kota / Kabupaten <span className="text-red-400">*</span>
                              </label>
                              <input
                                type="text"
                                required={buyer.delivery_method === 'shipping'}
                                value={buyer.shipping_city}
                                onChange={(e) => setBuyer({ ...buyer, shipping_city: e.target.value })}
                                placeholder="Contoh: Jakarta Pusat"
                                className="w-full px-4 py-2.5 rounded-xl bg-[#241E19] border border-[#3A2E24] text-xs text-text-primary focus:outline-none focus:border-[#E8944A] transition-colors"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-bold text-text-secondary mb-1">
                                Kode Pos <span className="text-[10px] text-text-secondary font-normal">(opsional)</span>
                              </label>
                              <input
                                type="text"
                                value={buyer.shipping_postal_code}
                                onChange={(e) => setBuyer({ ...buyer, shipping_postal_code: e.target.value })}
                                placeholder="10310"
                                className="w-full px-4 py-2.5 rounded-xl bg-[#241E19] border border-[#3A2E24] text-xs text-text-primary focus:outline-none focus:border-[#E8944A] transition-colors"
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="pt-2 border-t border-[#3A2E24]/60">
                        <label className="block text-xs font-bold text-text-secondary mb-1.5">
                          Catatan Pesanan <span className="text-[10px] text-text-secondary font-normal">(opsional)</span>
                        </label>
                        <input
                          type="text"
                          value={buyer.catatan}
                          onChange={(e) => setBuyer({ ...buyer, catatan: e.target.value })}
                          placeholder={buyer.delivery_method === 'pickup_event' ? 'Contoh: Ambil tanggal 22 November' : 'Catatan untuk kurir paket'}
                          className="w-full px-4 py-2.5 rounded-xl bg-[#1A1512] border border-[#3A2E24] text-xs text-text-primary focus:outline-none focus:border-[#E8944A] transition-colors"
                        />
                      </div>
                    </div>
                  </div>

                  {/* RIGHT COLUMN: Sticky Order Summary & Payment (5 cols ~42% sticky top-24) */}
                  <div className="md:col-span-5 sticky top-24 space-y-4">
                    <div className="p-6 rounded-3xl bg-[#241E19] border border-[#3A2E24] shadow-2xl space-y-4">
                      
                      {/* Header */}
                      <div className="flex items-center justify-between pb-3.5 border-b border-[#3A2E24]">
                        <h2 className="text-sm font-black text-text-primary uppercase tracking-tight flex items-center gap-2">
                          <FaShoppingBag className="text-[#E8944A]" />
                          <span>Ringkasan & Pembayaran</span>
                        </h2>
                        <span className="text-xs font-mono font-bold text-[#E8944A] bg-[#E8944A]/10 px-2.5 py-0.5 rounded-full border border-[#E8944A]/20">
                          {totalItemCount} item
                        </span>
                      </div>

                      {/* Item list with Stepper and Delete */}
                      <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                        {checkoutItems.map((item, idx) => (
                          <div
                            key={item.cartId || idx}
                            className="p-3 rounded-2xl bg-[#1A1512] border border-[#3A2E24] flex items-center gap-3 hover:border-[#E8944A]/40 transition-colors"
                          >
                            <div className="w-14 h-14 rounded-xl bg-[#241E19] border border-[#3A2E24] overflow-hidden shrink-0">
                              {item.gambar_url ? (
                                <img
                                  src={getAssetPath(item.gambar_url)}
                                  alt={item.nama}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    e.target.onerror = null
                                    e.target.src = getAssetPath('/images/members/placeholder.webp')
                                  }}
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <FaBox className="text-[#E8944A]/40 text-lg" />
                                </div>
                              )}
                            </div>

                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-black text-text-primary line-clamp-2 uppercase leading-snug">
                                {item.nama}
                              </p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-xs font-black text-[#E8944A] font-mono">
                                  Rp {(Number(item.harga || 0) * (item.quantity || 1)).toLocaleString('id-ID')}
                                </span>
                                {item.size && (
                                  <span className="px-1.5 py-0.5 rounded bg-[#241E19] border border-[#3A2E24] text-[9px] font-mono font-bold text-text-secondary uppercase">
                                    Size: {item.size}
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-[#3A2E24]/60">
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleItemQtyChange(item, -1)}
                                    className="w-6 h-6 rounded-lg bg-[#241E19] border border-[#3A2E24] flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors"
                                  >
                                    <FaMinus size={8} />
                                  </button>
                                  <span className="text-xs font-mono font-black text-text-primary w-5 text-center">
                                    {item.quantity}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleItemQtyChange(item, 1)}
                                    className="w-6 h-6 rounded-lg bg-[#241E19] border border-[#3A2E24] flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors"
                                  >
                                    <FaPlus size={8} />
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleItemRemove(item)}
                                  className="text-[11px] text-red-400 hover:text-red-300 font-bold flex items-center gap-1 transition-colors"
                                >
                                  <FaTrash size={9} />
                                  <span>Hapus</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Subtotal & Delivery details */}
                      <div className="pt-3 border-t border-[#3A2E24] space-y-2 text-xs">
                        <div className="flex justify-between items-center text-text-secondary">
                          <span>Pengiriman</span>
                          <span className="font-bold text-text-primary">
                            {buyer.delivery_method === 'pickup_event' ? (
                              <span className="text-emerald-400 font-bold">Ongkir: Gratis di Event</span>
                            ) : (
                              'Ditagih terpisah / COD'
                            )}
                          </span>
                        </div>
                        <div className="flex justify-between items-center pt-1 border-t border-[#3A2E24]/60">
                          <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">
                            Total Pembayaran
                          </span>
                          <span className="text-xl font-black text-[#E8944A] font-mono">
                            Rp {subtotalPrice.toLocaleString('id-ID')}
                          </span>
                        </div>
                      </div>

                      {/* Payment Method Switcher & Details */}
                      <div className="pt-3 border-t border-[#3A2E24] space-y-3">
                        <div className={`grid gap-2 ${enableTf && enableQris ? 'grid-cols-2' : 'grid-cols-1'}`}>
                          {enableTf && (
                            <button
                              type="button"
                              onClick={() => setPaymentMethod('tf')}
                              className={`py-2 px-3 rounded-xl border text-xs font-black uppercase tracking-wider text-center transition-all ${
                                paymentMethod === 'tf'
                                  ? 'bg-[#E8944A]/10 border-[#E8944A] text-text-primary font-bold'
                                  : 'bg-[#1A1512] border-[#3A2E24] text-text-secondary hover:border-text-secondary/40'
                              }`}
                            >
                              Transfer {bankConfig.bank}
                            </button>
                          )}
                          {enableQris && (
                            <button
                              type="button"
                              onClick={() => setPaymentMethod('qris')}
                              className={`py-2 px-3 rounded-xl border text-xs font-black uppercase tracking-wider text-center transition-all ${
                                paymentMethod === 'qris'
                                  ? 'bg-[#E8944A]/10 border-[#E8944A] text-text-primary font-bold'
                                  : 'bg-[#1A1512] border-[#3A2E24] text-text-secondary hover:border-text-secondary/40'
                              }`}
                            >
                              QRIS Kohi Sekai
                            </button>
                          )}
                        </div>

                        {/* Transfer Bank Info */}
                        {paymentMethod === 'tf' && enableTf && (
                          <div className="p-3.5 rounded-2xl bg-[#1A1512] border border-[#3A2E24] flex items-center justify-between gap-3">
                            <div>
                              <p className="text-[10px] font-mono text-text-secondary uppercase">
                                Bank {bankConfig.bank}
                              </p>
                              <p className="text-base font-mono font-black text-text-primary tracking-wider">
                                {bankConfig.rekening}
                              </p>
                              <p className="text-xs text-text-secondary">
                                a.n. {bankConfig.atas_nama}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={handleCopyRekening}
                              className="px-3 py-1.5 rounded-xl bg-[#241E19] hover:bg-[#3A2E24] border border-[#3A2E24] text-[#E8944A] text-xs font-bold flex items-center gap-1.5 transition shrink-0"
                            >
                              <FaCopy size={11} />
                              <span>{copiedRekening ? 'Tersalin!' : 'Salin'}</span>
                            </button>
                          </div>
                        )}

                        {/* QRIS Barcode */}
                        {paymentMethod === 'qris' && enableQris && (
                          <div className="p-3.5 rounded-2xl bg-[#1A1512] border border-[#3A2E24] flex flex-col items-center text-center space-y-2.5">
                            {hasQris ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => setShowQrisModal(true)}
                                  className="group relative rounded-xl overflow-hidden border border-[#3A2E24] bg-white p-2 cursor-zoom-in focus:outline-none focus:border-[#E8944A]"
                                  title="Klik untuk memperbesar QRIS"
                                >
                                  {showDynamicQris ? (
                                    <QrisDynamicCode
                                      payload={qrisPayload}
                                      amount={subtotalPrice}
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
                                      src={qrisImageUrl ? getAssetPath(qrisImageUrl) : ''}
                                      alt="QRIS Statis"
                                      className="w-40 h-40 object-contain bg-white"
                                    />
                                  )}
                                </button>
                                <p className="text-xs font-bold text-text-primary">
                                  {bankConfig.qris_merchant}
                                </p>
                                {!showDynamicQris && (
                                  <div className="w-full rounded-xl border border-amber-500/40 bg-amber-500/10 p-2.5 text-left">
                                    <p className="text-[11px] font-bold text-amber-300 leading-relaxed">
                                      QRIS Statis — masukkan nominal tepat Rp {Number(subtotalPrice || 0).toLocaleString('id-ID')} secara manual.
                                    </p>
                                  </div>
                                )}
                                <div className="flex items-center justify-center gap-2 w-full">
                                  <button
                                    type="button"
                                    onClick={() => setShowQrisModal(true)}
                                    className="flex-1 py-2 px-3 rounded-xl bg-[#241E19] border border-[#3A2E24] hover:border-[#E8944A] text-xs font-bold text-text-primary flex items-center justify-center gap-1.5 transition-colors"
                                  >
                                    <FaSearchPlus size={11} />
                                    <span>Perbesar</span>
                                  </button>
                                  <button
                                    type="button"
                                    disabled={downloadingQris}
                                    onClick={handleDownloadQris}
                                    className="flex-1 py-2 px-3 rounded-xl bg-[#E8944A] hover:bg-[#E8944A]/85 text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                                  >
                                    <FaDownload size={11} />
                                    <span>{downloadingQris ? 'Mengunduh...' : 'Unduh QRIS'}</span>
                                  </button>
                                </div>
                              </>
                            ) : (
                              <>
                                <div className="w-36 h-36 bg-white rounded-xl p-2 border border-[#3A2E24] flex items-center justify-center">
                                  <FaQrcode size={88} className="text-black" />
                                </div>
                                <p className="text-xs font-bold text-text-secondary">
                                  QRIS belum dikonfigurasi oleh admin.
                                </p>
                              </>
                            )}
                          </div>
                        )}

                        {/* Bukti Transfer Upload (Opsional, no profile hint) */}
                        <div className="pt-1">
                          <ImageUploadDropzone
                            label="Upload Bukti Pembayaran (opsional)"
                            previewUrl={proofPreview}
                            onImageChange={(compressedWebpFile, blobUrl) => {
                              setProofFile(compressedWebpFile)
                              setProofPreview(blobUrl)
                            }}
                            onRemove={() => {
                              setProofFile(null)
                              setProofPreview('')
                            }}
                            hint="Drag & drop foto struk transfer / screenshot QRIS ke sini."
                            compact={true}
                          />
                        </div>
                      </div>

                      {/* Submit CTA Button */}
                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full py-3.5 px-6 rounded-2xl bg-[#E8944A] hover:bg-[#E8944A]/90 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl shadow-[#E8944A]/25 transition disabled:opacity-50 active:scale-95"
                      >
                        {submitting ? (
                          <>
                            <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                            <span>Memproses Pesanan...</span>
                          </>
                        ) : (
                          <>
                            <FaCheck size={12} />
                            <span>Konfirmasi & Bayar Pesanan</span>
                          </>
                        )}
                      </button>

                      {/* Security notice */}
                      <div className="flex items-center gap-2 text-[10px] text-text-secondary justify-center pt-1">
                        <FaShieldAlt className="text-emerald-400" />
                        <span>Transaksi resmi & terverifikasi admin Kohi Sekai</span>
                      </div>
                    </div>
                  </div>

                </div>

                {/* =========================================================================
                    MOBILE SINGLE COLUMN LAYOUT (md:hidden)
                    ========================================================================= */}
                <div className="md:hidden space-y-5 pb-28">
                  {/* Item Recap Pill */}
                  <div className="p-4 rounded-2xl bg-[#241E19] border border-[#3A2E24] space-y-2.5">
                    <div className="flex items-center justify-between pb-2 border-b border-[#3A2E24]">
                      <span className="text-xs font-black uppercase text-text-primary flex items-center gap-1.5">
                        <FaShoppingBag className="text-[#E8944A]" />
                        <span>Item Dipesan ({totalItemCount})</span>
                      </span>
                    </div>

                    {checkoutItems.length === 0 ? (
                      <div className="py-4 text-center space-y-2">
                        <p className="text-xs text-text-secondary">Keranjang belanja kosong.</p>
                        <Link
                          to="/shop?tab=merch"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E8944A] text-white text-[11px] font-black uppercase"
                        >
                          <FaShoppingBag size={10} />
                          <span>Lihat Merch</span>
                        </Link>
                      </div>
                    ) : (
                      <div className="space-y-2.5 pt-1">
                        {checkoutItems.map((item) => {
                          const itemKey = item.cartId || `${item.id}-${item.size || 'default'}`
                          return (
                            <div key={itemKey} className="p-3 rounded-xl bg-[#1A1512] border border-[#3A2E24] space-y-2.5">
                              {/* Baris 1: thumbnail + nama (2 baris) + chip varian */}
                              <div className="flex items-start gap-2.5">
                                <div className="w-12 h-12 rounded-lg bg-[#241E19] border border-[#3A2E24] overflow-hidden shrink-0 flex items-center justify-center">
                                  <img
                                    src={item.gambar_url ? getAssetPath(item.gambar_url) : '/images/merch/jersey.webp'}
                                    alt={item.nama}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      e.target.onerror = null
                                      e.target.src = '/images/merch/jersey.webp'
                                    }}
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <h4 className="text-xs font-bold text-text-primary line-clamp-2 uppercase leading-snug">
                                    {item.nama}
                                  </h4>
                                  {item.size && (
                                    <span className="inline-block mt-1 text-[10px] px-2 py-0.5 rounded bg-[#241E19] border border-[#3A2E24] text-text-secondary font-mono">
                                      Varian: {item.size}
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Baris 2: harga di kiri, stepper + tombol hapus di kanan */}
                              <div className="flex items-center justify-between pt-2 border-t border-[#3A2E24]/60">
                                <Price value={Number(item.harga || 0) * (item.quantity || 1)} size="item" />

                                <div className="flex items-center gap-2 shrink-0">
                                  <div className="flex items-center bg-[#241E19] border border-[#3A2E24] rounded-lg">
                                    <button
                                      type="button"
                                      onClick={() => handleItemQtyChange(item, -1)}
                                      className="w-7 h-7 flex items-center justify-center text-text-secondary hover:text-text-primary transition active:scale-95"
                                      aria-label="Kurangi jumlah"
                                    >
                                      <FaMinus size={9} />
                                    </button>
                                    <span className="w-6 text-center text-xs font-black font-mono text-text-primary">
                                      {item.quantity || 1}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleItemQtyChange(item, 1)}
                                      className="w-7 h-7 flex items-center justify-center text-text-secondary hover:text-text-primary transition active:scale-95"
                                      aria-label="Tambah jumlah"
                                    >
                                      <FaPlus size={9} />
                                    </button>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => handleItemRemove(item)}
                                    className="w-7 h-7 flex items-center justify-center text-text-secondary hover:text-red-400 transition active:scale-95"
                                    aria-label="Hapus item"
                                  >
                                    <FaTrash size={11} />
                                  </button>
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>

                  {/* Mobile Form Section: Data Penerima */}
                  <div className="p-4 rounded-2xl bg-[#241E19] border border-[#3A2E24] space-y-3">
                    <p className="text-xs font-black uppercase text-text-primary tracking-wider border-b border-[#3A2E24] pb-2">
                      1. Data Penerima
                    </p>

                    <div>
                      <label className="block text-[11px] font-bold text-text-secondary mb-1">
                        Nama Lengkap <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={buyer.nama}
                        onChange={(e) => setBuyer({ ...buyer, nama: e.target.value })}
                        placeholder="Nama lengkap"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A1512] border border-[#3A2E24] text-xs text-text-primary focus:outline-none focus:border-[#E8944A]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-bold text-text-secondary mb-1">
                          No. WhatsApp <span className="text-[10px] text-text-secondary font-normal">(opsional)</span>
                        </label>
                        <input
                          type="tel"
                          value={buyer.whatsapp}
                          onChange={(e) => setBuyer({ ...buyer, whatsapp: e.target.value })}
                          placeholder="08xxxxxxxxxx"
                          className="w-full px-3 py-2.5 rounded-xl bg-[#1A1512] border border-[#3A2E24] text-xs text-text-primary focus:outline-none focus:border-[#E8944A]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-text-secondary mb-1">
                          Instagram <span className="text-[10px] text-text-secondary font-normal">(opsional)</span>
                        </label>
                        <input
                          type="text"
                          value={buyer.instagram}
                          onChange={(e) => setBuyer({ ...buyer, instagram: e.target.value })}
                          placeholder="@username"
                          className="w-full px-3 py-2.5 rounded-xl bg-[#1A1512] border border-[#3A2E24] text-xs text-text-primary focus:outline-none focus:border-[#E8944A]"
                        />
                      </div>
                    </div>

                    {(!buyer.whatsapp || !buyer.whatsapp.trim()) && (
                      <div className="flex items-start gap-2 p-2.5 rounded-xl bg-[#1A1512] border border-[#3A2E24] text-[10px] text-text-secondary">
                        <FaInfoCircle className="text-amber-400 shrink-0 mt-0.5" />
                        <span>
                          <strong className="text-text-primary font-bold">Catatan:</strong> WhatsApp belum diisi. Anda tetap dapat lanjut checkout dan melengkapinya nanti di profil.
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Mobile Form Section: Pengambilan / Pengiriman */}
                  <div className="p-4 rounded-2xl bg-[#241E19] border border-[#3A2E24] space-y-3">
                    <p className="text-xs font-black uppercase text-text-primary tracking-wider border-b border-[#3A2E24] pb-2">
                      2. Metode Pengambilan
                    </p>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setBuyer((prev) => ({ ...prev, delivery_method: 'pickup_event' }))}
                        className={`p-3 rounded-xl border text-left transition-all duration-200 active:scale-[0.98] ${
                          buyer.delivery_method === 'pickup_event'
                            ? 'bg-[#E8944A] text-white border-[#E8944A]'
                            : 'bg-[#1A1512] text-text-secondary border-[#3A2E24] hover:border-[#E8944A]/40'
                        }`}
                      >
                        <FaStore className="mb-1 text-sm" />
                        <p className="text-xs font-black leading-tight">Ambil di Event</p>
                        <p className="text-[10px] opacity-80 mt-0.5 leading-tight">Booth saat event</p>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setBuyer((prev) => ({ ...prev, delivery_method: 'shipping' }))
                          setTimeout(() => {
                            shippingFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
                          }, 120)
                        }}
                        className={`p-3 rounded-xl border text-left transition-all duration-200 active:scale-[0.98] ${
                          buyer.delivery_method === 'shipping'
                            ? 'bg-[#E8944A] text-white border-[#E8944A]'
                            : 'bg-[#1A1512] text-text-secondary border-[#3A2E24] hover:border-[#E8944A]/40'
                        }`}
                      >
                        <FaTruck className="mb-1 text-sm" />
                        <p className="text-xs font-black leading-tight">Dikirim</p>
                        <p className="text-[10px] opacity-80 mt-0.5 leading-tight">Via kurir paket</p>
                      </button>
                    </div>

                    {/* Smooth Expand/Collapse Address Form with AnimatePresence */}
                    <AnimatePresence initial={false}>
                      {buyer.delivery_method === 'shipping' && (
                        <motion.div
                          key="shipping-address-container"
                          ref={shippingFormRef}
                          initial={prefersReducedMotion ? { opacity: 1, height: 'auto' } : { opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={prefersReducedMotion ? { opacity: 0, height: 0 } : { opacity: 0, height: 0 }}
                          transition={{ duration: prefersReducedMotion ? 0 : 0.25, ease: 'easeOut' }}
                          className="overflow-hidden"
                        >
                          <div className="space-y-2.5 p-3 rounded-xl bg-[#1A1512] border border-[#E8944A]/30 pt-3">
                            <div>
                              <label className="block text-[11px] font-bold text-text-secondary mb-1">
                                Alamat Lengkap <span className="text-red-400">*</span>
                              </label>
                              <textarea
                                rows={3}
                                required={buyer.delivery_method === 'shipping'}
                                value={buyer.shipping_address}
                                onChange={(e) => setBuyer({ ...buyer, shipping_address: e.target.value })}
                                placeholder="Jalan, nomor rumah, RT/RW, kelurahan, kecamatan"
                                className="w-full px-3 py-2 rounded-xl bg-[#241E19] border border-[#3A2E24] text-xs text-text-primary focus:outline-none focus:border-[#E8944A]"
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="block text-[11px] font-bold text-text-secondary mb-1">
                                  Kota / Kab <span className="text-red-400">*</span>
                                </label>
                                <input
                                  type="text"
                                  required={buyer.delivery_method === 'shipping'}
                                  value={buyer.shipping_city}
                                  onChange={(e) => setBuyer({ ...buyer, shipping_city: e.target.value })}
                                  placeholder="Kota"
                                  className="w-full px-3 py-2 rounded-xl bg-[#241E19] border border-[#3A2E24] text-xs text-text-primary focus:outline-none focus:border-[#E8944A]"
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] font-bold text-text-secondary mb-1">
                                  Kode Pos
                                </label>
                                <input
                                  type="text"
                                  value={buyer.shipping_postal_code}
                                  onChange={(e) => setBuyer({ ...buyer, shipping_postal_code: e.target.value })}
                                  placeholder="12345"
                                  className="w-full px-3 py-2 rounded-xl bg-[#241E19] border border-[#3A2E24] text-xs text-text-primary focus:outline-none focus:border-[#E8944A]"
                                />
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div>
                      <label className="block text-[11px] font-bold text-text-secondary mb-1">
                        Catatan Pesanan
                      </label>
                      <input
                        type="text"
                        value={buyer.catatan}
                        onChange={(e) => setBuyer({ ...buyer, catatan: e.target.value })}
                        placeholder="Catatan tambahan (opsional)"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A1512] border border-[#3A2E24] text-xs text-text-primary focus:outline-none focus:border-[#E8944A]"
                      />
                    </div>
                  </div>

                  {/* Mobile Form Section: Pembayaran */}
                  <div className="p-4 rounded-2xl bg-[#241E19] border border-[#3A2E24] space-y-3">
                    <p className="text-xs font-black uppercase text-text-primary tracking-wider border-b border-[#3A2E24] pb-2">
                      3. Pembayaran
                    </p>

                    <div className={`grid gap-2 ${enableTf && enableQris ? 'grid-cols-2' : 'grid-cols-1'}`}>
                      {enableTf && (
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('tf')}
                          className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all text-center ${
                            paymentMethod === 'tf'
                              ? 'bg-[#E8944A] text-white border-[#E8944A] font-black'
                              : 'bg-[#1A1512] text-text-secondary border-[#3A2E24]'
                          }`}
                        >
                          Transfer {bankConfig.bank}
                        </button>
                      )}
                      {enableQris && (
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('qris')}
                          className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all text-center ${
                            paymentMethod === 'qris'
                              ? 'bg-[#E8944A] text-white border-[#E8944A] font-black'
                              : 'bg-[#1A1512] text-text-secondary border-[#3A2E24]'
                          }`}
                        >
                          QRIS
                        </button>
                      )}
                    </div>

                    {paymentMethod === 'tf' && enableTf && (
                      <div className="p-3.5 rounded-xl bg-[#1A1512] border border-[#3A2E24] flex items-center justify-between gap-3">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">Transfer Bank {bankConfig.bank}</p>
                          <p className="text-lg sm:text-xl font-mono font-black text-text-primary tracking-wider mt-0.5">
                            {bankConfig.rekening}
                          </p>
                          <p className="text-xs font-bold text-text-secondary mt-0.5">a.n. {bankConfig.atas_nama}</p>
                        </div>
                        <button
                          type="button"
                          onClick={handleCopyRekening}
                          className="min-h-[44px] min-w-[76px] px-3.5 py-2.5 rounded-xl bg-[#241E19] hover:bg-[#3A2E24] border border-[#3A2E24] text-[#E8944A] text-xs font-black flex items-center justify-center gap-1.5 transition active:scale-95 shrink-0"
                        >
                          <FaCopy size={12} />
                          <span>{copiedRekening ? 'Tersalin' : 'Salin'}</span>
                        </button>
                      </div>
                    )}

                    {paymentMethod === 'qris' && enableQris && (
                      <div className="p-3 rounded-xl bg-[#1A1512] border border-[#3A2E24] flex flex-col items-center text-center space-y-2.5">
                        {hasQris ? (
                          <>
                            <button
                              type="button"
                              onClick={() => setShowQrisModal(true)}
                              className="rounded-lg overflow-hidden border border-[#3A2E24] bg-white p-2"
                              title="Ketuk untuk memperbesar QRIS"
                            >
                              {showDynamicQris ? (
                                <QrisDynamicCode payload={qrisPayload} amount={subtotalPrice} size={160} />
                              ) : qrisPayload ? (
                                <QrisDynamicCode payload={qrisPayload} mode="static" size={160} />
                              ) : (
                                <img
                                  src={qrisImageUrl ? getAssetPath(qrisImageUrl) : ''}
                                  alt="QRIS Statis"
                                  className="w-40 h-40 object-contain bg-white"
                                />
                              )}
                            </button>
                            <p className="text-[11px] font-bold text-text-primary">{bankConfig.qris_merchant}</p>
                            {!showDynamicQris && (
                              <div className="w-full rounded-lg border border-amber-500/40 bg-amber-500/10 p-2 text-left">
                                <p className="text-[10px] font-bold text-amber-300 leading-relaxed">
                                  QRIS Statis — masukkan nominal tepat Rp {Number(subtotalPrice || 0).toLocaleString('id-ID')} secara manual.
                                </p>
                              </div>
                            )}
                            <div className="grid grid-cols-2 gap-2 w-full">
                              <button
                                type="button"
                                onClick={() => setShowQrisModal(true)}
                                className="min-h-[40px] px-3 rounded-xl bg-[#241E19] border border-[#3A2E24] text-xs font-bold text-text-primary flex items-center justify-center gap-1.5"
                              >
                                <FaSearchPlus size={11} />
                                <span>Perbesar</span>
                              </button>
                              <button
                                type="button"
                                disabled={downloadingQris}
                                onClick={handleDownloadQris}
                                className="min-h-[40px] px-3 rounded-xl bg-[#E8944A] text-xs font-bold text-white flex items-center justify-center gap-1.5 disabled:opacity-50"
                              >
                                <FaDownload size={11} />
                                <span>{downloadingQris ? 'Mengunduh...' : 'Unduh'}</span>
                              </button>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="w-36 h-36 bg-white rounded-lg p-2 flex items-center justify-center">
                              <FaQrcode size={80} className="text-black" />
                            </div>
                            <p className="text-[11px] font-bold text-text-secondary">QRIS belum dikonfigurasi oleh admin.</p>
                          </>
                        )}
                      </div>
                    )}

                    <div className="pt-1">
                      <ImageUploadDropzone
                        label="Bukti Pembayaran (opsional)"
                        previewUrl={proofPreview}
                        emptyText="Ketuk untuk pilih foto bukti transfer"
                        hint="Format didukung: JPG, PNG, WebP (Auto-kompres WebP)"
                        onImageChange={(file, url) => {
                          setProofFile(file)
                          setProofPreview(url)
                        }}
                        onRemove={() => {
                          setProofFile(null)
                          setProofPreview('')
                        }}
                        compact={true}
                      />
                    </div>
                  </div>

                  {/* Fixed Sticky Bottom Checkout Bar (Single Bar Only) */}
                  <div className="fixed bottom-0 inset-x-0 z-40 bg-[#241E19] border-t border-[#3A2E24] p-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom,0px))] shadow-2xl flex items-center justify-between gap-3">
                    <div>
                      <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">
                        Total Pembayaran
                      </span>
                      <Price value={subtotalPrice} size="total" />
                      {buyer.delivery_method === 'pickup_event' && (
                        <span className="text-[10px] text-emerald-400 font-bold block leading-tight mt-0.5">
                          Ongkir: Gratis di Event
                        </span>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={submitting || checkoutItems.length === 0}
                      className="py-3 px-5 rounded-xl bg-[#E8944A] hover:bg-[#E8944A]/90 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition disabled:opacity-50 active:scale-95 shrink-0"
                    >
                      {submitting ? (
                        <>
                          <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                          <span>Memproses...</span>
                        </>
                      ) : (
                        <>
                          <FaCheck size={11} />
                          <span>Konfirmasi & Bayar</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

              </form>
            </div>
          )}

        </div>
      </main>

      {/* QRIS Zoom Modal */}
      {showQrisModal && hasQris && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setShowQrisModal(false)}
        >
          <div
            className="bg-[#241E19] border border-[#3A2E24] rounded-2xl p-5 max-w-sm w-full space-y-4 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black uppercase tracking-wider text-text-primary">
                QRIS Pembayaran {showDynamicQris ? 'Dinamis' : 'Statis'}
              </h3>
              <button
                type="button"
                onClick={() => setShowQrisModal(false)}
                className="w-8 h-8 rounded-lg bg-[#1A1512] border border-[#3A2E24] text-text-secondary hover:text-white flex items-center justify-center"
              >
                <FaTimes size={12} />
              </button>
            </div>
            <div className="bg-white rounded-xl p-3 border border-[#3A2E24] inline-block">
              {showDynamicQris ? (
                <QrisDynamicCode
                  payload={qrisPayload}
                  amount={subtotalPrice}
                  size={256}
                />
              ) : qrisPayload ? (
                <QrisDynamicCode
                  payload={qrisPayload}
                  mode="static"
                  size={256}
                />
              ) : (
                <img
                  src={qrisImageUrl ? getAssetPath(qrisImageUrl) : ''}
                  alt="QRIS Statis"
                  className="max-h-[55vh] w-auto object-contain"
                />
              )}
            </div>
            {!showDynamicQris && (
              <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-left">
                <p className="text-xs font-bold text-amber-300 leading-relaxed">
                  Masukkan nominal tepat Rp {Number(subtotalPrice || 0).toLocaleString('id-ID')} secara manual di aplikasi pembayaran Anda.
                </p>
              </div>
            )}
            <p className="text-xs font-bold text-text-primary uppercase tracking-wider">
              {bankConfig.qris_merchant}
            </p>
            <button
              type="button"
              disabled={downloadingQris}
              onClick={handleDownloadQris}
              className="w-full py-2.5 px-4 rounded-xl bg-[#E8944A] hover:bg-[#E8944A]/90 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <FaDownload size={12} />
              <span>{downloadingQris ? 'Mengunduh...' : (showDynamicQris ? 'Unduh QRIS Dinamis' : 'Unduh QRIS Statis')}</span>
            </button>
          </div>
        </div>
      )}

      <KSFooter />
    </div>
  )
}

export default KSMerchCheckoutPage

