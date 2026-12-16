import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  FaArrowLeft,
  FaUsers,
  FaCheckCircle,
  FaInstagram,
  FaUser,
  FaExternalLinkAlt,
  FaTrash,
  FaEdit,
} from 'react-icons/fa'
import { useCheckout } from '../../shared/context/CheckoutContext'
import { getMemberVisual } from '../../shared/memberFlavors'
import { getAssetPath } from '../../lib/pathUtils'
import CoffeePatternBg from '../../components/ui/CoffeePatternBg'
import { CheckoutPaymentSection } from '../../components/shop/CheckoutPaymentSection'

const KSCheckoutPageDesktop = () => {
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
    totalPrice,
    chekiVariant,
    sesiMode,
    setSesiMode,
    quantity,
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

  if (loading) {
    return (
      <div
        className="ks-zine relative min-h-screen overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)]"
        role="status"
        aria-live="polite"
        aria-label="Memuat checkout tiket"
      >
        <CoffeePatternBg variant="linen-drift" />
        <main className="relative z-10 pb-24 pt-10">
          <div className="mx-auto max-w-[1260px] space-y-6 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <div className="h-4 w-36 rounded-[2px] bg-[var(--bg-surface)] motion-safe:animate-pulse" />
              <div className="h-4 w-28 rounded-[2px] bg-[var(--bg-surface)] motion-safe:animate-pulse" />
            </div>

            <div className="h-16 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] motion-safe:animate-pulse" />

            <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
              <div className="space-y-5 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-6 lg:col-span-7">
                <div className="h-6 w-48 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                <div className="h-11 w-full rounded-[4px] bg-[var(--bg-canvas)] motion-safe:animate-pulse" />
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="overflow-hidden rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)]">
                      <div className="aspect-[3/4] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                      <div className="space-y-2 p-3">
                        <div className="h-4 w-20 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                        <div className="h-10 w-full rounded-[4px] bg-[var(--bg-surface)] motion-safe:animate-pulse" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-6 lg:col-span-5">
                <div className="h-6 w-48 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                <div className="h-24 w-full rounded-[4px] bg-[var(--bg-canvas)] motion-safe:animate-pulse" />
                <div className="h-12 w-full rounded-[4px] bg-[var(--bg-canvas)] motion-safe:animate-pulse" />
                <div className="h-12 w-full rounded-[4px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
              </div>
            </div>
          </div>
        </main>
      </div>
    )
  }

  const activeSelectedPhoto =
    ticketType === 'group'
      ? '/images/members/group.webp'
      : selectedMember?.shop_image_url || selectedMember?.image_url || '/images/members/placeholder.webp'

  const activeSelectedName =
    ticketType === 'group'
      ? 'Cheki Grup (Semua Member)'
      : `${chekiVariant === 'wide' ? 'Wide Cheki' : 'Regular Cheki'} ${selectedMember?.nama_panggung || 'Member'}`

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
    <div className="ks-zine relative min-h-screen overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <CoffeePatternBg variant="linen-drift" />

      <main className="relative z-10 pb-24 pt-8 sm:pt-10">
        <div className="mx-auto max-w-[1260px] space-y-6 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
            <Link
              to="/shop"
              className="inline-flex min-h-[40px] items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-text)]"
            >
              <FaArrowLeft size={11} aria-hidden="true" />
              <span>Kembali ke Shop</span>
            </Link>

            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent-text)]">
              Cheki Checkout
            </span>
          </div>

          {orderSuccess ? (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="mx-auto max-w-2xl space-y-6 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-6 text-center sm:p-10"
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[4px] border border-[var(--success)] bg-[var(--bg-canvas)] text-[var(--success)]">
                <FaCheckCircle size={32} aria-hidden="true" />
              </div>

              <div>
                <span className="block font-mono text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent-text)]">
                  Order Recap #{orderSuccess.order_number}
                </span>
                <h1 className="ks-zine-title mt-2">Pesanan Tiket Berhasil</h1>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
                  Bukti pembayaran atas nama{' '}
                  <strong className="font-bold text-[var(--text-primary)]">{form.nama_lengkap}</strong>{' '}
                  telah diterima dan sedang diverifikasi oleh staf Kohi Sekai.
                </p>
              </div>

              <div className="space-y-3 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] p-5 text-left text-xs">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                    Jadwal Event
                  </span>
                  <span className="font-bold text-[var(--text-primary)]">{event?.nama}</span>
                </div>

                <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-3">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                    Rincian Tiket
                  </span>
                  <div className="space-y-1 text-right">
                    {orderSuccess.submittedItems && orderSuccess.submittedItems.length > 0 ? (
                      orderSuccess.submittedItems.map((it, idx) => (
                        <div key={idx} className="font-bold text-[var(--text-primary)]">
                          {it.quantity}x {it.memberName} ({it.chekiVariant === 'wide' ? 'Wide' : 'Regular'} ·{' '}
                          {it.sesiMode})
                        </div>
                      ))
                    ) : (
                      <span className="font-bold text-[var(--text-primary)]">
                        {quantity}x{' '}
                        {ticketType === 'group'
                          ? 'Group Cheki'
                          : `2-Shot with ${selectedMember?.nama_panggung || 'Member'}`}
                      </span>
                    )}
                  </div>
                </div>

                {catatan ? (
                  <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-3">
                    <span className="shrink-0 font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                      Catatan
                    </span>
                    <span className="max-w-xs break-words text-right font-semibold text-[var(--text-primary)] [overflow-wrap:anywhere]">
                      {catatan}
                    </span>
                  </div>
                ) : null}

                <div className="flex items-baseline justify-between pt-1">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    Total Pembayaran
                  </span>
                  <span className="ks-zine-display text-2xl tabular-nums text-[var(--accent-text)]">
                    Rp {orderSuccess.finalTotal.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              <div className="flex flex-col flex-wrap items-center justify-center gap-3 pt-1 sm:flex-row">
                <Link
                  to="/profile"
                  className="ks-zine-btn ks-zine-btn-solid min-h-[44px] w-full rounded-[4px] sm:w-auto"
                >
                  <FaUser size={12} aria-hidden="true" />
                  <span>Lihat di Profil</span>
                </Link>

                <a
                  href="https://instagram.com/kohisekai"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ks-zine-btn ks-zine-btn-outline min-h-[44px] w-full rounded-[4px] sm:w-auto"
                >
                  <FaInstagram size={14} aria-hidden="true" />
                  <span>Instagram Official</span>
                  <FaExternalLinkAlt size={10} aria-hidden="true" />
                </a>

                <Link
                  to="/shop"
                  className="ks-zine-btn min-h-[44px] w-full rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] sm:w-auto"
                >
                  Cek Event Lain
                </Link>
              </div>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmitOrder} className="space-y-6">
              <div className="space-y-4">
                <div>
                  <h1 className="ks-zine-title">Checkout Cheki</h1>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
                    Pilih member dan sesi cheki, lalu lengkapi pembayaran untuk pesananmu.
                  </p>
                </div>

                <div className="grid grid-cols-1 divide-y divide-[var(--border-subtle)] rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] md:grid-cols-12 md:divide-x md:divide-y-0">
                  <div className="px-4 py-3.5 sm:px-5 md:col-span-7">
                    <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--accent-text)]">
                      Event
                    </span>
                    {event ? (
                      <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--text-secondary)] sm:text-sm">
                        <strong className="font-extrabold uppercase tracking-wide text-[var(--text-primary)]">
                          {event.nama}
                        </strong>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {event.tanggal} {event.bulan} {event.tahun}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{event.lokasi}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {event.cheki_time || event.event_time || 'Sesi Cheki'}
                        </span>
                      </p>
                    ) : (
                      <p className="mt-1 text-xs text-[var(--text-muted)]">Belum ada event terpilih.</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-5 md:col-span-5">
                    <div className="min-w-0">
                      <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--accent-text)]">
                        Pemesan
                      </span>
                      <p className="mt-1 truncate text-xs text-[var(--text-secondary)] sm:text-sm">
                        <strong className="font-bold text-[var(--text-primary)]">
                          {form.nama_lengkap || 'Penggemar'}
                        </strong>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {form.whatsapp || 'WA belum diisi'}
                        </span>
                      </p>
                    </div>

                    <Link
                      to="/profile"
                      className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-action)] hover:text-[var(--accent-text)]"
                    >
                      <FaEdit size={10} aria-hidden="true" />
                      <span>Ubah Profil</span>
                    </Link>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                <div className="space-y-6 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-5 sm:p-6 lg:col-span-7">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
                    <div>
                      <span className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--accent-text)]">
                        Step 01
                      </span>
                      <h2 className="ks-zine-display mt-0.5 text-2xl uppercase leading-none text-[var(--text-primary)] sm:text-3xl">
                        Pilih Member &amp; Sesi
                      </h2>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        Tentukan sesi lalu tambahkan tiket cheki member favoritmu.
                      </p>
                    </div>

                    <span className="rounded-[2px] border border-[var(--border-card)] bg-[var(--bg-canvas)] px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--text-secondary)]">
                      {filteredMembers.length} Member Lineup
                    </span>
                  </div>

                  <div
                    className="grid grid-cols-2 gap-1 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] p-1"
                    role="group"
                    aria-label="Pilih sesi cheki"
                  >
                    <button
                      type="button"
                      onClick={() => setSesiMode('2SHT')}
                      className={`min-h-[42px] rounded-[2px] px-3 font-mono text-xs font-bold uppercase tracking-[0.08em] transition-colors ${
                        sesiMode === '2SHT'
                          ? 'bg-[var(--accent-action)] text-[var(--on-primary)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      2-Shot
                    </button>

                    <button
                      type="button"
                      onClick={() => setSesiMode('1SHT')}
                      className={`min-h-[42px] rounded-[2px] px-3 font-mono text-xs font-bold uppercase tracking-[0.08em] transition-colors ${
                        sesiMode === '1SHT'
                          ? 'bg-[var(--accent-action)] text-[var(--on-primary)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      1-Shot
                    </button>
                  </div>

                  <div className="space-y-3">
                    <span className="block font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--text-secondary)]">
                      Lineup Member
                    </span>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                      {chekiGrupEnabled &&
                        (() => {
                          const groupQty = getCartItemQty({
                            ticketType: 'group',
                            memberId: null,
                            chekiVariant: 'group',
                            sesiMode,
                          })
                          const shortLabel = `Grup (${sesiMode === '2SHT' ? '2-Shot' : '1-Shot'})`
                          const price = Number(groupChekiPrice || 0)

                          return (
                            <article
                              className={`group flex flex-col overflow-hidden rounded-[4px] border bg-[var(--bg-canvas)] transition-colors ${
                                groupQty > 0
                                  ? 'border-[var(--accent-action)]'
                                  : 'border-[var(--border-card)] hover:border-[var(--border-strong)]'
                              }`}
                            >
                              <span
                                className="block h-[3px] w-full shrink-0 bg-[var(--accent-action)]"
                                aria-hidden="true"
                              />

                              <div className="relative flex aspect-[3/4] w-full flex-col items-center justify-center overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-4 text-center">
                                {groupQty > 0 && (
                                  <span className="absolute right-2 top-2 z-10 rounded-[2px] bg-[var(--accent-action)] px-1.5 py-0.5 font-mono text-[11px] font-extrabold tabular-nums text-[var(--on-primary)]">
                                    {groupQty}
                                  </span>
                                )}
                                <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--accent-text)]">
                                  <FaUsers size={20} aria-hidden="true" />
                                </div>
                                <span className="ks-zine-display text-2xl uppercase leading-none text-[var(--text-primary)]">
                                  Cheki Grup
                                </span>
                                <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--text-secondary)]">
                                  Semua Member
                                </span>
                              </div>

                              <div className="flex-1 p-3.5">
                                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--accent-text)]">
                                  Group Session
                                </p>
                                <h3 className="ks-zine-display mt-0.5 truncate text-2xl leading-none text-[var(--text-primary)]">
                                  Cheki Grup
                                </h3>
                              </div>

                              <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-3">
                                {groupQty === 0 ? (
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
                                    className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] px-3 py-2 text-left transition-colors hover:border-[var(--accent-action)] hover:bg-[var(--bg-surface)]"
                                  >
                                    <span className="truncate text-xs font-bold text-[var(--text-primary)]">
                                      {shortLabel}
                                    </span>
                                    <span className="inline-flex shrink-0 items-center gap-2 font-mono text-xs font-bold tabular-nums text-[var(--accent-text)]">
                                      <span>Rp {price.toLocaleString('id-ID')}</span>
                                      <span
                                        className="inline-flex h-5 w-5 items-center justify-center rounded-[2px] bg-[var(--accent-action)] text-xs font-extrabold text-[var(--on-primary)]"
                                        aria-hidden="true"
                                      >
                                        +
                                      </span>
                                    </span>
                                  </button>
                                ) : (
                                  <div className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-[4px] border border-[var(--accent-action)] bg-[var(--bg-canvas)] px-2.5 py-1.5">
                                    <div className="min-w-0">
                                      <span className="block truncate text-[11px] font-bold leading-tight text-[var(--text-primary)]">
                                        {shortLabel}
                                      </span>
                                      <span className="block font-mono text-[10px] font-bold tabular-nums text-[var(--accent-text)]">
                                        Rp {price.toLocaleString('id-ID')}
                                      </span>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-1">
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
                                        className="flex h-7 w-7 items-center justify-center rounded-[2px] border border-[var(--border-card)] bg-[var(--bg-surface)] font-mono text-sm font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-action)]"
                                      >
                                        -
                                      </button>
                                      <span className="min-w-[20px] text-center font-mono text-xs font-extrabold tabular-nums text-[var(--text-primary)]">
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
                                        className="flex h-7 w-7 items-center justify-center rounded-[2px] bg-[var(--accent-action)] font-mono text-sm font-bold text-[var(--on-primary)] transition-colors disabled:opacity-35"
                                      >
                                        +
                                      </button>
                                    </div>
                                  </div>
                                )}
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
                            className={`group flex flex-col overflow-hidden rounded-[4px] border bg-[var(--bg-canvas)] transition-colors ${
                              totalInCart > 0
                                ? 'border-[var(--accent-action)]'
                                : 'border-[var(--border-card)] hover:border-[var(--border-strong)]'
                            }`}
                          >
                            <span
                              className="block h-[3px] w-full shrink-0"
                              style={{ backgroundColor: visual.color }}
                              aria-hidden="true"
                            />

                            <div className="relative aspect-[3/4] w-full overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]">
                              {totalInCart > 0 && (
                                <span className="absolute right-2 top-2 z-10 rounded-[2px] bg-[var(--accent-action)] px-1.5 py-0.5 font-mono text-[11px] font-extrabold tabular-nums text-[var(--on-primary)]">
                                  {totalInCart}
                                </span>
                              )}
                              <img
                                src={getAssetPath(photoSrc)}
                                alt={m.nama_panggung}
                                className="h-full w-full object-cover object-[center_18%] transition-transform duration-500 group-hover:scale-[1.02]"
                                onError={(e) => {
                                  e.currentTarget.onerror = null
                                  e.currentTarget.src = getAssetPath('/images/members/placeholder.webp')
                                }}
                              />
                            </div>

                            <div className="flex-1 p-3.5">
                              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--accent-text)]">
                                {visual.drinkName}
                              </p>
                              <h3 className="ks-zine-display mt-0.5 truncate text-2xl leading-none text-[var(--text-primary)]">
                                {m.nama_panggung}
                              </h3>
                            </div>

                            <div className="space-y-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-3">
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
                                      className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] px-3 py-2 text-left transition-colors hover:border-[var(--accent-action)] hover:bg-[var(--bg-surface)]"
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
                                        className="flex h-7 w-7 items-center justify-center rounded-[2px] border border-[var(--border-card)] bg-[var(--bg-surface)] font-mono text-sm font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-action)]"
                                      >
                                        -
                                      </button>
                                      <span className="min-w-[20px] text-center font-mono text-xs font-extrabold tabular-nums text-[var(--text-primary)]">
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
                                        className="flex h-7 w-7 items-center justify-center rounded-[2px] bg-[var(--accent-action)] font-mono text-sm font-bold text-[var(--on-primary)] transition-colors disabled:opacity-35"
                                      >
                                        +
                                      </button>
                                    </div>
                                  </div>
                                )
                              })}
                            </div>
                          </article>
                        )
                      })}
                    </div>
                  </div>

                  <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
                    <label
                      htmlFor="cheki-note-desktop"
                      className="block font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--text-secondary)]"
                    >
                      Catatan / Request Pose (Opsional)
                    </label>
                    <textarea
                      id="cheki-note-desktop"
                      rows={3}
                      value={catatan}
                      onChange={(e) => setCatatan(e.target.value)}
                      placeholder="Tuliskan request pose khusus, nama panggilan, atau pesan untuk member..."
                      className="w-full resize-none rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] px-4 py-3 text-sm font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-action)] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-5 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-5 sm:p-6 lg:sticky lg:top-24 lg:col-span-5">
                  <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
                    <div>
                      <span className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--accent-text)]">
                        Step 02
                      </span>
                      <h2 className="ks-zine-display mt-0.5 text-2xl uppercase leading-none text-[var(--text-primary)] sm:text-3xl">
                        Order Summary &amp; Payment
                      </h2>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        Cek rincian item, lalu selesaikan pembayaran.
                      </p>
                    </div>
                    <span className="shrink-0 rounded-[2px] border border-[var(--border-card)] bg-[var(--bg-canvas)] px-2.5 py-1 font-mono text-[11px] font-bold uppercase tabular-nums text-[var(--accent-text)]">
                      {cartItems.length} Item
                    </span>
                  </div>

                  {cartItems.length === 0 ? (
                    <div className="space-y-3 rounded-[4px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-4">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-10 shrink-0 overflow-hidden rounded-[2px] border border-[var(--border-card)] bg-[var(--bg-surface-alt)]">
                          <img
                            src={getAssetPath(activeSelectedPhoto)}
                            alt="Preview Pilihan"
                            className="h-full w-full object-cover object-top"
                            onError={(e) => {
                              e.currentTarget.onerror = null
                              e.currentTarget.src = getAssetPath('/images/members/placeholder.webp')
                            }}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--accent-text)]">
                            Belum Ada Item di Keranjang
                          </span>
                          <p className="truncate text-xs font-bold text-[var(--text-primary)]">
                            {activeSelectedName}
                          </p>
                          <p className="font-mono text-[11px] tabular-nums text-[var(--text-secondary)]">
                            Estimasi mulai Rp {totalPrice.toLocaleString('id-ID')}
                          </p>
                        </div>
                      </div>
                      <p className="border-t border-[var(--border-subtle)] pt-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                        Klik tombol <strong className="font-bold text-[var(--text-primary)]">+</strong> di sebelah harga pada kartu member di sebelah kiri untuk memasukkan tiket ke pesanan.
                      </p>
                    </div>
                  ) : (
                    <div className="max-h-[240px] divide-y divide-[var(--border-subtle)] overflow-y-auto rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)]">
                      {cartItems.map((item, idx) => (
                        <div
                          key={item.id || idx}
                          className="flex items-center justify-between gap-3 p-3"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="aspect-[3/4] w-9 shrink-0 overflow-hidden rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]">
                              <img
                                src={getAssetPath(item.memberPhoto)}
                                alt={item.memberName}
                                className="h-full w-full object-cover object-top"
                                onError={(e) => {
                                  e.currentTarget.onerror = null
                                  e.currentTarget.src = getAssetPath('/images/members/placeholder.webp')
                                }}
                              />
                            </div>
                            <div className="min-w-0">
                              <h5 className="truncate text-xs font-extrabold uppercase text-[var(--text-primary)]">
                                {item.memberName}
                              </h5>
                              <span className="block truncate font-mono text-[11px] text-[var(--text-secondary)]">
                                {item.quantity}x {item.chekiVariant} ({item.sesiMode})
                              </span>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <span className="font-mono text-xs font-bold tabular-nums text-[var(--text-primary)]">
                              Rp {item.totalPrice.toLocaleString('id-ID')}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveCartItem(idx)}
                              className="flex h-8 w-8 items-center justify-center rounded-[2px] text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--danger)]"
                              title="Hapus Item"
                              aria-label={`Hapus ${item.memberName}`}
                            >
                              <FaTrash size={11} aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-baseline justify-between gap-4 border-t border-[var(--border-subtle)] pt-4">
                    <div>
                      <span className="block font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--text-secondary)]">
                        Total Pembayaran
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)]">
                        Termasuk semua item di rincian.
                      </span>
                    </div>
                    <div className="ks-zine-display text-3xl leading-none tabular-nums text-[var(--accent-text)] sm:text-4xl">
                      Rp {grandTotal.toLocaleString('id-ID')}
                    </div>
                  </div>

                  <div className="border-t border-[var(--border-subtle)] pt-4">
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
                      proofLabel="Unggah Bukti Pembayaran"
                      proofRequired
                      proofHint="Drag & drop foto bukti (JPG, PNG, WebP) ke sini"
                      disabled={cartItems.length === 0}
                      disabledMessage="Tambahkan minimal 1 tiket di kolom kiri untuk mengaktifkan pembayaran."
                      showQrisModal={showQrisModal}
                      setShowQrisModal={setShowQrisModal}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || uploading || cartItems.length === 0 || !file}
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[4px] bg-[var(--accent-action)] px-6 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[var(--on-primary)] transition-colors hover:bg-[var(--accent-primary-hover)] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {submitting || uploading ? (
                      <>
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--on-primary)] border-t-transparent" />
                        <span>Memproses Pesanan...</span>
                      </>
                    ) : (
                      <>
                        <FaCheckCircle size={14} aria-hidden="true" />
                        <span>Kirim Pesanan</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  )
}

export default KSCheckoutPageDesktop
