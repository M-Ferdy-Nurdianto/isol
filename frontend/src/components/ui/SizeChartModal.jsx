import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { FaInfoCircle, FaRulerCombined, FaTimes } from 'react-icons/fa'
import { getAssetPath } from '../../lib/pathUtils'

const SIZE_CHART_DATA = [
  { size: 'S', width: '48 cm', length: '68 cm', sleeve: '20 cm' },
  { size: 'M', width: '50 cm', length: '70 cm', sleeve: '21 cm' },
  { size: 'L', width: '52 cm', length: '72 cm', sleeve: '22 cm' },
  { size: 'XL', width: '54 cm', length: '74 cm', sleeve: '23 cm' },
  { size: 'XXL', width: '56 cm', length: '76 cm', sleeve: '24 cm' },
  { size: '3XL', width: '58 cm', length: '78 cm', sleeve: '25 cm' },
]

const SizeChartModal = ({ isOpen, onClose, itemName = 'Apparel Kohi Sekai', sizeChartUrl = null }) => {
  const reduceMotion = useReducedMotion()
  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[80] flex items-center justify-center bg-[#14100D]/85 p-4"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-label="Panduan Ukuran"
      >
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0, scale: 0.96 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-lg overflow-hidden rounded-[6px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-5 text-[var(--text-primary)] sm:p-6"
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
            aria-label="Tutup"
          >
            <FaTimes size={12} aria-hidden="true" />
          </button>

          <div className="mb-4 flex items-center gap-3 pr-10">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] bg-[var(--bg-surface-alt)] text-[var(--accent-text)]">
              <FaRulerCombined size={15} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold uppercase tracking-[0.06em] text-[var(--text-primary)] sm:text-base">
                Size Chart
              </h3>
              <p className="truncate text-xs text-[var(--text-secondary)]">{itemName}</p>
            </div>
          </div>

          {sizeChartUrl ? (
            <div className="mb-5 overflow-hidden rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2">
              <img
                src={getAssetPath(sizeChartUrl)}
                alt={`Size Chart ${itemName}`}
                className="max-h-[65vh] w-full rounded-[2px] object-contain"
              />
            </div>
          ) : (
            <>
              <div className="mb-4 overflow-x-auto rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--text-secondary)]">
                      <th className="px-3 py-2.5 font-mono">Size</th>
                      <th className="px-3 py-2.5">Lebar Dada</th>
                      <th className="px-3 py-2.5">Panjang Baju</th>
                      <th className="px-3 py-2.5">Lengan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)] font-mono tabular-nums">
                    {SIZE_CHART_DATA.map((row) => (
                      <tr key={row.size} className="hover:bg-[var(--bg-surface)]">
                        <td className="px-3 py-2 font-bold text-[var(--accent-text)]">{row.size}</td>
                        <td className="px-3 py-2 text-[var(--text-primary)]">{row.width}</td>
                        <td className="px-3 py-2 text-[var(--text-primary)]">{row.length}</td>
                        <td className="px-3 py-2 text-[var(--text-secondary)]">{row.sleeve}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mb-5 flex items-start gap-2.5 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                <FaInfoCircle className="mt-0.5 shrink-0 text-xs text-[var(--accent-text)]" aria-hidden="true" />
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  Toleransi ukuran +/- 1-2 cm karena proses jahit konveksi. Bahan menggunakan katun combed / dryfit dengan stretch ringan.
                </p>
              </div>
            </>
          )}

          <button
            type="button"
            onClick={onClose}
            className="ks-zine-btn ks-zine-btn-solid w-full"
          >
            Tutup Panduan Ukuran
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}

export default SizeChartModal
