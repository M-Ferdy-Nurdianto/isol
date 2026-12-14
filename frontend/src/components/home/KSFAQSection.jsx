import { useState, useMemo } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { useNavigate } from 'react-router-dom'
import { FaChevronDown, FaShoppingBag } from 'react-icons/fa'

const detectCategory = (q = '', a = '') => {
  const text = `${q} ${a}`.toLowerCase()
  if (text.includes('cheki') || text.includes('polaroid') || text.includes('2-shot')) {
    return { id: 'cheki', label: '2-Shot Cheki' }
  }
  if (text.includes('merch') || text.includes('kaos') || text.includes('t-shirt') || text.includes('lightstick') || text.includes('photocard') || text.includes('standee')) {
    return { id: 'merch', label: 'Merchandise' }
  }
  if (text.includes('tiket') || text.includes('ots') || text.includes('beli') || text.includes('checkout') || text.includes('harga')) {
    return { id: 'tiket', label: 'Tiket & OTS' }
  }
  if (text.includes('fanbase') || text.includes('komunitas') || text.includes('akun') || text.includes('fan id')) {
    return { id: 'fanbase', label: 'Fanbase' }
  }
  if (text.includes('event') || text.includes('kota') || text.includes('jakarta') || text.includes('konser') || text.includes('jadwal')) {
    return { id: 'event', label: 'Tour & Event' }
  }
  return { id: 'umum', label: 'Info Official' }
}

const KSFAQSection = ({ faqs = [], config = {}, labels = {} }) => {
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()
  const [openId, setOpenId] = useState(null)
  const [activeFilter, setActiveFilter] = useState('all')

  const normalizedFaqs = useMemo(() => {
    let rawList = []
    if (Array.isArray(faqs) && faqs.length > 0) {
      rawList = faqs
    } else if (config?.faq_items) {
      try {
        const parsed = typeof config.faq_items === 'string' ? JSON.parse(config.faq_items) : config.faq_items
        if (Array.isArray(parsed) && parsed.length > 0) rawList = parsed
      } catch (e) {
        rawList = []
      }
    }

    return rawList.map((item, idx) => {
      const q = item.tanya || item.pertanyaan || item.q || ''
      const a = item.jawab || item.jawaban || item.a || ''
      return {
        id: item.id || `faq-${idx}`,
        tanya: q,
        jawab: a,
        category: detectCategory(q, a),
      }
    })
  }, [faqs, config])

  const filteredFaqs = useMemo(() => {
    if (activeFilter === 'all') return normalizedFaqs
    return normalizedFaqs.filter((item) => item.category.id === activeFilter)
  }, [normalizedFaqs, activeFilter])

  const filterOptions = [
    { id: 'all', label: 'Semua' },
    { id: 'tiket', label: 'Tiket' },
    { id: 'cheki', label: 'Cheki' },
    { id: 'merch', label: 'Merch' },
    { id: 'fanbase', label: 'Fanbase' },
    { id: 'event', label: 'Events' },
  ]

  return (
    <section className="relative overflow-hidden bg-[var(--bg-surface-alt)] py-16 lg:py-24">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Header & Pill Filters */}
          <div className="lg:col-span-4">
            <h2
              className="font-display font-black tracking-[-0.02em] text-[var(--text-primary)]"
              style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', lineHeight: 1.02 }}
            >
              {labels?.faq_title || 'Pertanyaan Umum'}
            </h2>
            {labels?.faq_desc && (
              <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
                {labels.faq_desc}
              </p>
            )}

            <div className="mt-6 flex flex-wrap gap-2">
              {filterOptions.map((filter) => {
                const isActive = activeFilter === filter.id
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setActiveFilter(filter.id)}
                    className={`min-h-[40px] rounded-full px-4 text-sm font-bold transition-colors ${
                      isActive
                        ? 'bg-[var(--bg-contrast-band)] text-[var(--text-on-dark)] shadow-[0_6px_16px_rgba(42,22,14,0.16)] dark:bg-[var(--primary)] dark:text-[var(--on-primary)]'
                        : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] dark:bg-[var(--surface)]'
                    }`}
                  >
                    {filter.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Right Rounded Cafe Cards */}
          <div className="space-y-4 lg:col-span-8">
            {filteredFaqs.length === 0 ? (
              <div className="rounded-[28px] bg-[var(--bg-surface)] p-8 text-center text-base text-[var(--text-secondary)] shadow-[0_10px_28px_rgba(42,22,14,0.08)] dark:bg-[var(--surface)]">
                Belum ada pertanyaan di kategori ini.
              </div>
            ) : (
              filteredFaqs.map((faq) => {
                const isOpen = openId === faq.id
                return (
                  <div
                    key={faq.id}
                    className={`overflow-hidden rounded-[28px] bg-[var(--bg-surface)] transition-shadow duration-200 dark:bg-[var(--surface)] ${
                      isOpen
                        ? 'shadow-[0_16px_36px_rgba(42,22,14,0.14)]'
                        : 'shadow-[0_8px_22px_rgba(42,22,14,0.07)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenId(isOpen ? null : faq.id)}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                      aria-expanded={isOpen}
                    >
                      <div className="min-w-0">
                        <span className="inline-block rounded-full bg-[var(--bg-surface-alt)] px-3 py-0.5 text-xs font-bold text-[var(--accent-primary)] dark:bg-[var(--background)]">
                          {faq.category.label}
                        </span>
                        <span className="mt-2 block font-display text-lg font-bold leading-snug text-[var(--text-primary)] sm:text-xl">
                          {faq.tanya}
                        </span>
                      </div>
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors ${
                          isOpen
                            ? 'bg-[var(--accent-primary)] text-[var(--on-primary)]'
                            : 'bg-[var(--bg-surface-alt)] text-[var(--text-primary)] dark:bg-[var(--background)]'
                        }`}
                      >
                        <FaChevronDown
                          className={`text-xs transition-transform ${isOpen ? 'rotate-180' : ''}`}
                          aria-hidden="true"
                        />
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: reduceMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="px-6 pb-6 pt-1">
                            <p className="whitespace-pre-line text-base leading-relaxed text-[var(--text-secondary)]">
                              {faq.jawab}
                            </p>

                            {(faq.category.id === 'cheki' || faq.category.id === 'merch' || faq.category.id === 'tiket') && (
                              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-[var(--bg-surface-alt)] px-5 py-3.5 dark:bg-[var(--background)]">
                                <span className="text-sm font-medium text-[var(--text-secondary)]">
                                  Siap memesan tiket atau merchandise resmi?
                                </span>
                                <button
                                  type="button"
                                  onClick={() => navigate('/shop')}
                                  className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[var(--accent-primary)] px-5 text-sm font-bold text-[var(--on-primary)]"
                                >
                                  <FaShoppingBag className="text-xs" aria-hidden="true" />
                                  Buka Shop
                                </button>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default KSFAQSection
