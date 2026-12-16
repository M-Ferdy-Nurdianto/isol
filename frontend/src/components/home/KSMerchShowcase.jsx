import { useState } from 'react'
import { Link } from 'react-router-dom'
import { assetUrl, rupiah } from '../home-v2/homeUtils'
import { LinenArchBackdrop } from './SectionBackdrops'

const KSMerchShowcase = ({ merch = [], config = {}, labels = {} }) => {
  const products = Array.isArray(merch)
    ? merch.filter((item) => item && item.available !== false).slice(0, 5)
    : []
  const [selectedIndex, setSelectedIndex] = useState(0)

  const selected = products[selectedIndex] || products[0] || null
  const previewImg = selected ? assetUrl(selected.gambar_url, '/images/merch/photocard.webp') : null
  const chekiPrice = rupiah(config?.harga_cheki_per_member)
  const merchTitle = String(labels?.merch_title || '').trim() || 'Cheki & Merch'
  const merchCta = 'Buka Shop'
  const merchChekiDesc =
    String(labels?.merch_cheki_desc || '').trim() ||
    'Pilih member favoritmu dan pesan tiket cheki langsung melalui Shop.'

  return (
    <section
      id="shop"
      className="relative overflow-hidden border-t border-[var(--border-section)] bg-[var(--bg-canvas)] py-16 lg:py-24"
      aria-label="Cheki dan Merchandise Resmi"
    >
      <LinenArchBackdrop />

      <div className="ks-shell relative z-10">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-section)] pb-5">
          <h2 className="ks-zine-title">{merchTitle}</h2>
          <Link to="/shop" className="ks-zine-link">
            {merchCta} →
          </Link>
        </div>

        <div className="grid overflow-hidden rounded-[6px] border border-[var(--border-card)] bg-[var(--bg-surface)] lg:grid-cols-12">
          <div className="flex min-w-0 flex-col justify-between gap-5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-5 sm:p-7 lg:col-span-5 lg:border-b-0 lg:border-r">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[4px] bg-[var(--bg-canvas)]">
              {previewImg ? (
                <img
                  src={previewImg}
                  alt={selected?.nama || 'Merchandise resmi Kohi Sekai'}
                  width="800"
                  height="600"
                  loading="lazy"
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.onerror = null
                    e.currentTarget.src = '/images/merch/photocard.webp'
                  }}
                />
              ) : (
                <div className="flex h-full items-center justify-center p-6 text-center text-xs font-bold uppercase tracking-[0.1em] text-[var(--text-muted)]">
                  Foto merchandise belum tersedia
                </div>
              )}

              {selected?.kategori ? (
                <span className="absolute left-3 top-3 rounded-[4px] bg-[var(--bg-canvas)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--text-primary)]">
                  {selected.kategori}
                </span>
              ) : null}
            </div>

            {selected ? (
              <div>
                <h3 className="ks-zine-display line-clamp-2 h-[2.25em] text-2xl !leading-[1.08] text-[var(--text-primary)] sm:text-3xl">
                  {selected.nama}
                </h3>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--text-secondary)]">
                      Harga Item
                    </span>
                    <span className="ks-zine-display text-3xl tabular-nums text-[var(--text-primary)]">
                      {rupiah(selected.harga) || 'Cek di Shop'}
                    </span>
                  </div>
                  <Link to="/shop" className="ks-zine-btn ks-zine-btn-solid">
                    Pesan di Shop →
                  </Link>
                </div>
              </div>
            ) : (
              <div className="flex justify-end">
                <Link to="/shop" className="ks-zine-btn ks-zine-btn-solid">
                  Pesan di Shop →
                </Link>
              </div>
            )}
          </div>

          <div className="flex min-w-0 flex-col lg:col-span-7">
            <div className="flex items-center justify-between px-6 pb-2 pt-5 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
              <span>Merch List</span>
              <span>Price</span>
            </div>

            {products.length === 0 ? (
              <div className="px-6 py-10 text-sm text-[var(--text-secondary)]">
                Katalog merchandise belum tersedia di CMS.
              </div>
            ) : (
              <div className="flex-1 divide-y divide-[var(--border-subtle)] px-2">
                {products.map((item, idx) => {
                  const isActive = idx === selectedIndex
                  return (
                    <button
                      key={item.id || item.nama || idx}
                      type="button"
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => setSelectedIndex(idx)}
                      aria-pressed={isActive}
                      className={`flex min-h-[60px] w-full items-center justify-between gap-4 rounded-[4px] px-4 py-3.5 text-left transition-colors ${
                        isActive ? 'bg-[var(--bg-canvas)]' : 'hover:bg-[var(--bg-canvas)]'
                      }`}
                    >
                      <span className="min-w-0">
                        <span
                          className={`block truncate text-sm font-bold sm:text-base ${
                            isActive ? 'text-[var(--accent-text)]' : 'text-[var(--text-primary)]'
                          }`}
                        >
                          {item.nama}
                        </span>
                        <span className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                          {item.kategori || 'Official Merch'}
                        </span>
                      </span>
                      <span className="whitespace-nowrap text-sm font-bold tabular-nums text-[var(--text-primary)]">
                        {rupiah(item.harga) || 'Shop'}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 bg-[var(--bg-contrast-band)] px-5 py-5 text-[var(--text-on-dark)] sm:px-6">
              <div className="min-w-0">
                <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#E8944A]">
                  2-Shot Cheki per Member
                </span>
                <p className="mt-1 text-sm text-[var(--text-on-dark-muted)]">
                  {merchChekiDesc}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="ks-zine-display text-3xl tabular-nums text-[#F5E6D3]">
                  {chekiPrice || 'SHOP'}
                </span>
                <Link
                  to="/shop"
                  className="ks-zine-btn bg-[#E8944A] text-[#1A1512] hover:bg-[#DDA06A]"
                >
                  Pesan →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default KSMerchShowcase
