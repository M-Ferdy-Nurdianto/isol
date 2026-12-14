import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { Link } from 'react-router-dom'
import { getAssetPath } from '../../lib/pathUtils'
import { getMemberFlavor } from '../../shared/memberFlavors'
import { CoffeeCupRing } from '../ui/CoffeePatterns'

const resolveAsset = (url) => {
  if (!url) return null
  const value = String(url)
  if (value.includes('placeholder')) return null
  return value.startsWith('http') ? value : getAssetPath(value)
}

const GroupPhotoSection = ({ config = {}, members = [], labels = {}, aboutUs = {} }) => {
  const reduceMotion = useReducedMotion()
  const sectionRef = useRef(null)
  const gallery = Array.isArray(aboutUs?.images) ? aboutUs.images.filter(Boolean) : []
  const photoUrl = resolveAsset(gallery[0]) || resolveAsset(config?.url) || getAssetPath('/images/members/group.webp')
  const overlayText = config?.overlay_text || ''
  const manifesto = config?.overlay_desc || aboutUs?.description || ''
  const heading = labels?.group_title || 'Tentang Dunia Kopi Kami'
  const ctaText = labels?.group_cta || 'Baca Kisah Grup'
  const flavorMembers = members.filter((member) => member.member_id !== 'group').slice(0, 3)

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })
  const photoY = useTransform(scrollYProgress, [0, 1], reduceMotion ? [0, 0] : [-20, 20])

  return (
    <section ref={sectionRef} className="relative overflow-hidden bg-[var(--bg-canvas)] py-16 lg:py-24">
      <CoffeeCupRing className="absolute -left-14 bottom-8 h-60 w-60 text-[var(--accent-primary)]" />

      <div className="relative z-10 mx-auto max-w-[1400px] px-6 lg:px-10">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Editorial Manifesto */}
          <div className="order-2 lg:order-1 lg:col-span-5">
            <h2
              className="font-display font-black tracking-[-0.02em] text-[var(--text-primary)]"
              style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', lineHeight: 1.02 }}
            >
              {heading}
            </h2>

            {manifesto && (
              <p className="mt-5 text-base leading-relaxed text-[var(--text-secondary)]">
                {manifesto}
              </p>
            )}

            {flavorMembers.length > 0 && (
              <div className="mt-8 flex flex-wrap gap-3">
                {flavorMembers.map((member, index) => {
                  const flavor = getMemberFlavor(member, index)
                  return (
                    <Link
                      key={member.member_id || index}
                      to="/about"
                      className="inline-flex items-center gap-2.5 rounded-full bg-[var(--bg-surface-alt)] px-4 py-2 text-sm font-bold text-[var(--text-primary)] shadow-[0_6px_16px_rgba(42,22,14,0.08)] transition-transform hover:-translate-y-0.5 dark:bg-[var(--surface)]"
                    >
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: member.color || flavor.accent }}
                        aria-hidden="true"
                      />
                      <span>{member.nama_panggung || flavor.memberName}</span>
                      <span className="font-normal text-[var(--text-secondary)]">· {flavor.drinkName}</span>
                    </Link>
                  )
                })}
              </div>
            )}

            <div className="mt-8">
              <Link
                to="/about"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[var(--bg-contrast-band)] px-7 text-sm font-bold text-[var(--text-on-dark)] shadow-[0_12px_28px_rgba(42,22,14,0.16)] transition-transform hover:-translate-y-0.5 dark:bg-[var(--primary)] dark:text-[var(--on-primary)]"
              >
                {ctaText}
              </Link>
            </div>
          </div>

          {/* Parallax Stage Photo + Tilted Cheki Polaroid Accent */}
          <div className="order-1 relative lg:order-2 lg:col-span-7">
            <figure className="relative overflow-hidden rounded-[36px] bg-[var(--bg-surface-alt)] shadow-[0_22px_50px_rgba(42,22,14,0.14)]">
              <div className="overflow-hidden">
                <motion.img
                  style={{ y: photoY }}
                  src={photoUrl}
                  alt={overlayText ? `${overlayText} di atas panggung` : 'Kohi Sekai di atas panggung'}
                  width="1200"
                  height="800"
                  loading="lazy"
                  className="aspect-[16/10] w-full scale-[1.06] object-cover object-[center_25%] will-change-transform"
                  onError={(event) => {
                    event.currentTarget.onerror = null
                    event.currentTarget.src = getAssetPath('/images/members/group.webp')
                  }}
                />
              </div>
            </figure>

            {overlayText && (
              <div className="mt-4 inline-block -rotate-1 rounded-[20px] bg-[var(--bg-surface)] px-5 py-3 shadow-[0_10px_24px_rgba(42,22,14,0.10)] dark:bg-[var(--surface)]">
                <span className="font-signature text-2xl text-[var(--text-primary)]">{overlayText}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default GroupPhotoSection
