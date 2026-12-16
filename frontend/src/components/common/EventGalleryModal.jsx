import { useEffect, useState } from 'react'
import { FaChevronLeft, FaChevronRight, FaTimes } from 'react-icons/fa'
import { eventTitle } from '../home-v2/homeUtils'
import { formatShortEventDate, getEventGalleryPhotos } from '../../shared/pastEventsUtils'

const EventGalleryModal = ({ event, initialIndex = 0, onClose }) => {
  const photos = getEventGalleryPhotos(event)
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.min(Math.max(0, initialIndex), Math.max(0, photos.length - 1))
  )

  useEffect(() => {
    setActiveIndex(Math.min(Math.max(0, initialIndex), Math.max(0, photos.length - 1)))
  }, [event?.id, initialIndex, photos.length])

  useEffect(() => {
    if (!event || photos.length === 0) return undefined
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.()
      else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev - 1 + photos.length) % photos.length)
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev + 1) % photos.length)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [event, photos.length, onClose])

  if (!event || photos.length === 0) return null

  const current = photos[activeIndex] || photos[0]
  const counterLabel = `${String(activeIndex + 1).padStart(2, '0')} / ${String(photos.length).padStart(2, '0')}`

  const handlePrev = () => setActiveIndex((prev) => (prev - 1 + photos.length) % photos.length)
  const handleNext = () => setActiveIndex((prev) => (prev + 1) % photos.length)

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col justify-between bg-[#14100D] p-3 text-[#F5E6D3] sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Galeri ${eventTitle(event)}`}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 border-b border-[#F4EFE6]/15 pb-3"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#E8944A]">
            <span className="tabular-nums">{formatShortEventDate(event)}</span>
            {event.lokasi ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate text-[#B0A599]">{event.lokasi}</span>
              </>
            ) : null}
          </div>
          <h3 className="ks-zine-display mt-1 truncate text-xl leading-none text-[#F5E6D3] sm:text-2xl">
            {eventTitle(event)}
          </h3>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span className="rounded-[2px] border border-[#F4EFE6]/20 bg-[#241E19] px-2.5 py-1 font-mono text-xs font-bold tabular-nums text-[#F5E6D3]">
            {counterLabel}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup galeri"
            className="flex h-11 w-11 items-center justify-center rounded-[4px] border border-[#F4EFE6]/25 bg-[#241E19] text-[#F5E6D3] transition-colors hover:border-[#E8944A] hover:bg-[#E8944A] hover:text-[#1A1512]"
          >
            <FaTimes size={14} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        onClick={(e) => e.stopPropagation()}
        className="relative mx-auto my-3 flex w-full max-w-5xl flex-1 items-center justify-center overflow-hidden rounded-[4px] border border-[#F4EFE6]/15 bg-[#1A1512]"
      >
        <img
          src={current.url}
          alt={`${eventTitle(event)} foto ${activeIndex + 1}`}
          className="max-h-[65vh] w-auto max-w-full select-none object-contain"
        />

        {photos.length > 1 ? (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Foto sebelumnya"
              className="absolute left-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-[4px] border border-[#F4EFE6]/25 bg-[#241E19] text-[#F5E6D3] transition-colors hover:border-[#E8944A] hover:bg-[#E8944A] hover:text-[#1A1512] sm:left-4"
            >
              <FaChevronLeft size={13} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Foto berikutnya"
              className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-[4px] border border-[#F4EFE6]/25 bg-[#241E19] text-[#F5E6D3] transition-colors hover:border-[#E8944A] hover:bg-[#E8944A] hover:text-[#1A1512] sm:right-4"
            >
              <FaChevronRight size={13} aria-hidden="true" />
            </button>
          </>
        ) : null}

        {current.credit ? (
          <div className="absolute bottom-3 left-3 rounded-[2px] border border-[#F4EFE6]/20 bg-[#14100D] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#C9B9A6]">
            Photo: {current.credit}
          </div>
        ) : null}
      </div>

      {photos.length > 1 ? (
        <div
          onClick={(e) => e.stopPropagation()}
          data-lenis-prevent
          className="mx-auto flex w-full max-w-5xl items-center gap-2 overflow-x-auto border-t border-[#F4EFE6]/15 pt-3"
        >
          {photos.map((photo, idx) => {
            const active = idx === activeIndex
            return (
              <button
                key={photo.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Lihat foto ${idx + 1}`}
                className={`aspect-[4/3] w-16 shrink-0 overflow-hidden rounded-[2px] border transition-colors sm:w-20 ${
                  active
                    ? 'border-[#E8944A] ring-2 ring-[#E8944A]'
                    : 'border-[#F4EFE6]/20 opacity-60 hover:opacity-100'
                }`}
              >
                <img src={photo.url} alt="" className="h-full w-full object-cover" />
              </button>
            )
          })}
        </div>
      ) : (
        <div className="h-2" />
      )}
    </div>
  )
}

export default EventGalleryModal
