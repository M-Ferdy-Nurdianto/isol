import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { assetUrl, rupiah } from './homeUtils'

export default function DesktopShop({ merch = [], config = {} }) {
  const reduceMotion = useReducedMotion()
  const products = merch.filter((item) => item.available !== false)
  const featured = products[0]
  const others = products.slice(1, 4)
  const image = featured ? assetUrl(featured.gambar_url, '/images/merch/photocard.webp') : null
  const chekiPrice = rupiah(config?.harga_cheki_per_member)

  return (
    <section id="shop" className="relative overflow-hidden bg-[var(--bg-surface-alt)]">
      <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
        <div className="relative min-h-[420px] overflow-hidden bg-[var(--bg-canvas)] lg:min-h-[720px]">
          {image ? (
            <motion.img
              src={image}
              alt={featured?.nama || 'Produk resmi Kohi Sekai'}
              width="1200"
              height="1400"
              loading="lazy"
              initial={reduceMotion ? false : { scale: 1.04 }}
              whileInView={reduceMotion ? undefined : { scale: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 h-full w-full object-cover"
              onError={(event) => {
                event.currentTarget.onerror = null
                event.currentTarget.src = '/images/merch/photocard.webp'
              }}
            />
          ) : (
            <div className="flex h-full items-center justify-center px-8 text-center font-display text-2xl font-black text-[var(--text-secondary)]">
              Foto produk belum tersedia
            </div>
          )}
        </div>

        <div className="flex flex-col justify-center px-[clamp(24px,4vw,72px)] py-16 lg:py-24">
          <h2 className="ks-title">Cheki &amp; Merch</h2>
          <p className="ks-body mt-4 max-w-md text-[var(--text-secondary)]">
            Cheki langsung dengan member, atau bawa pulang merch resmi Kohi Sekai.
          </p>

          {featured ? (
            <div className="mt-10 border-t border-[var(--border-card)] pt-6">
              <Link to="/shop" className="group flex items-end justify-between gap-6">
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-[var(--text-secondary)]">Merch</span>
                  <span className="mt-1 block font-display text-xl font-black leading-snug tracking-[-0.02em] text-[var(--text-primary)] sm:text-2xl">
                    {featured.nama}
                  </span>
                </span>
                <span className="shrink-0 font-display text-xl font-black text-[var(--text-primary)] sm:text-2xl">
                  {rupiah(featured.harga) || 'Harga di shop'}
                </span>
              </Link>
            </div>
          ) : null}

          {others.length > 0 ? (
            <ul className="mt-6 border-t border-[var(--border-card)]">
              {others.map((item) => (
                <li key={item.id || item.nama}>
                  <Link
                    to="/shop"
                    className="flex items-center justify-between gap-5 border-b border-[var(--border-subtle)] py-3.5 text-sm transition-colors hover:text-[var(--accent-primary)]"
                  >
                    <span className="min-w-0 truncate font-bold text-[var(--text-primary)]">{item.nama}</span>
                    <span className="shrink-0 font-bold text-[var(--text-secondary)]">{rupiah(item.harga)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}

          {chekiPrice ? (
            <div className="mt-8 flex flex-wrap items-baseline justify-between gap-3 border-t border-[var(--border-card)] pt-6">
              <span className="text-sm font-bold text-[var(--text-secondary)]">Cheki per member</span>
              <span className="font-display text-2xl font-black text-[var(--text-primary)]">{chekiPrice}</span>
            </div>
          ) : null}

          <div className="mt-8">
            <Link to="/shop" className="ks-btn ks-btn-primary">
              Buka shop
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
