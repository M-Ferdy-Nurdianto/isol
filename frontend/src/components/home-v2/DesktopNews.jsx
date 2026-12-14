import { motion, useReducedMotion } from 'motion/react'
import { newsDate } from './homeUtils'

export default function DesktopNews({ news = [] }) {
  const reduceMotion = useReducedMotion()
  const items = news.slice(0, 3)

  return (
    <section id="kabar" className="relative bg-transparent py-20 lg:py-28">
      <div className="ks-shell">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[var(--border-subtle)] pb-6">
          <h2 className="ks-title">Kabar</h2>
          <p className="max-w-sm text-sm font-semibold text-[var(--text-secondary)]">
            Rilis, jadwal, dan pengumuman resmi dari Kohi Sekai.
          </p>
        </div>

        {items.length === 0 ? (
          <p className="ks-body mt-8 text-[var(--text-secondary)]">Belum ada kabar terbaru di CMS.</p>
        ) : (
          <div>
            {items.map((item, index) => {
              const date = newsDate(item.date)
              return (
                <motion.article
                  key={item.id || item.slug || index}
                  initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                  whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.5, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  className="grid gap-5 border-b border-[var(--border-subtle)] py-7 sm:grid-cols-[160px_220px_1fr] sm:items-start sm:gap-8 lg:grid-cols-[200px_280px_1fr]"
                >
                  <p className="text-sm font-bold text-[var(--text-secondary)]">{date || 'Tanpa tanggal'}</p>

                  <div className="overflow-hidden rounded-[18px] bg-[var(--bg-surface-alt)]">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt=""
                        width="560"
                        height="360"
                        loading="lazy"
                        className="aspect-[16/10] w-full object-cover"
                      />
                    ) : (
                      <div className="aspect-[16/10] w-full" aria-hidden="true" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-display text-xl font-black leading-snug tracking-[-0.02em] text-[var(--text-primary)] sm:text-2xl">
                      {item.title}
                    </h3>
                    {item.summary ? (
                      <p className="mt-2 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)]">
                        {item.summary}
                      </p>
                    ) : null}
                  </div>
                </motion.article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
