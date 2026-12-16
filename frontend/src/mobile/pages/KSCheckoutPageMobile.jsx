import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import {
  FaArrowLeft,
  FaUsers,
  FaCheckCircle,
  FaTrash,
  FaShoppingCart,
  FaChevronUp,
  FaTimes,
  FaEdit,
} from 'react-icons/fa'
import { useCheckout } from '../../shared/context/CheckoutContext'
import { getMemberVisual } from '../../shared/memberFlavors'
import { getAssetPath } from '../../lib/pathUtils'
import { webAlert } from '../../lib/webAlert'
import { useHideBottomNav } from '../../context/UIContext'
import CoffeePatternBg from '../../components/ui/CoffeePatternBg'
import { CheckoutPaymentSection } from '../../components/shop/CheckoutPaymentSection'
import '../styles/mobile.css'

export default function KSCheckoutPageMobile() {
  useHideBottomNav(true)
  const navigate = useNavigate()
  const [showQrisModal, setShowQrisModal] = useState(false)
  const {
    event,
    filteredMembers,
    selectedMember,
    ticketType,
    isRegularEnabled,
    wideChekiEnabled,
    chekiGrupEnabled,
    customOptions,
    regularPrice,
    widePrice,
    groupChekiPrice,
    sesiMode,
    setSesiMode,
    cartItems,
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
    loading,
  } = useCheckout()

  const [step, setStep] = useState(1)
  const [showCartDrawer, setShowCartDrawer] = useState(false)

  const handleBack = async () => {
    if (showCartDrawer) {
      setShowCartDrawer(false)
      return
    }
    if (step === 2) {
      setStep(1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    if (step === 1) {
      if (cartItems.length > 0) {
        const confirmed = await webAlert.confirm({
          title: 'Batalkan Pesanan?',
          text: 'Item yang sudah kamu tambahkan ke keranjang akan hilang jika kamu keluar.',
          confirmText: 'Ya, Keluar',
          cancelText: 'Tetap di Sini',
          isDanger: true,
        })
        if (!confirmed) return
      }
      navigate('/shop')
    }
  }

  useEffect(() => {
    let backHandler = null
    try {
      if (typeof window !== 'undefined' && window.Capacitor?.Plugins?.App?.addListener) {
        backHandler = window.Capacitor.Plugins.App.addListener('backButton', () => {
          handleBack()
        })
      }
    } catch {
    }

    return () => {
      if (backHandler && backHandler.remove) {
        backHandler.remove()
      }
    }
  }, [step, cartItems.length, showCartDrawer])

  if (loading) {
    return (
      <div
        className="ks-zine min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]"
        role="status"
        aria-live="polite"
        aria-label="Memuat checkout"
      >
        <div className="border-b border-[var(--border-subtle)] px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="h-11 w-11 rounded-[4px] bg-[var(--bg-surface)] motion-safe:animate-pulse" />
            <div className="h-5 w-32 rounded-[2px] bg-[var(--bg-surface)] motion-safe:animate-pulse" />
            <div className="h-11 w-11 rounded-[4px] bg-[var(--bg-surface)] motion-safe:animate-pulse" />
          </div>
        </div>
        <div className="space-y-4 p-4">
          <div className="h-24 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] motion-safe:animate-pulse" />
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-32 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] motion-safe:animate-pulse"
            />
          ))}
        </div>
      </div>
    )
  }

  const variants = [
    ...(isRegularEnabled ? [{ key: 'regular', label: 'Regular Cheki', price: regularPrice }] : []),
    ...(wideChekiEnabled ? [{ key: 'wide', label: 'Wide Cheki', price: widePrice }] : []),
    ...customOptions.map((opt) => ({
      key: opt.label,
      label: opt.label,
      price: Number(opt.price || 0),
    })),
  ]

  return (
    <div className="ks-zine relative flex min-h-screen flex-col overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <CoffeePatternBg variant="linen-drift" />

      <header className="sticky top-14 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={handleBack}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors"
            aria-label="Kembali"
          >
            <FaArrowLeft size={13} aria-hidden="true" />
          </button>

          <div className="text-center">
            <h1 className="font-display text-lg font-extrabold uppercase leading-none tracking-[0.02em] text-[var(--text-primary)]">
              Checkout Cheki
            </h1>
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--text-secondary)]">
              Step 0{step} / 02
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowCartDrawer(true)}
            className="relative flex h-11 min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] px-2.5 text-[var(--text-primary)]"
            aria-label="Buka Keranjang"
          >
            <FaShoppingCart size={13} aria-hidden="true" />
            {cartItems.length > 0 && (
              <span className="font-mono text-xs font-bold tabular-nums text-[var(--accent-text)]">
                {cartItems.length}
              </span>
            )}
          </button>
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
          <div
            className={`h-[3px] transition-colors duration-300 ${
              step >= 1 ? 'bg-[var(--accent-action)]' : 'bg-[var(--border-subtle)]'
            }`}
          />
          <div
            className={`h-[3px] transition-colors duration-300 ${
              step >= 2 ? 'bg-[var(--accent-action)]' : 'bg-[var(--border-subtle)]'
            }`}
          />
        </div>
      </header>

      {orderSuccess ? (
        <main className="relative z-10 flex-1 space-y-5 p-4 pb-24 text-center">
          <div className="mx-auto mt-3 flex h-14 w-14 items-center justify-center rounded-[4px] border border-[var(--success)] bg-[var(--bg-surface)] text-[var(--success)]">
            <FaCheckCircle size={28} aria-hidden="true" />
          </div>

          <div>
            <span className="block font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--accent-text)]">
              Order Recap #{orderSuccess.order_number}
            </span>
            <h2 className="ks-zine-title mt-1">Pesanan Berhasil</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              Bukti bayar atas nama <strong className="text-[var(--text-primary)]">{form.nama_lengkap}</strong>{' '}
              sedang diverifikasi oleh staf Kohi Sekai.
            </p>
          </div>

          <div className="space-y-2.5 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-4 text-left text-xs">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
              <span className="font-mono text-[10px] uppercase text-[var(--text-secondary)]">Event</span>
              <span className="max-w-[190px] truncate font-bold text-[var(--text-primary)]">
                {event?.nama}
              </span>
            </div>
            <div className="space-y-1 border-b border-[var(--border-subtle)] pb-2">
              <span className="block font-mono text-[10px] uppercase text-[var(--text-secondary)]">
                Rincian Tiket
              </span>
              {orderSuccess.submittedItems?.map((it, idx) => (
                <div key={idx} className="text-xs font-bold text-[var(--text-primary)]">
                  {it.quantity}x {it.memberName} ({it.sesiMode})
                </div>
              ))}
            </div>
            {catatan ? (
              <div className="border-b border-[var(--border-subtle)] pb-2">
                <span className="block font-mono text-[10px] uppercase text-[var(--text-secondary)]">
                  Catatan
                </span>
                <p className="mt-0.5 break-words font-semibold text-[var(--text-primary)]">{catatan}</p>
              </div>
            ) : null}
            <div className="flex items-baseline justify-between pt-1">
              <span className="font-mono text-xs font-bold uppercase text-[var(--text-secondary)]">
                Total
              </span>
              <span className="ks-zine-display text-2xl tabular-nums text-[var(--accent-text)]">
                Rp {orderSuccess.finalTotal.toLocaleString('id-ID')}
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            <Link
              to="/profile"
              className="ks-zine-btn ks-zine-btn-solid min-h-[44px] w-full rounded-[4px]"
            >
              Lihat di Profil
            </Link>
            <Link
              to="/shop"
              className="ks-zine-btn min-h-[44px] w-full rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
            >
              Cek Jadwal Event Lain
            </Link>
          </div>
        </main>
      ) : (
        <main className="relative z-10 flex-1 p-4 pb-32">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <div className="divide-y divide-[var(--border-subtle)] rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)]">
                  {event && (
                    <div className="p-3.5">
                      <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--accent-text)]">
                        Event
                      </span>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                        <strong className="font-extrabold uppercase text-[var(--text-primary)]">
                          {event.nama}
                        </strong>
                        {' · '}
                        <span className="tabular-nums">
                          {event.tanggal} {event.bulan}
                        </span>
                        {' · '}
                        <span className="font-mono tabular-nums">
                          {event.cheki_time || event.event_time || 'Cheki'}
                        </span>
                      </p>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 p-3.5">
                    <div className="min-w-0">
                      <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--accent-text)]">
                        Pemesan
                      </span>
                      <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
                        <strong className="text-[var(--text-primary)]">{form.nama_lengkap || 'Penggemar'}</strong>
                        {form.whatsapp ? (
                          <span className="font-mono tabular-nums"> · {form.whatsapp}</span>
                        ) : null}
                      </p>
                    </div>
                    <Link
                      to="/profile"
                      className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] px-2.5 font-mono text-[10px] font-bold uppercase text-[var(--text-primary)]"
                    >
                      <FaEdit size={10} aria-hidden="true" />
                      <span>Ubah</span>
                    </Link>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-1">
                  <button
                    type="button"
                    onClick={() => setSesiMode('2SHT')}
                    className={`min-h-[44px] rounded-[2px] font-mono text-xs font-bold uppercase tracking-[0.08em] transition-colors ${
                      sesiMode === '2SHT'
                        ? 'bg-[var(--accent-action)] text-[var(--on-primary)]'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    2-Shot
                  </button>
                  <button
                    type="button"
                    onClick={() => setSesiMode('1SHT')}
                    className={`min-h-[44px] rounded-[2px] font-mono text-xs font-bold uppercase tracking-[0.08em] transition-colors ${
                      sesiMode === '1SHT'
                        ? 'bg-[var(--accent-action)] text-[var(--on-primary)]'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    1-Shot
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--text-secondary)]">
                    Pilih Member ({filteredMembers.length})
                  </span>
                  <span className="font-mono text-[10px] text-[var(--text-muted)]">Ketuk + untuk tambah</span>
                </div>

                <div className="space-y-3">
                  {chekiGrupEnabled &&
                    (() => {
                      const groupQty = getCartItemQty({
                        ticketType: 'group',
                        memberId: null,
                        chekiVariant: 'group',
                        sesiMode,
                      })
                      const price = Number(groupChekiPrice || 0)

                      return (
                        <article
                          className={`overflow-hidden rounded-[4px] border bg-[var(--bg-surface)] ${
                            groupQty > 0 ? 'border-[var(--accent-action)]' : 'border-[var(--border-card)]'
                          }`}
                        >
                          <span className="block h-[3px] w-full bg-[var(--accent-action)]" aria-hidden="true" />
                          <div className="flex items-stretch">
                            <div className="flex w-24 shrink-0 flex-col items-center justify-center border-r border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-2 text-center">
                              <FaUsers size={22} className="text-[var(--accent-text)]" aria-hidden="true" />
                              <span className="mt-1 font-mono text-[10px] font-bold uppercase text-[var(--text-primary)]">
                                Grup
                              </span>
                            </div>

                            <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5 p-3">
                              <div className="flex items-center justify-between gap-2">
                                <div>
                                  <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--accent-text)]">
                                    Group Session
                                  </span>
                                  <h3 className="ks-zine-display text-xl leading-none text-[var(--text-primary)]">
                                    Cheki Grup
                                  </h3>
                                </div>
                                {groupQty > 0 && (
                                  <span className="rounded-[2px] bg-[var(--accent-action)] px-1.5 py-0.5 font-mono text-[11px] font-extrabold tabular-nums text-[var(--on-primary)]">
                                    {groupQty}
                                  </span>
                                )}
                              </div>

                              {groupQty === 0 ? (
                                <button
                                  type="button"
                                  aria-label="Tambah Cheki Grup"
                                  onClick={() =>
                                    updateCartItemDelta({
                                      ticketType: 'group',
                                      member: null,
                                      chekiVariant: 'group',
                                      unitPrice: price,
                                      sesiMode,
                                      delta: 1,
                                    })
                                  }
                                  className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] px-3 text-left"
                                >
                                  <span className="text-xs font-bold text-[var(--text-primary)]">
                                    Grup ({sesiMode === '2SHT' ? '2-Shot' : '1-Shot'})
                                  </span>
                                  <span className="inline-flex shrink-0 items-center gap-2 font-mono text-xs font-bold tabular-nums text-[var(--accent-text)]">
                                    <span>Rp {price.toLocaleString('id-ID')}</span>
                                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-[2px] bg-[var(--accent-action)] text-xs font-extrabold text-[var(--on-primary)]">
                                      +
                                    </span>
                                  </span>
                                </button>
                              ) : (
                                <div className="flex min-h-[44px] items-center justify-between rounded-[4px] border border-[var(--accent-action)] bg-[var(--bg-canvas)] px-3 py-1.5">
                                  <span className="font-mono text-xs font-bold tabular-nums text-[var(--accent-text)]">
                                    Rp {price.toLocaleString('id-ID')}
                                  </span>
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateCartItemDelta({
                                          ticketType: 'group',
                                          member: null,
                                          chekiVariant: 'group',
                                          unitPrice: price,
                                          sesiMode,
                                          delta: -1,
                                        })
                                      }
                                      aria-label="Kurangi Cheki Grup"
                                      className="flex h-11 w-11 items-center justify-center rounded-[2px] border border-[var(--border-card)] bg-[var(--bg-surface)] font-mono text-sm font-bold"
                                    >
                                      -
                                    </button>
                                    <span className="min-w-[18px] text-center font-mono text-xs font-extrabold tabular-nums">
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
                                          delta: 1,
                                        })
                                      }
                                      aria-label="Tambah Cheki Grup"
                                      disabled={groupQty >= 10}
                                      className="flex h-11 w-11 items-center justify-center rounded-[2px] bg-[var(--accent-action)] font-mono text-sm font-bold text-[var(--on-primary)] disabled:opacity-35"
                                    >
                                      +
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </article>
                      )
                    })()}

                  {filteredMembers.map((m, idx) => {
                    const memberId = m.id || m.member_id
                    const totalInCart = getMemberTotalInCart(memberId)
                    const visual = getMemberVisual(m, idx)
                    const photoSrc = m.shop_image_url || m.image_url || visual.fallbackImage

                    return (
                      <article
                        key={memberId}
                        className={`overflow-hidden rounded-[4px] border bg-[var(--bg-surface)] ${
                          totalInCart > 0 ? 'border-[var(--accent-action)]' : 'border-[var(--border-card)]'
                        }`}
                      >
                        <span
                          className="block h-[3px] w-full shrink-0"
                          style={{ backgroundColor: visual.color }}
                          aria-hidden="true"
                        />

                        <div className="flex items-stretch">
                          <div className="relative w-24 shrink-0 overflow-hidden border-r border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]">
                            {totalInCart > 0 && (
                              <span className="absolute left-1.5 top-1.5 z-10 rounded-[2px] bg-[var(--accent-action)] px-1.5 py-0.5 font-mono text-[10px] font-extrabold tabular-nums text-[var(--on-primary)]">
                                {totalInCart}
                              </span>
                            )}
                            <img
                              src={getAssetPath(photoSrc)}
                              alt={m.nama_panggung}
                              className="h-full w-full object-cover object-[center_18%]"
                              onError={(e) => {
                                e.currentTarget.onerror = null
                                e.currentTarget.src = getAssetPath('/images/members/placeholder.webp')
                              }}
                            />
                          </div>

                          <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5 p-3">
                            <div>
                              <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--accent-text)]">
                                {visual.drinkName}
                              </span>
                              <h3 className="ks-zine-display mt-0.5 truncate text-2xl leading-none text-[var(--text-primary)]">
                                {m.nama_panggung}
                              </h3>
                            </div>

                            <div className="space-y-1.5">
                              {variants.map((v) => {
                                const qty = getCartItemQty({
                                  ticketType: 'member',
                                  memberId,
                                  chekiVariant: v.key,
                                  sesiMode,
                                })
                                const shortLabel =
                                  v.key === 'regular' ? 'Regular' : v.key === 'wide' ? 'Wide' : v.label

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
                                          delta: 1,
                                        })
                                      }
                                      aria-label={`Tambah ${v.label} ${m.nama_panggung}`}
                                      className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] px-3 py-2 text-left"
                                    >
                                      <span className="truncate text-xs font-bold text-[var(--text-primary)]">
                                        {shortLabel}
                                      </span>
                                      <span className="inline-flex shrink-0 items-center gap-2 font-mono text-xs font-bold tabular-nums text-[var(--accent-text)]">
                                        <span>Rp {v.price.toLocaleString('id-ID')}</span>
                                        <span
                                          className="inline-flex h-5 w-5 items-center justify-center rounded-[2px] bg-[var(--accent-action)] text-xs font-extrabold text-[var(--on-primary)]"
                                          aria-hidden="true"
                                        >
                                          +
                                        </span>
                                      </span>
                                    </button>
                                  )
                                }

                                return (
                                  <div
                                    key={v.key}
                                    className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-[4px] border border-[var(--accent-action)] bg-[var(--bg-canvas)] px-2.5 py-1.5"
                                  >
                                    <div className="min-w-0">
                                      <span className="block truncate text-[11px] font-bold leading-tight text-[var(--text-primary)]">
                                        {shortLabel}
                                      </span>
                                      <span className="block font-mono text-[10px] font-bold tabular-nums text-[var(--accent-text)]">
                                        Rp {v.price.toLocaleString('id-ID')}
                                      </span>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-1">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateCartItemDelta({
                                            ticketType: 'member',
                                            member: m,
                                            chekiVariant: v.key,
                                            unitPrice: v.price,
                                            sesiMode,
                                            delta: -1,
                                          })
                                        }
                                        aria-label={`Kurangi ${v.label} ${m.nama_panggung}`}
                                        className="flex h-11 w-11 items-center justify-center rounded-[2px] border border-[var(--border-card)] bg-[var(--bg-surface)] font-mono text-sm font-bold"
                                      >
                                        -
                                      </button>
                                      <span className="min-w-[18px] text-center font-mono text-xs font-extrabold tabular-nums">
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
                                            delta: 1,
                                          })
                                        }
                                        aria-label={`Tambah ${v.label} ${m.nama_panggung}`}
                                        disabled={qty >= 10}
                                        className="flex h-11 w-11 items-center justify-center rounded-[2px] bg-[var(--accent-action)] font-mono text-sm font-bold text-[var(--on-primary)] disabled:opacity-35"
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
                      </article>
                    )
                  })}
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <div className="space-y-3 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-4">
                  <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
                    <span className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-[var(--text-primary)]">
                      Order Summary ({cartItems.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="font-mono text-[11px] font-bold uppercase text-[var(--accent-text)]"
                    >
                      + Tambah Member
                    </button>
                  </div>

                  {cartItems.length === 0 ? (
                    <div className="py-4 text-center text-xs text-[var(--text-secondary)]">
                      Keranjang masih kosong. Kembali ke Step 01 untuk memilih member.
                    </div>
                  ) : (
                    <div className="divide-y divide-[var(--border-subtle)] rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)]">
                      {cartItems.map((item, idx) => (
                        <div
                          key={item.id || idx}
                          className="flex items-center justify-between gap-2 p-3 text-xs"
                        >
                          <div className="min-w-0 pr-2">
                            <span className="block truncate font-bold text-[var(--text-primary)]">
                              {item.quantity}x {item.memberName}
                            </span>
                            <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                              {item.chekiVariant} · {item.sesiMode === '2SHT' ? 'Hadir' : 'Nitip'}
                            </span>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <span className="font-mono text-xs font-bold tabular-nums text-[var(--accent-text)]">
                              Rp {item.totalPrice.toLocaleString('id-ID')}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveCartItem(idx)}
                              className="flex h-9 w-9 items-center justify-center rounded-[2px] text-[var(--text-muted)] hover:text-[var(--danger)]"
                              aria-label={`Hapus ${item.memberName}`}
                            >
                              <FaTrash size={11} aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-2 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-4">
                  <label
                    htmlFor="cheki-note-mobile"
                    className="block font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--text-secondary)]"
                  >
                    Catatan / Request Pose (Opsional)
                  </label>
                  <textarea
                    id="cheki-note-mobile"
                    rows={3}
                    value={catatan}
                    onChange={(e) => setCatatan(e.target.value)}
                    placeholder="Tuliskan request pose, pesan untuk member, atau nama panggilan..."
                    className="w-full resize-none rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] p-3 text-base font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-action)] focus:outline-none"
                  />
                </div>

                <div className="space-y-3 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-4">
                  <span className="block border-b border-[var(--border-subtle)] pb-2.5 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[var(--text-primary)]">
                    Pembayaran &amp; Bukti Bayar
                  </span>
                  <CheckoutPaymentSection
                    enableTf={enableTf}
                    enableQris={enableQris}
                    paymentMethod={paymentMethodSelected}
                    onSelectPaymentMethod={setPaymentMethodSelected}
                    bankName={bankName}
                    rekeningNumber={rekeningNumber}
                    rekeningName={rekeningName}
                    copiedRekening={copiedRekening}
                    onCopyRekening={handleCopyRekening}
                    qrisImageUrl={qrisImageUrl}
                    qrisPayload={qrisPayload}
                    qrisMerchantName={qrisMerchantName}
                    qrisMode={qrisMode}
                    amount={grandTotal}
                    proofPreview={filePreview}
                    onProofChange={(compressedWebpFile, blobUrl) => {
                      setFile(compressedWebpFile)
                      setFilePreview(blobUrl)
                    }}
                    onProofRemove={() => {
                      setFile(null)
                      setFilePreview(null)
                    }}
                    proofLabel="Unggah Bukti Bayar"
                    proofRequired
                    proofEmptyText="Ketuk untuk pilih foto bukti transfer"
                    disabled={cartItems.length === 0}
                    showQrisModal={showQrisModal}
                    setShowQrisModal={setShowQrisModal}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      )}

      {!orderSuccess && (
        <div className="fixed bottom-0 inset-x-0 z-40 border-t border-[var(--border-card)] bg-[var(--bg-surface)] p-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom,0px))]">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setShowCartDrawer(true)}
              className="min-h-[44px] text-left space-y-0.5"
            >
              <div className="flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-[var(--text-secondary)]">
                <span>Total ({cartItems.length} item)</span>
                <FaChevronUp size={8} aria-hidden="true" />
              </div>
              <div className="ks-zine-display text-2xl leading-none tabular-nums text-[var(--accent-text)]">
                Rp {grandTotal.toLocaleString('id-ID')}
              </div>
            </button>

            {step === 1 && (
              <button
                type="button"
                onClick={() => {
                  setStep(2)
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                disabled={cartItems.length === 0}
                className="min-h-[48px] shrink-0 rounded-[4px] bg-[var(--accent-action)] px-5 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[var(--on-primary)] transition-colors hover:bg-[var(--accent-primary-hover)] disabled:opacity-45"
              >
                Lanjut Bayar →
              </button>
            )}

            {step === 2 && (
              <button
                type="button"
                onClick={handleSubmitOrder}
                disabled={submitting || uploading || cartItems.length === 0 || !file}
                className="flex min-h-[48px] shrink-0 items-center gap-1.5 rounded-[4px] bg-[var(--accent-action)] px-5 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[var(--on-primary)] transition-colors hover:bg-[var(--accent-primary-hover)] disabled:opacity-45"
              >
                {submitting || uploading ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--on-primary)] border-t-transparent" />
                ) : (
                  <>
                    <FaCheckCircle size={13} aria-hidden="true" />
                    <span>Kirim Pesanan</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      )}

      <AnimatePresence>
        {showCartDrawer && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#14100D]/90">
            <motion.div
              initial={{ opacity: 0, y: '100%' }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: '100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 290 }}
              className="flex max-h-[85vh] w-full max-w-lg flex-col space-y-4 rounded-t-[6px] border-t border-[var(--border-card)] bg-[var(--bg-surface)] p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))]"
            >
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                <div className="flex items-center gap-2">
                  <FaShoppingCart className="text-[var(--accent-text)]" size={14} aria-hidden="true" />
                  <h4 className="font-display text-lg font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
                    Rincian Keranjang ({cartItems.length})
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCartDrawer(false)}
                  className="flex h-11 w-11 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  aria-label="Tutup"
                >
                  <FaTimes size={12} aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 space-y-2 overflow-y-auto">
                {cartItems.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[var(--text-secondary)]">
                    Keranjang masih kosong.
                  </p>
                ) : (
                  cartItems.map((item, idx) => (
                    <div
                      key={item.id || idx}
                      className="flex items-center justify-between rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs"
                    >
                      <div className="truncate pr-2">
                        <span className="block truncate text-xs font-bold text-[var(--text-primary)]">
                          {item.quantity}x {item.memberName}
                        </span>
                        <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                          {item.chekiVariant} · {item.sesiMode === '2SHT' ? 'Hadir' : 'Nitip'}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="font-mono text-xs font-bold tabular-nums text-[var(--accent-text)]">
                          Rp {item.totalPrice.toLocaleString('id-ID')}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveCartItem(idx)}
                          aria-label="Hapus item"
                          className="flex h-9 w-9 items-center justify-center rounded-[4px] text-[var(--danger)]"
                        >
                          <FaTrash size={11} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
                <span className="font-mono text-xs font-bold uppercase text-[var(--text-secondary)]">Total</span>
                <span className="font-mono text-lg font-extrabold tabular-nums text-[var(--accent-text)]">
                  Rp {grandTotal.toLocaleString('id-ID')}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowCartDrawer(false)
                  if (cartItems.length > 0 && step !== 2) {
                    setStep(2)
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }
                }}
                disabled={cartItems.length === 0}
                className="min-h-[48px] w-full rounded-[4px] bg-[var(--accent-action)] font-mono text-xs font-bold uppercase tracking-[0.1em] text-[var(--on-primary)] disabled:opacity-45"
              >
                {step === 2 ? 'Tutup Rincian' : 'Lanjut ke Pembayaran →'}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
