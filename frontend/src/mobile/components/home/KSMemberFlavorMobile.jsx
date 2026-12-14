import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { FaCoffee, FaLock } from 'react-icons/fa'
import { getAssetPath } from '../../../lib/pathUtils'
import { getMemberFlavor } from '../../../shared/memberFlavors'

const resolveImage = (url, fallback) => {
  const chosen = url && !String(url).includes('placeholder') ? url : fallback
  if (!chosen) return null
  return String(chosen).startsWith('http') ? chosen : getAssetPath(chosen)
}

export default function KSMemberFlavorMobile({ members = [], config = {}, labels = {} }) {
  const scrollRef = useRef(null)
  const [activeIndex, setActiveIndex] = useState(0)

  const displayMembers = members.filter((member) => member.member_id !== 'group').slice(0, 3)
  if (displayMembers.length === 0) return null

  const heading = config?.title || labels?.members_label || 'Tiga Rasa, Satu Panggung'

  const handleScroll = () => {
    const el = scrollRef.current
    if (!el) return
    const width = el.clientWidth * 0.8
    if (width > 0) {
      const idx = Math.round(el.scrollLeft / width)
      setActiveIndex(Math.max(0, Math.min(displayMembers.length - 1, idx)))
    }
  }

  const scrollToSlide = (idx) => {
    setActiveIndex(idx)
    const el = scrollRef.current
    if (!el) return
    const card = el.children[idx]
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
    }
  }

  return (
    <section className="relative overflow-hidden bg-[var(--bg-surface-alt)] py-12">
      <div className="mx-auto w-full max-w-md px-4">
        <h2
          className="font-display font-black tracking-[-0.02em] text-[var(--text-primary)]"
          style={{ fontSize: 'clamp(2.25rem, 10vw, 3.25rem)', lineHeight: 1.02 }}
        >
          {heading}
        </h2>
        <p className="mt-2 text-base leading-relaxed text-[var(--text-secondary)]">
          {config?.description || 'Geser untuk mengenal racikan kopi tiap member Kohi Sekai.'}
        </p>

        {/* Pill Member Quick Switcher */}
        <div className="mt-5 flex flex-wrap gap-2">
          {displayMembers.map((member, idx) => {
            const fl = getMemberFlavor(member, idx)
            const selected = idx === activeIndex
            const dotColor = member.color || fl.accent
            return (
              <button
                key={member.member_id || idx}
                type="button"
                onClick={() => scrollToSlide(idx)}
                className={`inline-flex min-h-[38px] items-center gap-2 rounded-full px-4 text-sm font-bold transition-colors ${
                  selected
                    ? 'bg-[var(--bg-contrast-band)] text-[var(--text-on-dark)] dark:bg-[var(--primary)] dark:text-[var(--on-primary)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-primary)] dark:bg-[var(--surface)]'
                }`}
              >
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: dotColor }} aria-hidden="true" />
                {member.nama_panggung || fl.memberName}
              </button>
            )
          })}
        </div>
      </div>

      {/* Horizontal Swipeable Cafe-Window Arches */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 scrollbar-hide"
      >
        {displayMembers.map((member, idx) => {
          const flavor = getMemberFlavor(member, idx)
          const accent = member.color || flavor.accent
          const imageUrl = resolveImage(member.image_url, flavor.fallbackImage)
          const memberName = member.nama_panggung || flavor.memberName

          return (
            <article
              key={member.member_id || idx}
              className="w-[82vw] max-w-[330px] shrink-0 snap-center rounded-t-[999px] rounded-b-[32px] bg-[var(--bg-surface)] p-3 shadow-[0_16px_38px_rgba(42,22,14,0.12)] dark:bg-[var(--surface)]"
            >
              <div className="aspect-[3/3.8] w-full overflow-hidden rounded-t-[999px] rounded-b-[24px] bg-[var(--bg-surface-alt)]">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={`${memberName} — ${flavor.drinkName}`}
                    width="600"
                    height="760"
                    loading="lazy"
                    className="h-full w-full object-cover object-top"
                    onError={(event) => {
                      event.currentTarget.onerror = null
                      event.currentTarget.src = getAssetPath(flavor.fallbackImage || '/images/members/placeholder.webp')
                    }}
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[var(--text-secondary)]">
                    <FaLock size={18} aria-hidden="true" />
                    <span className="text-sm font-semibold">Segera hadir</span>
                  </div>
                )}
              </div>

              <div className="px-3 pb-3 pt-4 text-center">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold text-[var(--on-primary)]"
                  style={{ backgroundColor: accent }}
                >
                  <FaCoffee className="text-[11px]" aria-hidden="true" />
                  {flavor.drinkName}
                </span>

                <h3 className="mt-2.5 font-display text-2xl font-bold text-[var(--text-primary)]">
                  {memberName}
                </h3>

                <p className="font-signature text-2xl text-[var(--text-secondary)]">
                  {memberName} · {flavor.japaneseName}
                </p>

                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {member.tagline || flavor.tastingNotes}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Link
                    to="/about"
                    className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-[var(--bg-surface-alt)] text-xs font-bold text-[var(--text-primary)] dark:bg-[var(--background)]"
                  >
                    Profil
                  </Link>
                  <Link
                    to="/shop"
                    className="inline-flex min-h-[40px] items-center justify-center rounded-full text-xs font-bold text-[var(--on-primary)]"
                    style={{ backgroundColor: accent }}
                  >
                    Cheki
                  </Link>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
