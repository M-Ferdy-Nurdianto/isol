import { useCallback, useEffect, useRef, useState } from 'react'
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa'
import { Link } from 'react-router-dom'
import { assetUrl } from '../home-v2/homeUtils'
import { getMemberVisual } from '../../shared/memberFlavors'
import { MembersRibbonBackdrop } from './SectionBackdrops'

const KSMemberPreview = ({ members = [], config = {}, labels = {} }) => {
  const railRef = useRef(null)
  const dragRef = useRef({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    distance: 0,
    preventClick: false,
  })
  const [isDragging, setIsDragging] = useState(false)
  const [scrollState, setScrollState] = useState({ start: true, end: false, index: 0 })

  const displayMembers = Array.isArray(members)
    ? members.filter((member) => member.member_id !== 'group')
    : []

  const getCardStep = useCallback(() => {
    const node = railRef.current
    if (!node) return 280
    const firstCard = node.querySelector('[data-member-card]')
    const styles = window.getComputedStyle(node)
    const gap = parseFloat(styles.columnGap || styles.gap || '18') || 18
    if (firstCard) {
      return firstCard.getBoundingClientRect().width + gap
    }
    return Math.max(240, Math.round(node.clientWidth * 0.76))
  }, [])

  const updateScrollState = useCallback(() => {
    const node = railRef.current
    if (!node) return
    const max = Math.max(0, node.scrollWidth - node.clientWidth)
    const hasOverflow = max > 4
    const step = getCardStep()
    const rawIndex = step > 0 ? Math.round(node.scrollLeft / step) : 0
    const clampedIndex = Math.min(Math.max(0, rawIndex), Math.max(0, displayMembers.length - 1))

    setScrollState({
      start: node.scrollLeft <= 4,
      end: !hasOverflow || node.scrollLeft >= max - 4,
      index: clampedIndex,
    })
  }, [displayMembers.length, getCardStep])

  useEffect(() => {
    updateScrollState()
    const node = railRef.current
    if (!node) return undefined

    node.addEventListener('scroll', updateScrollState, { passive: true })
    window.addEventListener('resize', updateScrollState)

    let ro
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateScrollState)
      ro.observe(node)
    }

    return () => {
      node.removeEventListener('scroll', updateScrollState)
      window.removeEventListener('resize', updateScrollState)
      ro?.disconnect()
    }
  }, [updateScrollState, displayMembers.length])

  useEffect(() => {
    const handleMouseMove = (e) => {
      const drag = dragRef.current
      const node = railRef.current
      if (!drag.active || !node) return
      const dx = e.clientX - drag.startX
      drag.distance = Math.max(drag.distance, Math.abs(dx))
      if (drag.distance > 6) {
        drag.preventClick = true
        setIsDragging(true)
      }
      node.scrollLeft = drag.startScrollLeft - dx
    }

    const handleMouseUp = () => {
      const drag = dragRef.current
      if (!drag.active) return
      drag.active = false
      setIsDragging(false)
      window.setTimeout(() => {
        dragRef.current.preventClick = false
        dragRef.current.distance = 0
      }, 0)
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
    window.addEventListener('blur', handleMouseUp)
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
      window.removeEventListener('blur', handleMouseUp)
    }
  }, [])

  if (displayMembers.length === 0) return null

  const rawHeading = String(labels?.members_title || config?.members_title || labels?.members_label || '')
    .replace(/\n+/g, ' ')
    .trim()
  const heading =
    !rawHeading || /^tiga\s+rasa\s+kopi$/i.test(rawHeading) ? 'Members' : rawHeading
  const ctaAllLabel = 'Semua Member'

  const handleMouseDown = (e) => {
    if (e.button !== 0 || !railRef.current || window.innerWidth >= 768) return
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: railRef.current.scrollLeft,
      distance: 0,
      preventClick: false,
    }
  }

  const slideBy = (direction) => {
    const node = railRef.current
    if (!node) return
    node.scrollBy({ left: direction * getCardStep(), behavior: 'smooth' })
  }

  return (
    <section
      id="tiga-rasa"
      className="relative overflow-hidden border-t border-[var(--border-section)] bg-[var(--bg-canvas)] py-16 lg:py-24"
      aria-label="Profil Member Kohi Sekai"
    >
      <MembersRibbonBackdrop />

      <div className="ks-shell relative z-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-section)] pb-5 md:mb-10">
          <h2 className="ks-zine-title">{heading}</h2>
          <Link to="/about" className="ks-zine-link">
            {ctaAllLabel} →
          </Link>
        </div>

        {displayMembers.length > 1 ? (
          <div className="mb-4 flex items-center justify-between gap-3 md:hidden">
            <span className="font-mono text-xs font-semibold tabular-nums tracking-[0.12em] text-[var(--text-secondary)]">
              {String(scrollState.index + 1).padStart(2, '0')} / {String(displayMembers.length).padStart(2, '0')}
            </span>
            <div className="flex items-center gap-2" role="group" aria-label="Navigasi geser member">
              <button
                type="button"
                onClick={() => slideBy(-1)}
                disabled={scrollState.start}
                aria-label="Member sebelumnya"
                className="flex h-11 w-11 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-action)] hover:bg-[var(--accent-action)] hover:text-[var(--on-primary)] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <FaArrowLeft size={14} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => slideBy(1)}
                disabled={scrollState.end}
                aria-label="Member berikutnya"
                className="flex h-11 w-11 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-action)] hover:bg-[var(--accent-action)] hover:text-[var(--on-primary)] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <FaArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : null}

        <div
          ref={railRef}
          onMouseDown={handleMouseDown}
          onDragStart={(e) => e.preventDefault()}
          style={{ touchAction: 'pan-x pan-y' }}
          className={`ks-rail ks-member-rail ${
            isDragging ? 'is-dragging cursor-grabbing' : 'cursor-grab md:cursor-auto'
          }`}
          data-lenis-prevent
        >
          {displayMembers.map((member, index) => {
            const visual = getMemberVisual(member, index)
            const photo = assetUrl(member.image_url, visual.fallbackImage)
            const stageName = member.nama_panggung || member.name || visual.memberName

            return (
              <Link
                key={member.member_id || stageName || index}
                data-member-card
                to="/about"
                draggable={false}
                onClick={(e) => {
                  if (dragRef.current.preventClick || dragRef.current.distance > 6) {
                    e.preventDefault()
                    e.stopPropagation()
                  }
                }}
                className="group block w-[74vw] max-w-[300px] shrink-0 md:w-auto md:max-w-none"
                aria-label={`${stageName} - ${visual.drinkName}`}
              >
                <span
                  className="block h-1 w-full"
                  style={{ backgroundColor: visual.color }}
                  aria-hidden="true"
                />

                <div className="aspect-[3/4] overflow-hidden bg-[var(--bg-surface)]">
                  <img
                    src={photo}
                    alt={`${stageName}, ${visual.drinkName}`}
                    width="600"
                    height="800"
                    loading="eager"
                    decoding="async"
                    draggable={false}
                    className="h-full w-full object-cover object-[center_18%] transition-transform duration-500 group-hover:scale-[1.03]"
                    onError={(e) => {
                      e.currentTarget.onerror = null
                      e.currentTarget.src = visual.fallbackImage
                    }}
                  />
                </div>

                <div className="pt-4">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                    {visual.drinkName}
                  </p>
                  <h3 className="ks-zine-display mt-1 text-4xl leading-none text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-text)] sm:text-5xl">
                    {stageName}
                  </h3>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default KSMemberPreview
