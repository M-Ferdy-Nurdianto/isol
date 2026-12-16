import { useState } from 'react'
import { FaCopy, FaCheck, FaDownload, FaQrcode, FaSearchPlus, FaTimes } from 'react-icons/fa'
import { QrisDynamicCode } from '../ui/QrisDynamicCode'
import ImageUploadDropzone from '../ui/ImageUploadDropzone'
import { downloadQrisPng } from '../../utils/qris'
import { getAssetPath } from '../../lib/pathUtils'

export const CheckoutPaymentSection = ({
  enableTf,
  enableQris,
  paymentMethod,
  onSelectPaymentMethod,
  bankName,
  rekeningNumber,
  rekeningName,
  copiedRekening,
  onCopyRekening,
  qrisImageUrl,
  qrisPayload,
  qrisMerchantName,
  qrisMode,
  amount,
  proofPreview,
  onProofChange,
  onProofRemove,
  proofLabel = 'Unggah Bukti Pembayaran',
  proofRequired = false,
  proofEmptyText = 'Drag & drop foto bukti ke sini, atau klik untuk pilih',
  proofHint = 'Format didukung: JPG, PNG, WebP (Auto-kompres WebP)',
  disabled = false,
  disabledMessage = '',
  showQrisModal,
  setShowQrisModal,
}) => {
  const [downloadingQris, setDownloadingQris] = useState(false)
  const hasQris = Boolean(qrisPayload || qrisImageUrl)
  const showDynamicQris = qrisMode === 'dynamic' && Boolean(qrisPayload)
  const resolvedFallbackUrl = qrisImageUrl ? getAssetPath(qrisImageUrl) : ''

  const handleDownloadQris = async () => {
    try {
      setDownloadingQris(true)
      await downloadQrisPng(qrisPayload, {
        mode: showDynamicQris ? 'dynamic' : 'static',
        amount,
        merchantName: qrisMerchantName,
        fallbackImageUrl: resolvedFallbackUrl,
        filename: `QRIS-Kohi-Sekai-${amount}.png`,
      })
    } catch {
      if (resolvedFallbackUrl) window.open(resolvedFallbackUrl, '_blank', 'noopener,noreferrer')
    } finally {
      setDownloadingQris(false)
    }
  }

  return (
    <div className="space-y-4">
      {disabled && disabledMessage ? (
        <div className="rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-center font-mono text-[11px] font-semibold text-[var(--accent-text)]">
          {disabledMessage}
        </div>
      ) : null}

      <div className={disabled ? 'pointer-events-none select-none space-y-4 opacity-75' : 'space-y-4'}>
        {enableTf && enableQris && (
          <div className="grid grid-cols-2 gap-2" role="tablist" aria-label="Metode pembayaran">
            <button
              type="button"
              role="tab"
              aria-selected={paymentMethod === 'tf'}
              onClick={() => onSelectPaymentMethod('tf')}
              className={`min-h-[44px] rounded-[4px] border px-3 font-mono text-xs font-bold uppercase tracking-[0.06em] transition-colors ${
                paymentMethod === 'tf'
                  ? 'border-[var(--accent-action)] bg-[var(--accent-action)] text-[var(--on-primary)]'
                  : 'border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              }`}
            >
              Transfer Bank
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={paymentMethod === 'qris'}
              onClick={() => onSelectPaymentMethod('qris')}
              className={`min-h-[44px] rounded-[4px] border px-3 font-mono text-xs font-bold uppercase tracking-[0.06em] transition-colors ${
                paymentMethod === 'qris'
                  ? 'border-[var(--accent-action)] bg-[var(--accent-action)] text-[var(--on-primary)]'
                  : 'border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              }`}
            >
              Scan QRIS
            </button>
          </div>
        )}

        {paymentMethod === 'tf' && enableTf && (
          <div className="flex items-center justify-between gap-3 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] p-4">
            <div className="min-w-0">
              <span className="block font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--text-secondary)]">
                Bank {bankName}
              </span>
              <span className="mt-1 block break-all font-mono text-lg font-extrabold tracking-[0.06em] tabular-nums text-[var(--text-primary)] sm:text-xl">
                {rekeningNumber}
              </span>
              <span className="mt-0.5 block text-xs text-[var(--text-secondary)]">
                a.n. <strong className="font-bold text-[var(--text-primary)]">{rekeningName}</strong>
              </span>
            </div>

            <button
              type="button"
              onClick={onCopyRekening}
              className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] px-3.5 text-xs font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-action)] hover:text-[var(--accent-text)]"
            >
              {copiedRekening ? (
                <FaCheck size={11} className="text-[var(--success)]" aria-hidden="true" />
              ) : (
                <FaCopy size={11} className="text-[var(--accent-text)]" aria-hidden="true" />
              )}
              <span>{copiedRekening ? 'Tersalin' : 'Salin'}</span>
            </button>
          </div>
        )}

        {paymentMethod === 'qris' && enableQris && (
          <div className="flex flex-col items-center space-y-3 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] p-4 text-center">
            {hasQris ? (
              <>
                <button
                  type="button"
                  onClick={() => setShowQrisModal(true)}
                  className="cursor-zoom-in rounded-[4px] border border-[var(--border-card)] bg-[#FFFFFF] p-1.5 transition-colors hover:border-[var(--accent-action)]"
                  title="Klik untuk memperbesar QRIS"
                  aria-label="Perbesar QRIS"
                >
                  {showDynamicQris ? (
                    <QrisDynamicCode payload={qrisPayload} amount={amount} size={160} />
                  ) : qrisPayload ? (
                    <QrisDynamicCode payload={qrisPayload} mode="static" size={160} />
                  ) : (
                    <img
                      src={resolvedFallbackUrl}
                      alt="QRIS Statis"
                      className="h-40 w-40 bg-[#FFFFFF] object-contain"
                    />
                  )}
                </button>

                {qrisMerchantName ? (
                  <p className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-[var(--text-primary)]">
                    {qrisMerchantName}
                  </p>
                ) : null}

                {!showDynamicQris && (
                  <div className="w-full rounded-[4px] border border-[var(--warning)] bg-[var(--bg-surface)] p-3 text-left">
                    <p className="text-xs font-semibold leading-relaxed text-[var(--text-primary)]">
                      <span className="font-mono font-bold uppercase text-[var(--warning)]">QRIS Statis:</span>{' '}
                      masukkan nominal tepat{' '}
                      <strong className="font-mono tabular-nums">
                        Rp {Number(amount || 0).toLocaleString('id-ID')}
                      </strong>{' '}
                      secara manual di aplikasi pembayaranmu.
                    </p>
                  </div>
                )}

                <div className="grid w-full grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setShowQrisModal(true)}
                    className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] px-3 text-xs font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-action)]"
                  >
                    <FaSearchPlus size={11} aria-hidden="true" />
                    <span>Perbesar</span>
                  </button>
                  <button
                    type="button"
                    disabled={downloadingQris}
                    onClick={handleDownloadQris}
                    className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-[4px] bg-[var(--accent-action)] px-3 text-xs font-bold text-[var(--on-primary)] transition-colors hover:bg-[var(--accent-primary-hover)] disabled:opacity-50"
                  >
                    <FaDownload size={11} aria-hidden="true" />
                    <span>{downloadingQris ? 'Mengunduh...' : 'Download QRIS'}</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center py-4 text-[var(--text-secondary)]">
                <div className="flex h-32 w-32 flex-col items-center justify-center rounded-[4px] border border-dashed border-[var(--border-card)] bg-[var(--bg-surface)]">
                  <FaQrcode size={36} aria-hidden="true" />
                  <span className="mt-2 font-mono text-[10px] font-bold uppercase">QRIS Belum Aktif</span>
                </div>
                <p className="mt-2 text-xs text-[var(--text-secondary)]">
                  QRIS belum dikonfigurasi oleh admin.
                </p>
              </div>
            )}
          </div>
        )}

        <div className="space-y-1.5">
          <ImageUploadDropzone
            label={
              proofRequired ? (
                <>
                  {proofLabel} <span className="text-[var(--danger)]">*</span>
                </>
              ) : (
                proofLabel
              )
            }
            previewUrl={proofPreview}
            emptyText={proofEmptyText}
            hint={proofHint}
            onImageChange={onProofChange}
            onRemove={onProofRemove}
            compact
            disabled={disabled}
          />
        </div>
      </div>

      {showQrisModal && hasQris && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14100D]/90 p-4"
          onClick={() => setShowQrisModal(false)}
        >
          <div
            className="w-full max-w-md space-y-4 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <div>
                <h3 className="font-display text-xl font-extrabold uppercase tracking-wide text-[var(--text-primary)]">
                  Scan QRIS {showDynamicQris ? 'Dinamis' : 'Statis'}
                </h3>
                {qrisMerchantName ? (
                  <p className="text-xs text-[var(--text-secondary)]">{qrisMerchantName}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => setShowQrisModal(false)}
                className="flex h-11 w-11 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                aria-label="Tutup QRIS"
              >
                <FaTimes size={13} aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[#FFFFFF] p-3">
              {showDynamicQris ? (
                <QrisDynamicCode payload={qrisPayload} amount={amount} size={260} />
              ) : qrisPayload ? (
                <QrisDynamicCode payload={qrisPayload} mode="static" size={260} />
              ) : (
                <img
                  src={resolvedFallbackUrl}
                  alt="QRIS Statis"
                  className="max-h-[55vh] w-auto object-contain"
                />
              )}
            </div>

            {!showDynamicQris && (
              <div className="rounded-[4px] border border-[var(--warning)] bg-[var(--bg-canvas)] p-3">
                <p className="text-xs font-semibold leading-relaxed text-[var(--text-primary)]">
                  <span className="font-mono font-bold uppercase text-[var(--warning)]">QRIS Statis:</span>{' '}
                  masukkan nominal tepat{' '}
                  <strong className="font-mono tabular-nums">
                    Rp {Number(amount || 0).toLocaleString('id-ID')}
                  </strong>{' '}
                  secara manual di aplikasi pembayaranmu.
                </p>
              </div>
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowQrisModal(false)}
                className="min-h-[44px] flex-1 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] font-mono text-xs font-bold uppercase text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                Tutup
              </button>
              <button
                type="button"
                disabled={downloadingQris}
                onClick={handleDownloadQris}
                className="flex min-h-[44px] flex-[2] items-center justify-center gap-2 rounded-[4px] bg-[var(--accent-action)] font-mono text-xs font-bold uppercase text-[var(--on-primary)] transition-colors hover:bg-[var(--accent-primary-hover)] disabled:opacity-50"
              >
                <FaDownload size={12} aria-hidden="true" />
                <span>{downloadingQris ? 'Mengunduh...' : 'Download QRIS'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
