import { useMemo, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { FaqLedgerBackdrop } from './SectionBackdrops'

const KSFAQSection = ({ faqs = [], config = {}, labels = {} }) => {
  const reduceMotion = useReducedMotion()
  const [openId, setOpenId] = useState(null)

  const items = useMemo(() => {
    let rawList = []
    if (Array.isArray(faqs) && faqs.length > 0) {
      rawList = faqs
    } else if (config?.faq_items) {
      try {
        const parsed = typeof config.faq_items === 'string' ? JSON.parse(config.faq_items) : config.faq_items
        if (Array.isArray(parsed) && parsed.length > 0) rawList = parsed
      } catch {
        rawList = []
      }
    }

    return rawList
      .map((item, idx) => {
        const tanya = String(item.tanya || item.pertanyaan || item.q || '').trim()
        const jawab = String(item.jawab || item.jawaban || item.a || '').trim()
        if (!tanya || !jawab) return null
        return {
          id: item.id || `faq-${idx}`,
          tanya,
          jawab,
        }
      })
      .filter(Boolean)
  }, [faqs, config?.faq_items])

  const rawTitle = String(config?.faq_section?.title || labels?.faq_title || '').trim()
  const heading = !rawTitle || /^pertanyaan\s+umum$/i.test(rawTitle) ? 'FAQ' : rawTitle

  const rawDesc = String(config?.faq_section?.description || labels?.faq_desc || '').trim()
  const desc =
    !rawDesc || /^pertanyaan\s+yang\s+sering\s+diajukan$/i.test(rawDesc)
      ? 'Hal-hal yang paling sering ditanyakan seputar event, cheki, dan merch Kohi Sekai.'
      : rawDesc

  return (
    <section
      id="faq"
      className="relative overflow-hidden border-t border-[var(--border-section)] bg-[var(--bg-surface)] py-16 lg:py-24"
      aria-label="FAQ Kohi Sekai"
    >
      <FaqLedgerBackdrop />

      <div className="ks-shell relative z-10">
        <div className="mb-10 border-b border-[var(--border-section)] pb-5">
          <h2 className="ks-zine-title">{heading}</h2>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <p className="max-w-sm text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              {desc}
            </p>
          </div>

          <div className="lg:col-span-8">
            {items.length === 0 ? (
              <div className="rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-8 text-sm text-[var(--text-secondary)]">
                Belum ada pertanyaan yang ditambahkan.
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
                {items.map((faq) => {
                  const isOpen = openId === faq.id

                  return (
                    <div key={faq.id}>
                      <button
                        type="button"
                        onClick={() => setOpenId(isOpen ? null : faq.id)}
                        className="group flex min-h-[64px] w-full items-center justify-between gap-4 rounded-[2px] py-5 text-left focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-action)]"
                        aria-expanded={isOpen}
                      >
                        <span className="pr-2 text-base font-bold leading-snug text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-text)] sm:text-lg">
                          {faq.tanya}
                        </span>

                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] border transition-colors ${
                            isOpen
                              ? 'border-[var(--accent-action)] bg-[var(--accent-action)] text-[var(--on-primary)]'
                              : 'border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-primary)] group-hover:border-[var(--accent-action)]'
                          }`}
                          aria-hidden="true"
                        >
                          <span className="relative block h-3 w-3">
                            <span className="absolute left-0 top-1/2 h-[2px] w-3 -translate-y-1/2 bg-current" />
                            <span
                              className={`absolute left-1/2 top-0 h-3 w-[2px] -translate-x-1/2 bg-current transition-transform duration-200 ${
                                isOpen ? 'scale-y-0 opacity-0' : 'scale-y-100 opacity-100'
                              }`}
                            />
                          </span>
                        </span>
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen ? (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden"
                          >
                            <div className="pb-6 pr-2 sm:pr-12">
                              <p className="whitespace-pre-line text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                                {faq.jawab}
                              </p>
                            </div>
                          </motion.div>
                        ) : null}
                      </AnimatePresence>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default KSFAQSection
