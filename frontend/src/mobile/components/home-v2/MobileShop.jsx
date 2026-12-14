import { Link } from 'react-router-dom'
import { assetUrl, rupiah } from '../../../components/home-v2/homeUtils'

export default function MobileShop({ merch = [], config = {} }) {
  const products = merch.filter((item) => item.available !== false)
  const featured = products[0]
  const others = products.slice(1, 4)
  const image = featured ? assetUrl(featured.gambar_url, '/images/merch/photocard.webp') : null
  const chekiPrice = rupiah(config?.harga_cheki_per_member)

  return (
    <section id="shop" className="bg-[var(--bg-surface-alt)] pb-14">
      {image ? (
        <img
          src={image}
          alt={featured?.nama || 'Produk resmi Kohi Sekai'}
          width="900"
          height="1100"
          loading="lazy"
          className="aspect-[4/5] w-full object-cover"
          onError={(event) => {
            event.currentTarget.onerror = null
            event.currentTarget.src = '/images/merch/photocard.webp'
          }}
        />
      ) : null}

      <div className="px-5 pt-8">
        <h2 className="ks-title">Cheki &amp; Merch</h2>
        <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
          Cheki langsung dengan member, atau bawa pulang merch resmi Kohi Sekai.
        </p>

        {featured ? (
          <div className="mt-7 flex items-start justify-between gap-4 border-t border-[var(--border-card)] pt-5">
            <div className="min-w-0">
              <p className="text-sm font-bold text-[var(--text-secondary)]">Merch</p>
              <p className="mt-1 font-display text-xl font-black leading-snug tracking-[-0.02em] text-[var(--text-primary)]">
                {featured.nama}
              </p>
            </div>
            <p className="shrink-0 font-display text-xl font-black text-[var(--text-primary)]">
              {rupiah(featured.harga) || 'Harga di shop'}
            </p>
          </div>
        ) : null}

        {others.length > 0 ? (
          <ul className="mt-4 border-t border-[var(--border-card)]">
            {others.map((item) => (
              <li key={item.id || item.nama} className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] py-3">
                <span className="min-w-0 truncate text-sm font-bold text-[var(--text-primary)]">{item.nama}</span>
                <span className="shrink-0 text-sm font-bold text-[var(--text-secondary)]">{rupiah(item.harga)}</span>
              </li>
            ))}
          </ul>
        ) : null}

        {chekiPrice ? (
          <div className="mt-6 flex items-baseline justify-between gap-4 border-t border-[var(--border-card)] pt-5">
            <span className="text-sm font-bold text-[var(--text-secondary)]">Cheki per member</span>
            <span className="font-display text-2xl font-black text-[var(--text-primary)]">{chekiPrice}</span>
          </div>
        ) : null}

        <Link to="/shop" className="ks-btn ks-btn-primary mt-6 w-full">
          Buka shop
        </Link>
      </div>
    </section>
  )
}
