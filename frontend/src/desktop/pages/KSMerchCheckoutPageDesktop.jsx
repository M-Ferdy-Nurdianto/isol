import { useState, useEffect, useMemo, useRef } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import {
  FaArrowLeft,
  FaShoppingBag,
  FaStore,
  FaTruck,
  FaMapMarkerAlt,
  FaCheck,
  FaInfoCircle,
  FaBox,
  FaShieldAlt,
  FaUserCheck,
  FaTrash,
  FaMinus,
  FaPlus,
} from 'react-icons/fa'
import KSFooter from '../../components/KSFooter'
import Price from '../../components/ui/Price'
import CoffeePatternBg from '../../components/ui/CoffeePatternBg'
import { CheckoutPaymentSection } from '../../components/shop/CheckoutPaymentSection'
import { useMerchCart } from '../../context/MerchCartContext'
import { useFanAuth } from '../../context/FanAuthContext'
import { kohiToast } from '../../components/ui/KohiToast'
import { getAssetPath } from '../../lib/pathUtils'
import { useHideBottomNav } from '../../context/UIContext'
import api from '../../lib/api'

const inputBaseClass =
  'w-full min-h-[44px] rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-base font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-action)] focus:outline-none sm:text-sm'

const nestedInputClass =
  'w-full min-h-[44px] rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-base font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-action)] focus:outline-none sm:text-sm'

const KSMerchCheckoutPage = () => {
  const navigate = useNavigate()
  const location = useLocation()
  useHideBottomNav(true)
  const shippingFormRef = useRef(null)
  const prefersReducedMotion =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const { fanUser, isLoggedIn, openAuthModal } = useFanAuth()
  const { cart, clearCart, updateQuantity, removeFromCart } = useMerchCart()

  const [directItem, setDirectItem] = useState(location.state?.directBuyItem || null)

  const checkoutItems = useMemo(() => {
    if (directItem) return [directItem]
    return cart
  }, [directItem, cart])

  const totalItemCount = useMemo(
    () => checkoutItems.reduce((sum, i) => sum + (Number(i.quantity) || 1), 0),
    [checkoutItems]
  )

  const subtotalPrice = useMemo(
    () => checkoutItems.reduce((sum, i) => sum + (Number(i.harga) || 0) * (Number(i.quantity) || 1), 0),
    [checkoutItems]
  )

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

  const [buyer, setBuyer] = useState({
    nama: fanUser?.nama || '',
    whatsapp: fanUser?.whatsapp || fanUser?.nomor_telepon || '',
    instagram: fanUser?.instagram || '',
    catatan: '',
    delivery_method: 'pickup_event',
    shipping_address: '',
    shipping_city: '',
    shipping_postal_code: '',
  })

  const [paymentMethod, setPaymentMethod] = useState('tf')
  const [siteConfig, setSiteConfig] = useState(null)
  const [showQrisModal, setShowQrisModal] = useState(false)
  const [proofFile, setProofFile] = useState(null)
  const [proofPreview, setProofPreview] = useState('')
  const [copiedRekening, setCopiedRekening] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [successOrder, setSuccessOrder] = useState(null)

  useEffect(() => {
    api
      .get('/config', { params: { _t: Date.now() }, skipCache: true })
      .then((res) => {
        if (res.data?.success) setSiteConfig(res.data.data || {})
      })
      .catch(() => {})
  }, [])

  const enableTf = siteConfig
    ? siteConfig.payment_enable_tf !== 'false' && siteConfig.payment_enable_tf !== false
    : true
  const enableQris = siteConfig
    ? siteConfig.payment_enable_qris === 'true' || siteConfig.payment_enable_qris === true
    : true
  const qrisImageUrl = siteConfig?.payment_qris_image_url || ''
  const qrisPayload = siteConfig?.payment_qris_payload || ''
  const qrisMerchantName = siteConfig?.payment_qris_merchant_name || 'Kohi Sekai Official'
  const qrisMode =
    siteConfig?.payment_qris_mode === 'static' || siteConfig?.payment_qris_mode === 'dynamic'
      ? siteConfig.payment_qris_mode
      : qrisPayload
        ? 'dynamic'
        : 'static'

  useEffect(() => {
    if (!enableTf && enableQris) {
      setPaymentMethod('qris')
    } else if (enableTf && !enableQris) {
      setPaymentMethod('tf')
    }
  }, [enableTf, enableQris])

  const bankConfig = {
    bank: siteConfig?.payment_bank || 'BCA',
    rekening: siteConfig?.payment_rekening || '0902683273',
    atas_nama: siteConfig?.payment_atas_nama || 'Kohi Sekai Official',
    qris_merchant: qrisMerchantName,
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
      if (proofFile) {
        const uploadData = new FormData()
        uploadData.append('file', proofFile)
        const uploadRes = await api.post('/upload/payment-proof', uploadData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
        paymentProofUrl = uploadRes.data?.data?.url || uploadRes.data?.url || ''
      }

      const orderedItems = checkoutItems.map((item) => ({
        merchandise_id: item.merchandise_id || item.id,
        nama: item.nama,
        harga: Number(item.harga || 0),
        quantity: Number(item.quantity || 1),
        size: item.size || null,
      }))

      const payload = {
        nama_lengkap: buyer.nama.trim(),
        whatsapp: buyer.whatsapp?.trim() || '-',
        instagram: buyer.instagram?.trim() || null,
        catatan: buyer.catatan?.trim() || null,
        delivery_method: buyer.delivery_method,
        shipping_address: buyer.delivery_method === 'shipping' ? buyer.shipping_address.trim() : null,
        shipping_city: buyer.delivery_method === 'shipping' ? buyer.shipping_city.trim() : null,
        shipping_postal_code:
          buyer.delivery_method === 'shipping' ? buyer.shipping_postal_code?.trim() || null : null,
        payment_proof_url: paymentProofUrl || null,
        user_id: fanUser?.id || null,
        email: fanUser?.email || null,
        items: orderedItems,
      }

      const res = await api.post('/merch-orders', payload)
      if (res.data?.success && res.data?.order) {
        setSuccessOrder({ ...res.data.order, submittedItems: orderedItems })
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
    <div className="ks-zine relative flex min-h-screen flex-col justify-between overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <CoffeePatternBg variant="linen-drift" />

      <main className="relative z-10 flex-1 pb-24 pt-6 sm:pt-10">
        <div className="mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="inline-flex min-h-[40px] items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-text)]"
            >
              <FaArrowLeft size={11} aria-hidden="true" />
              <span>Kembali ke Shop</span>
            </button>

            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent-text)]">
              Merch Checkout
            </span>
          </div>

          {successOrder ? (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="mx-auto max-w-xl space-y-6 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-6 text-center sm:p-8"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[4px] border border-[var(--success)] bg-[var(--bg-canvas)] text-[var(--success)]">
                <FaCheck size={24} aria-hidden="true" />
              </div>

              <div>
                <span className="block font-mono text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent-text)]">
                  Order #{successOrder.order_number}
                </span>
                <h1 className="ks-zine-title mt-1.5">Pesanan Merchandise Berhasil</h1>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                  Pesananmu sudah tersimpan di sistem Kohi Sekai. Admin akan memverifikasi pembayaran dan mengemas barangmu.
                </p>
              </div>

              <div className="space-y-3 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] p-4 text-left sm:p-5">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                  <span className="font-mono text-[11px] font-bold uppercase text-[var(--text-secondary)]">
                    Nomor Pesanan
                  </span>
                  <span className="font-mono text-sm font-extrabold tabular-nums text-[var(--accent-text)]">
                    {successOrder.order_number}
                  </span>
                </div>

                <div className="space-y-2 border-b border-[var(--border-subtle)] pb-3">
                  <span className="block font-mono text-[11px] font-bold uppercase text-[var(--text-secondary)]">
                    Daftar Item
                  </span>
                  {(successOrder.submittedItems || checkoutItems).map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-3 text-xs">
                      <span className="truncate font-bold text-[var(--text-primary)]">
                        {item.nama} {item.size ? `(${item.size})` : ''} x{item.quantity}
                      </span>
                      <span className="shrink-0 font-mono tabular-nums text-[var(--text-secondary)]">
                        Rp {(Number(item.harga || 0) * (item.quantity || 1)).toLocaleString('id-ID')}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-[11px] font-bold uppercase text-[var(--text-secondary)]">
                    Pengambilan
                  </span>
                  <span className="font-bold text-[var(--text-primary)]">
                    {successOrder.delivery_method === 'shipping' ? 'Dikirim via Ekspedisi' : 'Ambil di Event'}
                  </span>
                </div>

                {successOrder.delivery_method === 'shipping' && successOrder.shipping_address ? (
                  <div className="border-t border-[var(--border-subtle)] pt-2">
                    <span className="mb-0.5 block font-mono text-[10px] font-bold uppercase text-[var(--text-secondary)]">
                      Alamat Tujuan
                    </span>
                    <span className="block text-xs leading-relaxed text-[var(--text-primary)]">
                      {successOrder.shipping_address}
                      {successOrder.shipping_city ? `, ${successOrder.shipping_city}` : ''}
                      {successOrder.shipping_postal_code ? ` (${successOrder.shipping_postal_code})` : ''}
                    </span>
                  </div>
                ) : null}

                <div className="flex items-baseline justify-between border-t border-[var(--border-subtle)] pt-3">
                  <span className="font-mono text-xs font-bold uppercase text-[var(--text-secondary)]">
                    Total Bayar
                  </span>
                  <span className="ks-zine-display text-2xl tabular-nums text-[var(--accent-text)]">
                    Rp {Number(successOrder.total_harga || 0).toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                <Link
                  to="/profile"
                  className="ks-zine-btn ks-zine-btn-solid min-h-[44px] w-full rounded-[4px]"
                >
                  Lihat Riwayat Pesanan di Profil
                </Link>
                <Link
                  to="/shop"
                  className="ks-zine-btn min-h-[44px] w-full rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-primary)]"
                >
                  Kembali ke Shop
                </Link>
              </div>
            </motion.div>
          ) : checkoutItems.length === 0 ? (
            <div className="mx-auto max-w-md space-y-4 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--accent-text)]">
                <FaBox size={22} aria-hidden="true" />
              </div>
              <h1 className="ks-zine-display text-3xl uppercase text-[var(--text-primary)]">
                Keranjang Merch Kosong
              </h1>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                Silakan pilih official merchandise Kohi Sekai terlebih dahulu di halaman Shop.
              </p>
              <Link
                to="/shop?tab=merch"
                className="ks-zine-btn ks-zine-btn-solid min-h-[44px] rounded-[4px]"
              >
                <FaShoppingBag size={12} aria-hidden="true" />
                <span>Lihat Official Merchandise</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <h1 className="ks-zine-title">Checkout Merchandise</h1>
                  <p className="mt-2 font-mono text-xs text-[var(--text-secondary)] tabular-nums">
                    {totalItemCount} item · Rincian pengiriman &amp; konfirmasi pembayaran
                  </p>
                </div>

                {!isLoggedIn && (
                  <button
                    type="button"
                    onClick={() => openAuthModal()}
                    className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] px-4 font-mono text-xs font-bold uppercase tracking-[0.06em] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-action)] hover:text-[var(--accent-text)]"
                  >
                    <FaUserCheck className="text-[var(--accent-text)]" aria-hidden="true" />
                    <span>Masuk Fan ID untuk Auto-fill</span>
                  </button>
                )}
              </div>

              <form onSubmit={handleSubmitOrder}>
                <div className="hidden items-start gap-6 md:grid md:grid-cols-12">
                  <div className="space-y-6 md:col-span-7">
                    <div className="space-y-4 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-6">
                      <div className="border-b border-[var(--border-subtle)] pb-3.5">
                        <span className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--accent-text)]">
                          Step 01
                        </span>
                        <h2 className="ks-zine-display mt-0.5 text-2xl uppercase leading-none text-[var(--text-primary)]">
                          Data Penerima
                        </h2>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--text-secondary)]">
                            Nama Lengkap <span className="text-[var(--danger)]">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={buyer.nama}
                            onChange={(e) => setBuyer({ ...buyer, nama: e.target.value })}
                            placeholder="Contoh: Rian Pratama"
                            className={inputBaseClass}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--text-secondary)]">
                              No. WhatsApp <span className="font-normal lowercase text-[var(--text-muted)]">(opsional)</span>
                            </label>
                            <input
                              type="tel"
                              value={buyer.whatsapp}
                              onChange={(e) => setBuyer({ ...buyer, whatsapp: e.target.value })}
                              placeholder="081234567890"
                              className={inputBaseClass}
                            />
                          </div>

                          <div>
                            <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--text-secondary)]">
                              Instagram <span className="font-normal lowercase text-[var(--text-muted)]">(opsional)</span>
                            </label>
                            <input
                              type="text"
                              value={buyer.instagram}
                              onChange={(e) => setBuyer({ ...buyer, instagram: e.target.value })}
                              placeholder="@username"
                              className={inputBaseClass}
                            />
                          </div>
                        </div>

                        {(!buyer.whatsapp || !buyer.whatsapp.trim()) && (
                          <div className="flex items-start gap-2.5 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] p-3 text-xs text-[var(--text-secondary)]">
                            <FaInfoCircle className="mt-0.5 shrink-0 text-[var(--warning)]" aria-hidden="true" />
                            <span>
                              <strong className="font-bold text-[var(--text-primary)]">Pengingat Kontak:</strong> Nomor WhatsApp belum diisi. Kamu tetap bisa melanjutkan pesanan dan melengkapinya nanti di profil.
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-4 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-6">
                      <div className="border-b border-[var(--border-subtle)] pb-3.5">
                        <span className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--accent-text)]">
                          Step 02
                        </span>
                        <h2 className="ks-zine-display mt-0.5 text-2xl uppercase leading-none text-[var(--text-primary)]">
                          Pengambilan &amp; Alamat
                        </h2>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <label
                          onClick={() => setBuyer({ ...buyer, delivery_method: 'pickup_event' })}
                          className={`flex cursor-pointer items-start gap-3 rounded-[4px] border p-4 transition-colors ${
                            buyer.delivery_method === 'pickup_event'
                              ? 'border-[var(--accent-action)] bg-[var(--bg-surface-alt)] text-[var(--text-primary)]'
                              : 'border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="delivery_method"
                            value="pickup_event"
                            checked={buyer.delivery_method === 'pickup_event'}
                            onChange={() => setBuyer({ ...buyer, delivery_method: 'pickup_event' })}
                            className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[var(--accent-action)]"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <FaStore className="shrink-0 text-xs text-[var(--accent-text)]" aria-hidden="true" />
                              <span className="block font-mono text-xs font-bold uppercase text-[var(--text-primary)]">
                                Ambil di Event
                              </span>
                            </div>
                            <p className="mt-1 text-xs leading-snug text-[var(--text-secondary)]">
                              Ambil langsung di booth merch saat event berikutnya.
                            </p>
                          </div>
                        </label>

                        <label
                          onClick={() => setBuyer({ ...buyer, delivery_method: 'shipping' })}
                          className={`flex cursor-pointer items-start gap-3 rounded-[4px] border p-4 transition-colors ${
                            buyer.delivery_method === 'shipping'
                              ? 'border-[var(--accent-action)] bg-[var(--bg-surface-alt)] text-[var(--text-primary)]'
                              : 'border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="delivery_method"
                            value="shipping"
                            checked={buyer.delivery_method === 'shipping'}
                            onChange={() => setBuyer({ ...buyer, delivery_method: 'shipping' })}
                            className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[var(--accent-action)]"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <FaTruck className="shrink-0 text-xs text-[var(--accent-text)]" aria-hidden="true" />
                              <span className="block font-mono text-xs font-bold uppercase text-[var(--text-primary)]">
                                Dikirim ke Rumah
                              </span>
                            </div>
                            <p className="mt-1 text-xs leading-snug text-[var(--text-secondary)]">
                              Kirim via ekspedisi (J&amp;T, JNE, SiCepat) lengkap dengan resi.
                            </p>
                          </div>
                        </label>
                      </div>

                      {buyer.delivery_method === 'shipping' && (
                        <div className="space-y-3 rounded-[4px] border border-[var(--accent-action)] bg-[var(--bg-canvas)] p-4">
                          <p className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-text)]">
                            <FaMapMarkerAlt size={12} aria-hidden="true" />
                            <span>Alamat Pengiriman Lengkap</span>
                          </p>

                          <div>
                            <label className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--text-secondary)]">
                              Alamat Jalan, RT/RW, Kel, Kec <span className="text-[var(--danger)]">*</span>
                            </label>
                            <textarea
                              rows={3}
                              required={buyer.delivery_method === 'shipping'}
                              value={buyer.shipping_address}
                              onChange={(e) => setBuyer({ ...buyer, shipping_address: e.target.value })}
                              placeholder="Jl. Anggrek No. 12, RT 02/RW 05, Kel. Menteng, Kec. Menteng"
                              className={`${nestedInputClass} resize-none`}
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--text-secondary)]">
                                Kota / Kabupaten <span className="text-[var(--danger)]">*</span>
                              </label>
                              <input
                                type="text"
                                required={buyer.delivery_method === 'shipping'}
                                value={buyer.shipping_city}
                                onChange={(e) => setBuyer({ ...buyer, shipping_city: e.target.value })}
                                placeholder="Contoh: Yogyakarta"
                                className={nestedInputClass}
                              />
                            </div>

                            <div>
                              <label className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--text-secondary)]">
                                Kode Pos <span className="font-normal lowercase text-[var(--text-muted)]">(opsional)</span>
                              </label>
                              <input
                                type="text"
                                value={buyer.shipping_postal_code}
                                onChange={(e) => setBuyer({ ...buyer, shipping_postal_code: e.target.value })}
                                placeholder="55122"
                                className={nestedInputClass}
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="border-t border-[var(--border-subtle)] pt-3">
                        <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--text-secondary)]">
                          Catatan Pesanan <span className="font-normal lowercase text-[var(--text-muted)]">(opsional)</span>
                        </label>
                        <input
                          type="text"
                          value={buyer.catatan}
                          onChange={(e) => setBuyer({ ...buyer, catatan: e.target.value })}
                          placeholder={
                            buyer.delivery_method === 'pickup_event'
                              ? 'Contoh: Ambil di event Desember'
                              : 'Catatan tambahan untuk kurir'
                          }
                          className={inputBaseClass}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-5 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-6 md:sticky md:top-24 md:col-span-5">
                    <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
                      <div>
                        <span className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--accent-text)]">
                          Step 03
                        </span>
                        <h2 className="ks-zine-display mt-0.5 text-2xl uppercase leading-none text-[var(--text-primary)]">
                          Order Summary &amp; Payment
                        </h2>
                      </div>
                      <span className="rounded-[2px] border border-[var(--border-card)] bg-[var(--bg-canvas)] px-2.5 py-1 font-mono text-[11px] font-bold uppercase tabular-nums text-[var(--accent-text)]">
                        {totalItemCount} Item
                      </span>
                    </div>

                    <div className="max-h-60 divide-y divide-[var(--border-subtle)] overflow-y-auto rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)]">
                      {checkoutItems.map((item, idx) => (
                        <div key={item.cartId || idx} className="flex items-center gap-3 p-3">
                          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]">
                            {item.gambar_url ? (
                              <img
                                src={getAssetPath(item.gambar_url)}
                                alt={item.nama}
                                className="h-full w-full object-cover"
                                onError={(e) => {
                                  e.currentTarget.onerror = null
                                  e.currentTarget.src = getAssetPath('/images/members/placeholder.webp')
                                }}
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center">
                                <FaBox className="text-[var(--text-muted)]" aria-hidden="true" />
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-2 text-xs font-extrabold uppercase leading-snug text-[var(--text-primary)]">
                              {item.nama}
                            </p>
                            <div className="mt-0.5 flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs font-bold tabular-nums text-[var(--accent-text)]">
                                Rp {(Number(item.harga || 0) * (item.quantity || 1)).toLocaleString('id-ID')}
                              </span>
                              {item.size ? (
                                <span className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[var(--text-secondary)]">
                                  Size: {item.size}
                                </span>
                              ) : null}
                            </div>

                            <div className="mt-2 flex items-center justify-between border-t border-[var(--border-subtle)] pt-1.5">
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleItemQtyChange(item, -1)}
                                  className="flex h-7 w-7 items-center justify-center rounded-[2px] border border-[var(--border-card)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-action)]"
                                  aria-label={`Kurangi ${item.nama}`}
                                >
                                  <FaMinus size={8} aria-hidden="true" />
                                </button>
                                <span className="w-6 text-center font-mono text-xs font-extrabold tabular-nums text-[var(--text-primary)]">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleItemQtyChange(item, 1)}
                                  className="flex h-7 w-7 items-center justify-center rounded-[2px] border border-[var(--border-card)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-action)]"
                                  aria-label={`Tambah ${item.nama}`}
                                >
                                  <FaPlus size={8} aria-hidden="true" />
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleItemRemove(item)}
                                className="flex items-center gap-1 font-mono text-[11px] font-bold text-[var(--danger)] hover:underline"
                              >
                                <FaTrash size={9} aria-hidden="true" />
                                <span>Hapus</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3 text-xs">
                      <div className="flex items-center justify-between text-[var(--text-secondary)]">
                        <span>Pengiriman</span>
                        <span className="font-bold">
                          {buyer.delivery_method === 'pickup_event' ? (
                            <span className="text-[var(--success)]">Gratis (Ambil di Event)</span>
                          ) : (
                            <span className="text-[var(--text-primary)]">Ditagih terpisah / COD</span>
                          )}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between border-t border-[var(--border-subtle)] pt-3">
                        <span className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                          Total Pembayaran
                        </span>
                        <span className="ks-zine-display text-3xl leading-none tabular-nums text-[var(--accent-text)]">
                          Rp {subtotalPrice.toLocaleString('id-ID')}
                        </span>
                      </div>
                    </div>

                    <div className="border-t border-[var(--border-subtle)] pt-4">
                      <CheckoutPaymentSection
                        enableTf={enableTf}
                        enableQris={enableQris}
                        paymentMethod={paymentMethod}
                        onSelectPaymentMethod={setPaymentMethod}
                        bankName={bankConfig.bank}
                        rekeningNumber={bankConfig.rekening}
                        rekeningName={bankConfig.atas_nama}
                        copiedRekening={copiedRekening}
                        onCopyRekening={handleCopyRekening}
                        qrisImageUrl={qrisImageUrl}
                        qrisPayload={qrisPayload}
                        qrisMerchantName={bankConfig.qris_merchant}
                        qrisMode={qrisMode}
                        amount={subtotalPrice}
                        proofPreview={proofPreview}
                        onProofChange={(compressedWebpFile, blobUrl) => {
                          setProofFile(compressedWebpFile)
                          setProofPreview(blobUrl)
                        }}
                        onProofRemove={() => {
                          setProofFile(null)
                          setProofPreview('')
                        }}
                        proofLabel="Upload Bukti Pembayaran (Opsional)"
                        proofRequired={false}
                        proofHint="Drag & drop foto struk transfer / screenshot QRIS ke sini."
                        showQrisModal={showQrisModal}
                        setShowQrisModal={setShowQrisModal}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[4px] bg-[var(--accent-action)] px-6 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[var(--on-primary)] transition-colors hover:bg-[var(--accent-primary-hover)] disabled:opacity-50"
                    >
                      {submitting ? (
                        <>
                          <div className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--on-primary)] border-t-transparent" />
                          <span>Memproses Pesanan...</span>
                        </>
                      ) : (
                        <>
                          <FaCheck size={12} aria-hidden="true" />
                          <span>Kirim Pesanan</span>
                        </>
                      )}
                    </button>

                    <div className="flex items-center justify-center gap-2 pt-1 text-[11px] text-[var(--text-secondary)]">
                      <FaShieldAlt className="text-[var(--success)]" aria-hidden="true" />
                      <span>Transaksi resmi &amp; terverifikasi admin Kohi Sekai</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 pb-28 md:hidden">
                  <div className="space-y-3 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-4">
                    <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
                      <span className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-[var(--text-primary)]">
                        Item Dipesan ({totalItemCount})
                      </span>
                    </div>

                    <div className="divide-y divide-[var(--border-subtle)] rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)]">
                      {checkoutItems.map((item) => {
                        const itemKey = item.cartId || `${item.merchandise_id || item.id}-${item.size || 'default'}`
                        return (
                          <div key={itemKey} className="space-y-2.5 p-3">
                            <div className="flex items-start gap-2.5">
                              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]">
                                <img
                                  src={item.gambar_url ? getAssetPath(item.gambar_url) : '/images/merch/jersey.webp'}
                                  alt={item.nama}
                                  className="h-full w-full object-cover"
                                  onError={(e) => {
                                    e.currentTarget.onerror = null
                                    e.currentTarget.src = '/images/merch/jersey.webp'
                                  }}
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <h4 className="line-clamp-2 text-xs font-bold uppercase leading-snug text-[var(--text-primary)]">
                                  {item.nama}
                                </h4>
                                {item.size ? (
                                  <span className="mt-1 inline-block rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--text-secondary)]">
                                    Varian: {item.size}
                                  </span>
                                ) : null}
                              </div>
                            </div>

                            <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-2">
                              <Price value={Number(item.harga || 0) * (item.quantity || 1)} size="item" />

                              <div className="flex shrink-0 items-center gap-2">
                                <div className="flex items-center rounded-[2px] border border-[var(--border-card)] bg-[var(--bg-surface)]">
                                  <button
                                    type="button"
                                    onClick={() => handleItemQtyChange(item, -1)}
                                    className="flex h-11 w-11 items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                                    aria-label="Kurangi jumlah"
                                  >
                                    <FaMinus size={10} aria-hidden="true" />
                                  </button>
                                  <span className="w-7 text-center font-mono text-xs font-extrabold tabular-nums text-[var(--text-primary)]">
                                    {item.quantity || 1}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleItemQtyChange(item, 1)}
                                    className="flex h-11 w-11 items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                                    aria-label="Tambah jumlah"
                                  >
                                    <FaPlus size={10} aria-hidden="true" />
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleItemRemove(item)}
                                  className="flex h-11 w-11 items-center justify-center rounded-[2px] text-[var(--danger)]"
                                  aria-label="Hapus item"
                                >
                                  <FaTrash size={12} aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  <div className="space-y-3 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-4">
                    <p className="border-b border-[var(--border-subtle)] pb-2 font-mono text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                      01 · Data Penerima
                    </p>

                    <div>
                      <label className="mb-1 block font-mono text-[11px] font-bold uppercase text-[var(--text-secondary)]">
                        Nama Lengkap <span className="text-[var(--danger)]">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={buyer.nama}
                        onChange={(e) => setBuyer({ ...buyer, nama: e.target.value })}
                        placeholder="Nama lengkap"
                        className={inputBaseClass}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block font-mono text-[11px] font-bold uppercase text-[var(--text-secondary)]">
                          No. WhatsApp <span className="font-normal lowercase text-[var(--text-muted)]">(opsional)</span>
                        </label>
                        <input
                          type="tel"
                          value={buyer.whatsapp}
                          onChange={(e) => setBuyer({ ...buyer, whatsapp: e.target.value })}
                          placeholder="08xxxxxxxxxx"
                          className={inputBaseClass}
                        />
                      </div>

                      <div>
                        <label className="mb-1 block font-mono text-[11px] font-bold uppercase text-[var(--text-secondary)]">
                          Instagram <span className="font-normal lowercase text-[var(--text-muted)]">(opsional)</span>
                        </label>
                        <input
                          type="text"
                          value={buyer.instagram}
                          onChange={(e) => setBuyer({ ...buyer, instagram: e.target.value })}
                          placeholder="@username"
                          className={inputBaseClass}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-4">
                    <p className="border-b border-[var(--border-subtle)] pb-2 font-mono text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                      02 · Metode Pengambilan
                    </p>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setBuyer((prev) => ({ ...prev, delivery_method: 'pickup_event' }))}
                        className={`min-h-[68px] rounded-[4px] border p-3 text-left transition-colors ${
                          buyer.delivery_method === 'pickup_event'
                            ? 'border-[var(--accent-action)] bg-[var(--accent-action)] text-[var(--on-primary)]'
                            : 'border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                        }`}
                      >
                        <FaStore className="mb-1 text-sm" aria-hidden="true" />
                        <p className="font-mono text-xs font-bold uppercase leading-tight">Ambil di Event</p>
                        <p className="mt-0.5 text-[11px] opacity-85">Booth saat event</p>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setBuyer((prev) => ({ ...prev, delivery_method: 'shipping' }))
                          setTimeout(() => {
                            shippingFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
                          }, 120)
                        }}
                        className={`min-h-[68px] rounded-[4px] border p-3 text-left transition-colors ${
                          buyer.delivery_method === 'shipping'
                            ? 'border-[var(--accent-action)] bg-[var(--accent-action)] text-[var(--on-primary)]'
                            : 'border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                        }`}
                      >
                        <FaTruck className="mb-1 text-sm" aria-hidden="true" />
                        <p className="font-mono text-xs font-bold uppercase leading-tight">Dikirim</p>
                        <p className="mt-0.5 text-[11px] opacity-85">Via ekspedisi</p>
                      </button>
                    </div>

                    <AnimatePresence initial={false}>
                      {buyer.delivery_method === 'shipping' && (
                        <motion.div
                          key="shipping-address-container"
                          ref={shippingFormRef}
                          initial={prefersReducedMotion ? { opacity: 1, height: 'auto' } : { opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: prefersReducedMotion ? 0 : 0.25, ease: 'easeOut' }}
                          className="overflow-hidden"
                        >
                          <div className="space-y-3 rounded-[4px] border border-[var(--accent-action)] bg-[var(--bg-canvas)] p-3">
                            <div>
                              <label className="mb-1 block font-mono text-[11px] font-bold uppercase text-[var(--text-secondary)]">
                                Alamat Lengkap <span className="text-[var(--danger)]">*</span>
                              </label>
                              <textarea
                                rows={3}
                                required={buyer.delivery_method === 'shipping'}
                                value={buyer.shipping_address}
                                onChange={(e) => setBuyer({ ...buyer, shipping_address: e.target.value })}
                                placeholder="Jalan, nomor rumah, RT/RW, kelurahan, kecamatan"
                                className={`${nestedInputClass} resize-none`}
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-2.5">
                              <div>
                                <label className="mb-1 block font-mono text-[11px] font-bold uppercase text-[var(--text-secondary)]">
                                  Kota / Kab <span className="text-[var(--danger)]">*</span>
                                </label>
                                <input
                                  type="text"
                                  required={buyer.delivery_method === 'shipping'}
                                  value={buyer.shipping_city}
                                  onChange={(e) => setBuyer({ ...buyer, shipping_city: e.target.value })}
                                  placeholder="Kota"
                                  className={nestedInputClass}
                                />
                              </div>
                              <div>
                                <label className="mb-1 block font-mono text-[11px] font-bold uppercase text-[var(--text-secondary)]">
                                  Kode Pos
                                </label>
                                <input
                                  type="text"
                                  value={buyer.shipping_postal_code}
                                  onChange={(e) => setBuyer({ ...buyer, shipping_postal_code: e.target.value })}
                                  placeholder="55122"
                                  className={nestedInputClass}
                                />
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div>
                      <label className="mb-1 block font-mono text-[11px] font-bold uppercase text-[var(--text-secondary)]">
                        Catatan Pesanan
                      </label>
                      <input
                        type="text"
                        value={buyer.catatan}
                        onChange={(e) => setBuyer({ ...buyer, catatan: e.target.value })}
                        placeholder="Catatan tambahan (opsional)"
                        className={inputBaseClass}
                      />
                    </div>
                  </div>

                  <div className="space-y-3 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-4">
                    <p className="border-b border-[var(--border-subtle)] pb-2 font-mono text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                      03 · Pembayaran &amp; Bukti Bayar
                    </p>

                    <CheckoutPaymentSection
                      enableTf={enableTf}
                      enableQris={enableQris}
                      paymentMethod={paymentMethod}
                      onSelectPaymentMethod={setPaymentMethod}
                      bankName={bankConfig.bank}
                      rekeningNumber={bankConfig.rekening}
                      rekeningName={bankConfig.atas_nama}
                      copiedRekening={copiedRekening}
                      onCopyRekening={handleCopyRekening}
                      qrisImageUrl={qrisImageUrl}
                      qrisPayload={qrisPayload}
                      qrisMerchantName={bankConfig.qris_merchant}
                      qrisMode={qrisMode}
                      amount={subtotalPrice}
                      proofPreview={proofPreview}
                      onProofChange={(file, url) => {
                        setProofFile(file)
                        setProofPreview(url)
                      }}
                      onProofRemove={() => {
                        setProofFile(null)
                        setProofPreview('')
                      }}
                      proofLabel="Bukti Pembayaran (Opsional)"
                      proofRequired={false}
                      proofEmptyText="Ketuk untuk pilih foto bukti transfer"
                      showQrisModal={showQrisModal}
                      setShowQrisModal={setShowQrisModal}
                    />
                  </div>

                  <div className="fixed bottom-0 inset-x-0 z-40 flex items-center justify-between gap-3 border-t border-[var(--border-card)] bg-[var(--bg-surface)] p-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom,0px))]">
                    <div>
                      <span className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                        Total Pembayaran
                      </span>
                      <div className="ks-zine-display text-2xl leading-none tabular-nums text-[var(--accent-text)]">
                        Rp {subtotalPrice.toLocaleString('id-ID')}
                      </div>
                      {buyer.delivery_method === 'pickup_event' && (
                        <span className="mt-0.5 block font-mono text-[10px] font-bold text-[var(--success)]">
                          Ongkir: Gratis di Event
                        </span>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={submitting || checkoutItems.length === 0}
                      className="flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-[4px] bg-[var(--accent-action)] px-5 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[var(--on-primary)] transition-colors hover:bg-[var(--accent-primary-hover)] disabled:opacity-50"
                    >
                      {submitting ? (
                        <>
                          <div className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--on-primary)] border-t-transparent" />
                          <span>Memproses...</span>
                        </>
                      ) : (
                        <>
                          <FaCheck size={11} aria-hidden="true" />
                          <span>Kirim Pesanan</span>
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

      <KSFooter />
    </div>
  )
}

export default KSMerchCheckoutPage
