import { newsDate } from '../../../components/home-v2/homeUtils'

export default function MobileNews({ news = [] }) {
  const items = news.slice(0, 3)

  return (
    <section id="kabar" className="bg-[var(--bg-canvas)] px-5 py-16">
      <div className="border-b border-[var(--border-subtle)] pb-4">
        <h2 className="ks-title">Kabar</h2>
      </div>

      {items.length === 0 ? (
        <p className="mt-6 text-base text-[var(--text-secondary)]">Belum ada kabar terbaru di CMS.</p>
      ) : (
        <div>
          {items.map((item) => (
            <article key={item.id || item.slug} className="flex gap-4 border-b border-[var(--border-subtle)] py-5">
              {item.image_url ? (
                <img
                  src={item.image_url}
                  alt=""
                  width="220"
                  height="220"
                  loading="lazy"
                  className="h-[92px] w-[92px] shrink-0 rounded-[14px] object-cover"
                />
              ) : null}
              <div className="min-w-0">
                <p className="text-xs font-bold text-[var(--text-secondary)]">{newsDate(item.date) || 'Tanpa tanggal'}</p>
                <h3 className="mt-1 font-display text-lg font-black leading-snug tracking-[-0.02em] text-[var(--text-primary)]">
                  {item.title}
                </h3>
                {item.summary ? (
                  <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-[var(--text-secondary)]">{item.summary}</p>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
