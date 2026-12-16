import React, { useState, useRef, useEffect } from 'react'
import {
  FaCloudUploadAlt,
  FaUpload,
  FaTimes,
  FaSearchPlus,
  FaTrashAlt,
  FaCheckCircle,
  FaSpinner,
  FaImage
} from 'react-icons/fa'
import { compressImageToWebP } from '../../lib/imageCompression'

const ImageUploadDropzone = ({
  onImageChange,
  previewUrl,
  onRemove,
  label,
  emptyText,
  hint = 'Format didukung: JPG, PNG, WebP (Auto-kompres WebP)',
  compact = false,
  aspectRatio = 'aspect-square',
  disabled = false,
  className = ''
}) => {
  const [isDragging, setIsDragging] = useState(false)
  const [isZoomOpen, setIsZoomOpen] = useState(false)
  const [isCompressing, setIsCompressing] = useState(false)
  const fileInputRef = useRef(null)

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isZoomOpen) {
        setIsZoomOpen(false)
      }
    }
    if (isZoomOpen) {
      window.addEventListener('keydown', handleKeyDown)
    }
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isZoomOpen])

  const processFile = async (rawFile) => {
    if (!rawFile || !rawFile.type.startsWith('image/')) return
    setIsCompressing(true)
    try {
      const webpFile = await compressImageToWebP(rawFile, {
        maxDimension: 1600,
        quality: 0.85
      })
      const blobUrl = URL.createObjectURL(webpFile)
      if (onImageChange) {
        onImageChange(webpFile, blobUrl, rawFile)
      }
    } catch (err) {
      console.error('[ImageUploadDropzone] Compression failed:', err)
      const fallbackUrl = URL.createObjectURL(rawFile)
      if (onImageChange) {
        onImageChange(rawFile, fallbackUrl, rawFile)
      }
    } finally {
      setIsCompressing(false)
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDragEnter = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!disabled) setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDrop = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    if (disabled) return

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0]
      await processFile(droppedFile)
    }
  }

  const handleFileSelect = async (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const selected = e.target.files[0]
      await processFile(selected)
    }
  }

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label className="block font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--text-secondary)]">
          {label}
        </label>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        disabled={disabled}
        className="hidden"
      />

      {previewUrl ? (
        <div className="flex flex-wrap items-center gap-3.5 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] p-3">
          <button
            type="button"
            onDragOver={handleDragOver}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => setIsZoomOpen(true)}
            className={`group relative shrink-0 overflow-hidden rounded-[2px] border bg-[var(--bg-surface-alt)] transition-colors ${
              compact ? 'h-20 w-20' : 'h-24 w-24 sm:h-28 sm:w-28'
            } ${aspectRatio} ${
              isDragging
                ? 'border-[var(--accent-action)] ring-2 ring-[var(--accent-action)]'
                : 'border-[var(--border-card)] hover:border-[var(--accent-action)]'
            }`}
            title="Klik untuk melihat ukuran besar"
            aria-label="Perbesar pratinjau foto"
          >
            <img
              src={previewUrl}
              alt="Uploaded Preview"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />

            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#14100D]/75 text-[#FAF7F2] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
              <FaSearchPlus size={16} className="mb-1" aria-hidden="true" />
              <span className="font-mono text-[9px] font-bold uppercase tracking-wider">Perbesar</span>
            </div>

            {isDragging && (
              <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#14100D]/90 p-1 text-center text-[var(--accent-primary)]">
                <FaUpload size={18} className="mb-1" aria-hidden="true" />
                <span className="text-[10px] font-bold leading-tight">Lepas untuk timpa</span>
              </div>
            )}

            {isCompressing && (
              <div className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#14100D]/85 text-[var(--accent-primary)]">
                <FaSpinner size={18} className="mb-1 animate-spin" aria-hidden="true" />
                <span className="text-[9px] font-bold">Mengompres...</span>
              </div>
            )}
          </button>

          <div className="min-w-[160px] flex-1 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--success)]">
              <FaCheckCircle size={12} aria-hidden="true" />
              <span>Bukti terpasang (WebP)</span>
            </div>

            <p className="text-[11px] leading-snug text-[var(--text-secondary)]">
              Klik gambar untuk memperbesar atau seret file baru ke kotak untuk mengganti.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={disabled || isCompressing}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-action)] hover:text-[var(--accent-text)] disabled:opacity-50"
              >
                <FaUpload size={10} aria-hidden="true" />
                <span>Ganti Foto</span>
              </button>

              {onRemove && (
                <button
                  type="button"
                  onClick={onRemove}
                  disabled={disabled || isCompressing}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[4px] border border-[var(--danger)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-bold text-[var(--danger)] transition-colors hover:bg-[var(--danger)] hover:text-[#FAF7F2] disabled:opacity-50"
                >
                  <FaTrashAlt size={10} aria-hidden="true" />
                  <span>Hapus</span>
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onDragOver={handleDragOver}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          disabled={disabled || isCompressing}
          onClick={() => !disabled && !isCompressing && fileInputRef.current?.click()}
          className={`group flex w-full flex-col items-center justify-center gap-2.5 rounded-[4px] border border-dashed p-5 text-center transition-colors ${
            isDragging
              ? 'border-[var(--accent-action)] bg-[var(--bg-surface-alt)]'
              : 'border-[var(--border-strong)] bg-[var(--bg-canvas)] hover:border-[var(--accent-action)] hover:bg-[var(--bg-surface-alt)]'
          } ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] text-[var(--accent-text)] transition-colors group-hover:border-[var(--accent-action)]">
            {isCompressing ? (
              <FaSpinner size={16} className="animate-spin" aria-hidden="true" />
            ) : isDragging ? (
              <FaUpload size={16} aria-hidden="true" />
            ) : (
              <FaCloudUploadAlt size={18} aria-hidden="true" />
            )}
          </div>

          <div>
            <p className="text-xs font-bold text-[var(--text-primary)]">
              {isCompressing
                ? 'Mengompres gambar ke WebP...'
                : isDragging
                ? 'Lepas foto di sini untuk upload'
                : (emptyText || 'Drag & drop foto ke sini, atau klik untuk pilih')}
            </p>
            {hint && (
              <p className="mt-1 text-[11px] font-medium text-[var(--text-secondary)]">
                {hint}
              </p>
            )}
          </div>
        </button>
      )}

      {isZoomOpen && previewUrl && (
        <div
          onClick={() => setIsZoomOpen(false)}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#14100D]/90 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="mb-3 flex w-full max-w-4xl items-center justify-between px-1 text-[#F4EFE6]"
          >
            <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[#C9B9A6]">
              <FaImage className="text-[var(--accent-primary)]" aria-hidden="true" />
              <span>Pratinjau Foto Penuh</span>
            </div>
            <button
              type="button"
              onClick={() => setIsZoomOpen(false)}
              className="flex h-11 w-11 items-center justify-center rounded-[4px] border border-[#F4EFE6]/25 bg-[#241E19] text-[#F4EFE6] transition-colors hover:border-[var(--accent-primary)]"
              aria-label="Tutup pratinjau"
            >
              <FaTimes size={15} aria-hidden="true" />
            </button>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[82vh] max-w-4xl items-center justify-center overflow-hidden rounded-[4px] border border-[#F4EFE6]/20 bg-[#1A1512] p-2"
          >
            <img
              src={previewUrl}
              alt="Tampilan Besar"
              className="max-h-[78vh] max-w-full select-none rounded-[2px] object-contain"
            />
          </div>

          <p className="mt-3 select-none font-mono text-xs text-[#C9B9A6]">
            Klik area luar atau tekan ESC untuk menutup
          </p>
        </div>
      )}
    </div>
  )
}

export default ImageUploadDropzone

