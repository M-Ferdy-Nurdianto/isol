import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa'
import { assetUrl } from './homeUtils'
import { getMemberVisual } from '../../shared/memberFlavors'

const AUTO_INTERVAL_MS = 5000

function fallbackButtonColors(flavor) {
  if (flavor.key === 'affogato') {
    return { bg: '#FFFBF7', ink: flavor.color }
  }
  return { bg: '#231310', ink: '#FFFBF7' }
}

export default function DesktopFlavors({ members = [] }) {
  const list = members
  const count = list.length
  const reduceMotion = useReducedMotion()
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (count < 2 || paused || reduceMotion) return undefined
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % count)
    }, AUTO_INTERVAL_MS)
    return () => window.clearInterval(timer)
  }, [count, paused, reduceMotion])

  const goToMember = useCallback((targetIndex) => {
    if (count < 2) return
    setActive(((targetIndex % count) + count) % count)
  }, [count])

  if (count === 0) return null

  const activeMember = list[active] || list[0]
  const activeFlavor = getMemberVisual(activeMember, active)
  const buttons = fallbackButtonColors(activeFlavor)

  return (
    <section
      id="tiga-rasa"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative h-[100dvh] min-h-[640px] overflow-hidden bg-[var(--bg-canvas)]"
      aria-label={`${count} Member, profil member`}
    >
      <div className="grid h-full grid-cols-[minmax(340px,36vw)_1fr]">
        <aside
          className="relative z-20 flex h-full flex-col justify-between overflow-hidden px-[clamp(24px,3vw,56px)] pb-10 pt-28 transition-colors duration-700"
          style={{ backgroundColor: activeFlavor.color, color: activeFlavor.ink }}
        >
          <div className="relative z-10 flex items-center justify-between gap-4">
            <h2 className="font-display text-2xl font-black tracking-[-0.02em]">{count} Member</h2>
            <span className="font-display text-sm font-black tabular-nums opacity-60">
              {String(active + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
          </div>

          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-6 bottom-4 select-none font-display text-[18vw] font-black leading-none opacity-[0.07]"
            style={{ color: activeFlavor.ink }}
          >
            {String(active + 1).padStart(2, '0')}
          </span>

          <div className="relative z-10 min-h-0 flex-1 py-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeMember.member_id || active}
                initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -14 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <p className="text-sm font-extrabold uppercase tracking-[0.14em] opacity-70">
                  {activeFlavor.drinkName}
                </p>
                <h3
                  className="mt-3 font-display font-black leading-[0.82] tracking-[-0.06em]"
                  style={{ fontSize: 'clamp(4rem, 8vw, 9rem)' }}
                >
                  {activeMember.nama_panggung || activeFlavor.memberName}
                </h3>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="relative z-10">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/about"
                className="ks-btn"
                style={{ backgroundColor: buttons.bg, color: buttons.ink }}
              >
                Profil {activeMember.nama_panggung || activeFlavor.memberName}
              </Link>
              <Link
                to="/shop"
                className="ks-btn border"
                style={{ borderColor: activeFlavor.outline, color: activeFlavor.ink }}
              >
                Pesan cheki
              </Link>
            </div>

            <div className="mt-8 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2" role="tablist" aria-label="Pilih member">
                {list.map((member, index) => {
                  const name = member.nama_panggung || getMemberVisual(member, index).memberName
                  return (
                    <button
                      key={member.member_id || index}
                      type="button"
                      role="tab"
                      aria-selected={index === active}
                      aria-label={`Tampilkan ${name}`}
                      onClick={() => goToMember(index)}
                      className="py-2 focus-visible:outline-none"
                    >
                      <span
                        className="block h-[3px] rounded-full transition-all duration-500"
                        style={{
                          width: index === active ? 44 : 18,
                          backgroundColor: activeFlavor.ink,
                          opacity: index === active ? 0.95 : 0.3,
                        }}
                      />
                    </button>
                  )
                })}
              </div>

              {count > 1 ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => goToMember(active - 1)}
                    aria-label="Member sebelumnya"
                    className="flex h-9 w-9 items-center justify-center rounded-full border transition-opacity hover:opacity-80"
                    style={{ borderColor: activeFlavor.outline, color: activeFlavor.ink }}
                  >
                    <FaChevronLeft size={11} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => goToMember(active + 1)}
                    aria-label="Member berikutnya"
                    className="flex h-9 w-9 items-center justify-center rounded-full border transition-opacity hover:opacity-80"
                    style={{ borderColor: activeFlavor.outline, color: activeFlavor.ink }}
                  >
                    <FaChevronRight size={11} aria-hidden="true" />
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </aside>

        <div className="relative h-full overflow-hidden bg-[var(--bg-contrast-band)]">
          {list.map((member, index) => {
            const visual = getMemberVisual(member, index)
            const src = assetUrl(member.image_url, visual.fallbackImage)
            return (
              <img
                key={member.member_id || index}
                src={src}
                alt={`${member.nama_panggung || visual.memberName}, ${visual.flavor}`}
                width="900"
                height="1200"
                loading={index === 0 ? 'eager' : 'lazy'}
                className="absolute inset-0 h-full w-full object-cover object-[center_18%] transition-opacity duration-700"
                style={{ opacity: active === index ? 1 : 0 }}
                onError={(event) => {
                  event.currentTarget.onerror = null
                  event.currentTarget.src = visual.fallbackImage
                }}
              />
            )
          })}

          <div className="ks-photo-scrim pointer-events-none absolute inset-0" aria-hidden="true" />

          {activeMember.japanese_name || activeMember.nama_jepang ? (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end justify-start p-8 text-[var(--text-on-dark)]">
              <p className="font-display text-sm font-black uppercase tracking-[0.18em]">
                {activeMember.japanese_name || activeMember.nama_jepang}
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
