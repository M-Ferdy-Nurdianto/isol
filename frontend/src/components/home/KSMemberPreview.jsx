import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router-dom'
import { FaCoffee, FaLock } from 'react-icons/fa'
import { getAssetPath } from '../../lib/pathUtils'
import { getMemberFlavor } from '../../shared/memberFlavors'
import { CoffeeCupRing, LatteArtSwirl } from '../ui/CoffeePatterns'

const resolveImage = (url, fallback) => {
  const chosen = url && !String(url).includes('placeholder') ? url : fallback
  if (!chosen) return null
  return String(chosen).startsWith('http') ? chosen : getAssetPath(chosen)
}

const KSMemberPreview = ({ members = [], config = {}, labels = {} }) => {
  const reduceMotion = useReducedMotion()
  const [selectedIdx, setSelectedIdx] = useState(1) // Center arch (Fatin Macchiato) highlighted by default

  const displayMembers = members.filter((member) => member.member_id !== 'group').slice(0, 3)
  const heading = config?.title || labels?.members_label || 'Tiga Rasa, Satu Panggung'
  const description =
    config?.description ||
    'Tiga karakter racikan kopi yang berpadu menjadi harmoni Kohi Sekai.'

  if (displayMembers.length === 0) return null

  const activeMember = displayMembers[selectedIdx] || displayMembers[0]
  const activeFlavor = getMemberFlavor(activeMember, selectedIdx)
  const activeColor = activeMember?.color || activeFlavor.accent

  return (
    <section className="relative overflow-hidden bg-[var(--bg-surface-alt)] py-16 lg:py-24">
      <LatteArtSwirl className="absolute -left-10 top-12 w-80 text-[var(--accent-primary)]" />
      <CoffeeCupRing className="absolute -right-12 bottom-10 h-56 w-56 text-[var(--accent-mocha)]" />

      <div className="relative z-10 mx-auto max-w-[1400px] px-6 lg:px-10">
        {/* Centered Editorial Header */}
        <div className="mx-auto max-w-2xl text-center">
          <h2
            className="font-display font-black tracking-[-0.02em] text-[var(--text-primary)]"
            style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)', lineHeight: 1.02 }}
          >
            {heading}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
            {description}
          </p>
        </div>

        {/* 3 Cafe-Window Arches Side-by-Side (Center Arch Taller!) */}
        <div className="mt-14 grid items-end gap-8 md:grid-cols-3 lg:gap-10">
          {displayMembers.map((member, index) => {
            const flavor = getMemberFlavor(member, index)
            const name = member.nama_panggung || member.name || flavor.memberName
            const imageUrl = resolveImage(member.image_url, flavor.fallbackImage)
            const accent = member.color || flavor.accent
            const isCenter = index === 1
            const isSelected = index === selectedIdx

            return (
              <motion.article
                key={member.member_id || name || index}
                initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
                onMouseEnter={() => setSelectedIdx(index)}
                onClick={() => setSelectedIdx(index)}
                className={`group cursor-pointer transition-transform duration-300 ${
                  isCenter ? 'md:-translate-y-6' : ''
                }`}
              >
                {/* Cafe Window Arch Frame */}
                <div
                  className={`relative overflow-hidden rounded-t-[999px] rounded-b-[32px] bg-[var(--bg-surface)] p-3 shadow-[0_18px_40px_rgba(42,22,14,0.12)] transition-shadow duration-300 dark:bg-[var(--surface)] ${
                    isSelected ? 'shadow-[0_24px_52px_rgba(42,22,14,0.20)]' : ''
                  }`}
                >
                  <div
                    className={`relative w-full overflow-hidden rounded-t-[999px] rounded-b-[24px] bg-[var(--bg-surface-alt)] ${
                      isCenter ? 'aspect-[3/4.3]' : 'aspect-[3/3.9]'
                    }`}
                  >
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={`${name} — ${flavor.drinkName}`}
                        width="700"
                        height="950"
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        onError={(event) => {
                          event.currentTarget.onerror = null
                          event.currentTarget.src = getAssetPath(flavor.fallbackImage || '/images/members/placeholder.webp')
                        }}
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[var(--text-secondary)]">
                        <FaLock size={20} aria-hidden="true" />
                        <span className="text-sm font-semibold">Segera hadir</span>
                      </div>
                    )}
                  </div>

                  {/* Caption & Caveat Signature */}
                  <div className="px-3 pb-3 pt-5 text-center">
                    <span
                      className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-bold text-[var(--on-primary)]"
                      style={{ backgroundColor: accent }}
                    >
                      <FaCoffee className="text-[11px]" aria-hidden="true" />
                      {flavor.drinkName}
                    </span>

                    <h3 className="mt-3 font-display text-3xl font-bold text-[var(--text-primary)]">
                      {name}
                    </h3>

                    <p className="mt-1 font-signature text-2xl text-[var(--text-secondary)]">
                      {name} · {flavor.japaneseName}
                    </p>
                  </div>
                </div>
              </motion.article>
            )
          })}
        </div>

        {/* Active Tasting Note Panel (Radius 32px, warm layered depth) */}
        <div className="mx-auto mt-12 max-w-4xl rounded-[32px] bg-[var(--bg-surface)] p-7 shadow-[0_14px_36px_rgba(42,22,14,0.10)] sm:p-9 dark:bg-[var(--surface)]">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className="inline-block h-3 w-3 rounded-full"
                  style={{ backgroundColor: activeColor }}
                  aria-hidden="true"
                />
                <span className="text-sm font-bold text-[var(--text-secondary)]">
                  {activeFlavor.roastProfile}
                </span>
              </div>
              <h4 className="mt-2 font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                {activeMember?.nama_panggung || activeFlavor.memberName} — {activeFlavor.drinkName}
              </h4>
              <p className="mt-2 text-base leading-relaxed text-[var(--text-secondary)]">
                {activeMember?.tagline || activeFlavor.tastingNotes}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {activeFlavor.composition.map((item) => (
                  <span
                    key={item}
                    className="rounded-full bg-[var(--bg-surface-alt)] px-4 py-1.5 text-sm font-medium text-[var(--text-primary)] dark:bg-[var(--background)]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap gap-3 md:flex-col">
              <Link
                to="/about"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--bg-contrast-band)] px-6 text-sm font-bold text-[var(--text-on-dark)] transition-transform hover:-translate-y-0.5 dark:bg-[var(--primary)] dark:text-[var(--on-primary)]"
              >
                Lihat Profil
              </Link>
              <Link
                to="/shop"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full px-6 text-sm font-bold text-[var(--on-primary)] transition-transform hover:-translate-y-0.5"
                style={{ backgroundColor: activeColor }}
              >
                Pesan Cheki
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default KSMemberPreview
