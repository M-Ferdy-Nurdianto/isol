import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { assetUrl } from '../../../components/home-v2/homeUtils'
import { getMemberVisual } from '../../../shared/memberFlavors'

function buttonStyle(flavor) {
  if (flavor.key === 'affogato') return { backgroundColor: flavor.color, color: '#FFFBF7' }
  return { backgroundColor: 'var(--text-primary)', color: 'var(--text-on-dark)' }
}

export default function MobileFlavors({ members = [] }) {
  const list = members.slice(0, 3)
  const railRef = useRef(null)
  const [active, setActive] = useState(0)

  if (list.length === 0) return null

  const goTo = (index) => {
    const node = railRef.current
    if (!node) return
    node.scrollTo({ left: index * node.clientWidth, behavior: 'smooth' })
  }

  const handleScroll = () => {
    const node = railRef.current
    if (!node) return
    const next = Math.round(node.scrollLeft / node.clientWidth)
    setActive((current) => (current === next ? current : next))
  }

  const activeColor = getMemberVisual(list[active] || list[0], active).color

  return (
    <section id="tiga-rasa" className="overflow-hidden bg-[var(--bg-canvas)] pt-16">
      <div className="flex items-end justify-between gap-4 px-5 pb-5">
        <h2 className="ks-title">Tiga Rasa</h2>
        <p className="pb-1 text-xs font-bold uppercase tracking-[0.12em] text-[var(--text-secondary)]">Geser</p>
      </div>

      <div
        ref={railRef}
        onScroll={handleScroll}
        className="hide-scrollbar flex snap-x snap-mandatory overflow-x-auto"
        data-lenis-prevent
      >
        {list.map((member, index) => {
          const flavor = getMemberVisual(member, index)
          const photo = assetUrl(member.image_url, flavor.fallbackImage)
          const buttons = buttonStyle(flavor)

          return (
            <article
              key={member.member_id || index}
              className="w-full shrink-0 snap-center"
              style={{ backgroundColor: flavor.color, color: flavor.ink }}
            >
              <div className="relative h-[48svh] min-h-[320px] overflow-hidden">
                <img
                  src={photo}
                  alt={`${member.nama_panggung || flavor.memberName}, ${flavor.flavor}`}
                  width="720"
                  height="960"
                  loading={index === 0 ? 'eager' : 'lazy'}
                  className="h-full w-full object-cover object-[center_18%]"
                  onError={(event) => {
                    event.currentTarget.onerror = null
                    event.currentTarget.src = flavor.fallbackImage
                  }}
                />
              </div>

              <div className="px-5 pb-7 pt-5" style={{ color: flavor.ink }}>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-extrabold uppercase tracking-[0.14em] opacity-70">
                    {flavor.drinkName}
                  </p>
                  <p className="font-display text-xs font-black tabular-nums opacity-60">
                    {String(index + 1).padStart(2, '0')} / {String(list.length).padStart(2, '0')}
                  </p>
                </div>

                <h3 className="mt-1 font-display font-black leading-[0.86] tracking-[-0.05em]" style={{ fontSize: 'clamp(3.4rem, 16vw, 5.5rem)' }}>
                  {member.nama_panggung || flavor.memberName}
                </h3>

                <p className="mt-2 text-base font-semibold opacity-80">{flavor.japaneseName}</p>

                <div className="mt-5 flex gap-3">
                  <Link
                    to="/about"
                    className="ks-btn min-h-[48px] flex-1 text-sm"
                    style={{ backgroundColor: buttons.backgroundColor, color: buttons.color }}
                  >
                    Profil
                  </Link>
                  <Link
                    to="/shop"
                    className="ks-btn min-h-[48px] flex-1 border text-sm"
                    style={{ borderColor: flavor.outline, color: flavor.ink }}
                  >
                    Pesan cheki
                  </Link>
                </div>
              </div>
            </article>
          )
        })}
      </div>

      <div className="flex items-center justify-center gap-1 px-5 pt-4">
        {list.map((member, index) => (
          <button
            key={member.member_id || index}
            type="button"
            onClick={() => goTo(index)}
            aria-label={`Lihat ${member.nama_panggung || getMemberVisual(member, index).memberName}`}
            aria-current={index === active ? 'true' : undefined}
            className="flex h-11 w-11 items-center justify-center"
          >
            <span
              className="block h-[4px] rounded-full transition-all duration-300"
              style={{
                width: index === active ? 36 : 16,
                backgroundColor: index === active ? activeColor : 'var(--border-card)',
              }}
            />
          </button>
        ))}
      </div>
    </section>
  )
}
