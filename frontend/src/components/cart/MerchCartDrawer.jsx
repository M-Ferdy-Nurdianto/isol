import { useEffect } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useNavigate } from 'react-router-dom'
import { FaArrowRight, FaBox, FaMinus, FaPlus, FaShoppingBag, FaTimes, FaTrash } from 'react-icons/fa'
import { useMerchCart } from '../../context/MerchCartContext'
import { useHideBottomNav } from '../../context/UIContext'
import { getAssetPath } from '../../lib/pathUtils'
import Price from '../ui/Price'

const MerchCartDrawer = () => {
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()
  const { cart, isCartOpen, closeCart, updateQuantity, removeFromCart, totalItems, totalPrice } = useMerchCart()

  useHideBottomNav(isCartOpen)

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeCart()
    }
    if (isCartOpen) window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isCartOpen, closeCart])

  const handleGoToCheckout = () => {
    closeCart()
    navigate('/checkout/merch')
  }

  return (
    <AnimatePresence>
      {isCartOpen ? (
        <div className="fixed inset-0 z-[70] overflow-hidden" role="dialog" aria-modal="true" aria-label="Keranjang Belanja">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeCart}
            className="absolute inset-0 bg-[#14100D]/80"
          />

          <motion.div
            initial={reduceMotion ? false : { y: '100%' }}
            animate={{ y: 0 }}
            exit={reduceMotion ? undefined : { y: '100%' }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden absolute inset-x-0 bottom-0 z-10 flex max-h-[88vh] flex-col rounded-t-[12px] border-t border-[var(--border-card)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] p-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-[4px] bg-[var(--bg-surface-alt)] text-[var(--accent-text)]">
                  <FaShoppingBag size={14} aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-[0.06em] text-[var(--text-primary)]">
                    Shopping Cart
                  </h3>
                  <p className="font-mono text-[11px] text-[var(--text-secondary)]">
                    {totalItems} item dipilih
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeCart}
                className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                aria-label="Tutup Keranjang"
              >
                <FaTimes size={13} aria-hidden="true" />
              </button>
            </div>

            <div data-lenis-prevent className="flex-1 space-y-3 overflow-y-auto p-4">
              {cart.length === 0 ? (
                <div className="space-y-3 py-12 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)]">
                    <FaBox size={22} aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm font-bold uppercase text-[var(--text-primary)]">Keranjang Kosong</p>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      Kamu belum menambahkan merchandise ke keranjang.
                    </p>
                  </div>
                  <button type="button" onClick={closeCart} className="ks-zine-btn ks-zine-btn-solid">
                    Lihat Koleksi Merch
                  </button>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.cartId}
                    className="flex items-center gap-3 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3"
                  >
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]">
                      {item.gambar_url ? (
                        <img
                          src={getAssetPath(item.gambar_url)}
                          alt={item.nama}
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            e.currentTarget.onerror = null
                            e.currentTarget.src = '/images/merch/jersey.webp'
                          }}
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <FaBox className="text-[var(--text-muted)]" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-xs font-bold uppercase leading-snug text-[var(--text-primary)]">
                        {item.nama}
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <Price value={item.harga} size="item" />
                        {item.size ? (
                          <span className="rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[var(--text-secondary)]">
                            {item.size}
                          </span>
                        ) : null}
                      </div>

                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartId, -1)}
                            aria-label="Kurangi jumlah"
                            className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                          >
                            <FaMinus size={9} aria-hidden="true" />
                          </button>
                          <span className="w-6 text-center font-mono text-xs font-bold tabular-nums text-[var(--text-primary)]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartId, 1)}
                            aria-label="Tambah jumlah"
                            className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                          >
                            <FaPlus size={9} aria-hidden="true" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.cartId)}
                          className="inline-flex h-8 items-center gap-1 rounded-[4px] px-2 text-xs font-bold text-[var(--danger)]"
                          title="Hapus"
                        >
                          <FaTrash size={11} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 ? (
              <div
                className="space-y-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
                style={{ paddingBottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--text-secondary)]">
                    Total
                  </span>
                  <Price value={totalPrice} size="total" />
                </div>

                <button
                  type="button"
                  onClick={handleGoToCheckout}
                  className="ks-zine-btn ks-zine-btn-solid w-full"
                >
                  <span>Checkout ({totalItems} item)</span>
                  <FaArrowRight size={11} aria-hidden="true" />
                </button>
              </div>
            ) : null}
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { x: '100%' }}
            animate={{ x: 0 }}
            exit={reduceMotion ? undefined : { x: '100%' }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="hidden md:flex absolute bottom-0 right-0 top-0 z-10 w-full max-w-md flex-col border-l border-[var(--border-card)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-[4px] bg-[var(--bg-surface-alt)] text-[var(--accent-text)]">
                  <FaShoppingBag size={15} aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-base font-bold uppercase tracking-[0.06em] text-[var(--text-primary)]">
                    Cart ({totalItems})
                  </h3>
                  <p className="font-mono text-xs text-[var(--text-secondary)]">
                    {totalItems} item dipilih
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeCart}
                className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                aria-label="Tutup"
              >
                <FaTimes size={13} aria-hidden="true" />
              </button>
            </div>

            <div data-lenis-prevent className="flex-1 space-y-3 overflow-y-auto p-6">
              {cart.length === 0 ? (
                <div className="space-y-4 py-20 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)]">
                    <FaBox size={26} aria-hidden="true" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold uppercase tracking-[0.04em] text-[var(--text-primary)]">
                      Keranjang Masih Kosong
                    </h4>
                    <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-[var(--text-secondary)]">
                      Kamu belum menambahkan merchandise ke keranjang.
                    </p>
                  </div>
                  <button type="button" onClick={closeCart} className="ks-zine-btn ks-zine-btn-solid">
                    Lihat Merch
                  </button>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.cartId}
                    className="flex items-center gap-4 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 transition-colors hover:border-[var(--border-card)]"
                  >
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]">
                      {item.gambar_url ? (
                        <img
                          src={getAssetPath(item.gambar_url)}
                          alt={item.nama}
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            e.currentTarget.onerror = null
                            e.currentTarget.src = '/images/merch/jersey.webp'
                          }}
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <FaBox className="text-[var(--text-muted)]" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-xs font-bold uppercase leading-snug text-[var(--text-primary)]">
                        {item.nama}
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="font-mono text-sm font-bold tabular-nums text-[var(--accent-text)]">
                          Rp {Number(item.harga || 0).toLocaleString('id-ID')}
                        </span>
                        {item.size ? (
                          <span className="rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[var(--text-secondary)]">
                            {item.size}
                          </span>
                        ) : null}
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-[var(--border-subtle)] pt-2.5">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartId, -1)}
                            aria-label="Kurangi jumlah"
                            className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                          >
                            <FaMinus size={9} aria-hidden="true" />
                          </button>
                          <span className="w-6 text-center font-mono text-xs font-bold tabular-nums text-[var(--text-primary)]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartId, 1)}
                            aria-label="Tambah jumlah"
                            className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                          >
                            <FaPlus size={9} aria-hidden="true" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.cartId)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--danger)] transition-opacity hover:opacity-80"
                        >
                          <FaTrash size={10} aria-hidden="true" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 ? (
              <div className="space-y-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                <div className="flex items-center justify-between pb-1">
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-[0.08em] text-[var(--text-secondary)]">
                      Total
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      Ongkir dihitung di checkout
                    </span>
                  </div>
                  <span className="font-mono text-xl font-bold tabular-nums text-[var(--accent-text)]">
                    Rp {totalPrice.toLocaleString('id-ID')}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleGoToCheckout}
                  className="ks-zine-btn ks-zine-btn-solid w-full"
                >
                  <span>Checkout ({totalItems} item)</span>
                  <FaArrowRight size={12} aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={closeCart}
                  className="w-full py-1.5 text-center text-xs font-bold text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                >
                  Lanjut belanja
                </button>
              </div>
            ) : null}
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  )
}

export default MerchCartDrawer
