import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { animate, useInView, useReducedMotion } from 'motion/react'
import { FaArrowLeft, FaArrowRight, FaInstagram } from 'react-icons/fa'
import { FaTiktok, FaXTwitter } from 'react-icons/fa6'

import FooterWithConfig from '../../components/home-v2/FooterWithConfig'
import KSNewsSection from '../../components/home/KSNewsSection'
import CoffeePatternBg from '../../components/ui/CoffeePatternBg'
import EventGalleryModal from '../../components/common/EventGalleryModal'
import { eventTitle, scrollToId } from '../../components/home-v2/homeUtils'
import {
  filterAndSortPastEvents,
  formatShortEventDate,
  getEventGalleryPhotos,
  groupEventsByYear,
} from '../../shared/pastEventsUtils'
import { getMemberVisual } from '../../shared/memberFlavors'
import api from '../../lib/api'
import { getAssetPath } from '../../lib/pathUtils'
import { getInstagramDisplay, getInstagramUrl } from '../../utils/instagram'

function stripJapaneseParens(text = '') {
  return String(text || '')
    .replace(/\s*\([\u3040-\u30FF\u4E00-\u9FAF・\s]+\)/g, '')
    .replace(/[\u3040-\u30FF\u4E00-\u9FAF]+/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

const AnimatedCounter = ({ from = 0, to }) => {
  const nodeRef = useRef(null)
  const reduceMotion = useReducedMotion()
  const inView = useInView(nodeRef, { once: true })
  const target = Number(to) || 0

  useEffect(() => {
    if (!inView || reduceMotion) {
      if (nodeRef.current) nodeRef.current.textContent = String(target)
      return undefined
    }
    const controls = animate(from, target, {
      duration: 1.0,
      ease: 'easeOut',
      onUpdate(value) {
        if (nodeRef.current) {
          nodeRef.current.textContent = String(Math.round(value))
        }
      },
    })
    return () => controls.stop()
  }, [from, target, inView, reduceMotion])

  return <span ref={nodeRef}>{reduceMotion ? target : from}</span>
}

const GroupPhotoCarousel = ({ images, since = '2026', location = 'Yogyakarta', caption = '' }) => {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isHovered, setIsHovered] = useState(false)

  const displayImages =
    Array.isArray(images) && images.length > 0
      ? images.map((img) => getAssetPath(img))
      : [getAssetPath('/images/members/group.webp')]

  useEffect(() => {
    if (displayImages.length <= 1 || isHovered) return undefined
    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % displayImages.length)
    }, 4500)
    return () => window.clearInterval(timer)
  }, [displayImages.length, isHovered])

  const handleNext = () => setCurrentIndex((prev) => (prev + 1) % displayImages.length)
  const handlePrev = () => setCurrentIndex((prev) => (prev - 1 + displayImages.length) % displayImages.length)

  return (
    <div
      className="group relative w-full overflow-hidden rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative aspect-video w-full overflow-hidden bg-[var(--bg-surface-alt)]">
        <img
          src={displayImages[currentIndex]}
          className="h-full w-full object-cover object-center transition-opacity duration-300"
          alt="Kohi Sekai Official Group"
          width="1280"
          height="720"
          onError={(e) => {
            e.currentTarget.onerror = null
            e.currentTarget.src = '/images/members/group.webp'
          }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
        <span className="ks-mono-label text-[var(--text-primary)]">
          {String(caption || '').trim() ||
            `${String(location || 'YOGYAKARTA').trim().toUpperCase()} · EST. ${since || '2026'}`}
        </span>

        {displayImages.length > 1 ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Foto sebelumnya"
              className="flex h-9 w-9 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--accent-action)] hover:bg-[var(--accent-action)] hover:text-[var(--on-primary)]"
            >
              <FaArrowLeft size={11} aria-hidden="true" />
            </button>
            <span className="ks-mono-label text-[var(--text-muted)]">
              {String(currentIndex + 1).padStart(2, '0')}/{String(displayImages.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Foto berikutnya"
              className="flex h-9 w-9 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--accent-action)] hover:bg-[var(--accent-action)] hover:text-[var(--on-primary)]"
            >
              <FaArrowRight size={11} aria-hidden="true" />
            </button>
          </div>
        ) : (
          <span className="ks-mono-label text-[var(--accent-text)]">
            KOHI SEKAI OFFICIAL
          </span>
        )}
      </div>
    </div>
  )
}

const normalizeSocialHandleUrl = (raw, basePrefix) => {
  const val = String(raw || '').trim()
  if (!val) return ''
  if (/^https?:\/\//i.test(val)) return val
  return `${basePrefix}${val.replace(/^@+/, '')}`
}

const formatSocialHandleLabel = (raw, fallback) => {
  const val = String(raw || '').trim()
  if (!val) return fallback
  if (/^https?:\/\//i.test(val)) {
    const clean = val.replace(/^https?:\/\/(www\.)?[^/]+\//i, '').replace(/\/.*$/, '')
    return clean ? `@${clean.replace(/^@+/, '')}` : fallback
  }
  return `@${val.replace(/^@+/, '')}`
}

const buildMemberInfoRows = (member = {}) =>
  [
    { label: 'BIRTHDAY', value: member.tanggal_lahir },
    { label: 'HOBI', value: member.hobi },
    { label: 'FAVORIT', value: member.favorit },
    { label: 'NOTES', value: member.catatan },
  ]
    .map((row) => ({ ...row, value: String(row.value || '').trim() }))
    .filter((row) => Boolean(row.value))

const buildMemberSocialLinks = (member = {}) => {
  const links = []

  if (member.instagram) {
    const href = getInstagramUrl(member.instagram)
    if (href) {
      links.push({
        key: 'instagram',
        label: getInstagramDisplay(member.instagram) || formatSocialHandleLabel(member.instagram, 'Instagram'),
        href,
        icon: FaInstagram,
        aria: `Instagram ${member.nama_panggung || ''}`.trim(),
      })
    }
  }

  if (member.twitter) {
    const href = normalizeSocialHandleUrl(member.twitter, 'https://x.com/')
    if (href) {
      links.push({
        key: 'twitter',
        label: formatSocialHandleLabel(member.twitter, 'X'),
        href,
        icon: FaXTwitter,
        aria: `X ${member.nama_panggung || ''}`.trim(),
      })
    }
  }

  if (member.tiktok) {
    const href = normalizeSocialHandleUrl(member.tiktok, 'https://www.tiktok.com/@')
    if (href) {
      links.push({
        key: 'tiktok',
        label: formatSocialHandleLabel(member.tiktok, 'TikTok'),
        href,
        icon: FaTiktok,
        aria: `TikTok ${member.nama_panggung || ''}`.trim(),
      })
    }
  }

  return links
}

let cachedAboutData = null

const KSAboutPageDesktop = () => {
  const location = useLocation()
  const [members, setMembers] = useState(() => cachedAboutData?.members || [])
  const [groupInfo, setGroupInfo] = useState(() => cachedAboutData?.groupInfo || null)
  const [aboutUs, setAboutUs] = useState(
    () => cachedAboutData?.aboutUs || { title: '', subtitle: '', description: '', images: [], since: '2026' }
  )
  const [newsConfig, setNewsConfig] = useState(
    () => cachedAboutData?.newsConfig || { news_items: [], news_title: 'News', social_links: [] }
  )
  const [stats, setStats] = useState(() => cachedAboutData?.stats || { members: 0, events: 0, music: 0 })
  const [pastEvents, setPastEvents] = useState(() => cachedAboutData?.pastEvents || [])
  const [showAllJourney, setShowAllJourney] = useState(false)
  const [galleryModal, setGalleryModal] = useState(null)
  const [loading, setLoading] = useState(() => !cachedAboutData)

  useEffect(() => {
    Promise.allSettled([api.get('/members'), api.get('/config'), api.get('/config/stats'), api.get('/events')])
      .then(([membersRes, configRes, statsRes, eventsRes]) => {
        let allMembers = []
        let group = null
        if (membersRes.status === 'fulfilled' && membersRes.value.data?.success) {
          const all = membersRes.value.data.data || []
          group = all.find((m) => m.member_id === 'group')
          allMembers = all.filter((m) => m.member_id !== 'group')
          setGroupInfo(group || null)
          setMembers(allMembers)
        }

        let parsedAboutUs = { title: '', subtitle: '', description: '', images: [], since: '2026' }
        let parsedNewsConfig = { news_items: [], news_title: 'News', social_links: [] }
        if (configRes.status === 'fulfilled' && configRes.value.data?.success) {
          const rawData = configRes.value.data.data || {}
          if (rawData.about_us) {
            try {
              parsedAboutUs = JSON.parse(rawData.about_us)
              setAboutUs(parsedAboutUs)
            } catch {
            }
          }
          let parsedNewsItems = []
          if (rawData.news_items) {
            try {
              parsedNewsItems =
                typeof rawData.news_items === 'string' ? JSON.parse(rawData.news_items) : rawData.news_items
            } catch {
              parsedNewsItems = []
            }
          }
          let parsedSocial = []
          if (rawData.social_links) {
            try {
              parsedSocial =
                typeof rawData.social_links === 'string' ? JSON.parse(rawData.social_links) : rawData.social_links
            } catch {
              parsedSocial = []
            }
          }
          parsedNewsConfig = {
            news_items: Array.isArray(parsedNewsItems) ? parsedNewsItems : [],
            news_title: rawData.news_title || 'News',
            social_links: Array.isArray(parsedSocial) ? parsedSocial : [],
          }
          setNewsConfig(parsedNewsConfig)
        }

        let statsData = { members: 0, events: 0, music: 0 }
        if (statsRes.status === 'fulfilled' && statsRes.value.data?.success) {
          statsData = statsRes.value.data.data || statsData
          setStats(statsData)
        }

        let sortedPast = []
        if (eventsRes.status === 'fulfilled' && eventsRes.value.data?.success) {
          sortedPast = filterAndSortPastEvents(eventsRes.value.data.data || [])
          setPastEvents(sortedPast)
        }

        cachedAboutData = {
          members: allMembers,
          groupInfo: group,
          aboutUs: parsedAboutUs,
          newsConfig: parsedNewsConfig,
          stats: statsData,
          pastEvents: sortedPast,
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (loading || location.hash !== '#journey') return undefined
    const timer = window.setTimeout(() => {
      const el = document.getElementById('journey')
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 80)
    return () => window.clearTimeout(timer)
  }, [loading, location.hash])

  const placeholderMembers = [
    { id: 'latte', member_id: 'latte', nama_panggung: 'Kohi Latte', tagline: 'Manis seperti latte.' },
    { id: 'macchiato', member_id: 'macchiato', nama_panggung: 'Kohi Macchiato', tagline: 'Tegas seperti macchiato.' },
    { id: 'affogato', member_id: 'affogato', nama_panggung: 'Kohi Affogato', tagline: 'Kontras seperti affogato.' },
  ]
  const displayMembers = members.length > 0 ? members : placeholderMembers

  const rawTitle = String(aboutUs.title || '').trim()
  const heroTitleLines =
    !rawTitle || /^tentang\s+kohi\s+sekai$/i.test(rawTitle)
      ? ['ABOUT', 'KOHI SEKAI']
      : rawTitle.split('\n').map((line) => line.trim()).filter(Boolean)

  const subtitle =
    stripJapaneseParens(aboutUs.subtitle) || 'Japanese-Style Idol Group dari Yogyakarta'
  const rawDescription =
    aboutUs.description ||
    groupInfo?.jikoshoukai ||
    'Kohi Sekai adalah grup idol Indonesia yang memadukan kehangatan aroma kopi dan interaksi bersama penggemar dengan energi panggung yang ceria dan penuh semangat.'
  const cleanDescription = stripJapaneseParens(rawDescription)

  const rawMembersHeading = String(aboutUs.members_title || '').replace(/\n+/g, ' ').trim()
  const membersHeading =
    !rawMembersHeading || /^tiga\s+rasa\s+kopi$/i.test(rawMembersHeading) ? 'Members' : rawMembersHeading

  return (
    <div className="ks-zine relative min-h-screen overflow-x-clip">
      <main>
        <section className="relative overflow-hidden py-12 lg:py-20" aria-label="About Us Hero">
          <CoffeePatternBg variant="roast-grid" watermarkText="KOHI SEKAI" />

          <div className="ks-shell relative z-10">
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-6">
                {loading ? (
                  <div className="space-y-4">
                    <div className="h-3.5 w-36 rounded-[2px] bg-[var(--bg-surface)] motion-safe:animate-pulse" />
                    <div className="space-y-2.5">
                      <div className="h-14 w-56 rounded-[4px] bg-[var(--bg-surface)] motion-safe:animate-pulse sm:h-16" />
                      <div className="h-14 w-44 rounded-[4px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse sm:h-16" />
                    </div>
                    <div className="h-4 w-56 rounded-[2px] bg-[var(--bg-surface)] motion-safe:animate-pulse" />
                    <div className="space-y-2 pt-1">
                      <div className="h-4 w-full max-w-lg rounded-[2px] bg-[var(--bg-surface)] motion-safe:animate-pulse" />
                      <div className="h-4 w-5/6 max-w-md rounded-[2px] bg-[var(--bg-surface)] motion-safe:animate-pulse" />
                    </div>
                    <div className="flex flex-wrap gap-3 pt-2">
                      <div className="h-11 w-32 rounded-[4px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                      <div className="h-11 w-40 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] motion-safe:animate-pulse" />
                    </div>
                  </div>
                ) : (
                  <>
                    <span className="ks-mono-label inline-block text-[var(--accent-text)]">
                      GROUP PROFILE
                    </span>

                    <h1 className="ks-hero-h1 mt-3">
                      {heroTitleLines.map((line, i) => (
                        <span
                          key={i}
                          className={`block ${
                            i === heroTitleLines.length - 1 && heroTitleLines.length > 1
                              ? 'text-[var(--accent-text)]'
                              : 'text-[var(--text-primary)]'
                          }`}
                        >
                          {line}
                        </span>
                      ))}
                    </h1>

                    <p className="ks-mono-label mt-5 text-[var(--text-secondary)]">
                      {subtitle}
                    </p>

                    <p className="mt-4 max-w-xl whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                      {cleanDescription}
                    </p>

                    <div className="mt-7 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => scrollToId('about-members')}
                        className="ks-zine-btn ks-zine-btn-solid uppercase tracking-[0.08em]"
                      >
                        MEMBERS →
                      </button>
                      <Link
                        to="/shop"
                        className="ks-zine-btn ks-zine-btn-outline uppercase tracking-[0.08em]"
                      >
                        BOOKING &amp; SHOP
                      </Link>
                    </div>
                  </>
                )}
              </div>

              <div className="lg:col-span-6">
                {loading ? (
                  <div className="overflow-hidden rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)]">
                    <div className="aspect-video w-full bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                    <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-4 py-3">
                      <div className="h-3.5 w-28 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                      <div className="h-3.5 w-20 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                    </div>
                  </div>
                ) : (
                  <GroupPhotoCarousel
                    images={aboutUs.images}
                    since={aboutUs.since || '2026'}
                    location={aboutUs.location || 'Yogyakarta'}
                    caption={aboutUs.carousel_caption || ''}
                  />
                )}
              </div>
            </div>
          </div>
        </section>

        <section
          className="relative overflow-hidden border-y border-[var(--border-strong)] bg-[var(--bg-contrast-band)] text-[var(--text-on-dark)]"
          aria-label="Statistik Kohi Sekai"
        >
          <CoffeePatternBg variant="kinetic-band" />

          <div className="ks-shell relative z-10">
            <div className="grid grid-cols-2 divide-y divide-[#F4EFE6]/15 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
              {[
                { label: 'MEMBERS', value: stats.members || displayMembers.length, sub: 'Talenta Aktif', isString: false },
                { label: 'EVENTS', value: stats.events, sub: 'Panggung & Live', isString: false },
                { label: 'TRACKS', value: stats.music, sub: 'Rilisan Resmi', isString: false },
                { label: 'SINCE', value: aboutUs.since || '2026', sub: String(aboutUs.location || '').trim() || 'Yogyakarta', isString: true },
              ].map((stat, idx) => (
                <div
                  key={stat.label}
                  className={`flex flex-col justify-between px-4 py-8 sm:px-6 sm:py-10 ${
                    idx % 2 === 1 ? 'border-l border-[#F4EFE6]/15 sm:border-l-0' : ''
                  }`}
                >
                  <span className="ks-mono-label text-[var(--text-on-dark-muted)]">
                    {stat.label}
                  </span>
                  <div className="ks-stat-num mt-3 text-[#E8944A]">
                    {loading ? (
                      <div className="my-1 h-11 w-16 rounded-[4px] bg-[#F4EFE6]/15 motion-safe:animate-pulse" />
                    ) : stat.isString ? (
                      stat.value
                    ) : (
                      <AnimatedCounter from={0} to={stat.value} />
                    )}
                  </div>
                  <span className="mt-2 text-xs font-medium text-[var(--text-on-dark-muted)]">
                    {stat.sub}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section
          id="about-members"
          className="relative overflow-hidden py-16 lg:py-24"
          aria-label="Members Kohi Sekai"
        >
          <CoffeePatternBg variant="ribbon-flow" />

          <div className="ks-shell relative z-10">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
              <h2 className="ks-zine-title">{membersHeading}</h2>
              {aboutUs.members_desc && !/klik\s+pada\s+member/i.test(aboutUs.members_desc) ? (
                <p className="text-sm text-[var(--text-secondary)]">{aboutUs.members_desc}</p>
              ) : null}
            </div>

            {loading ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  { bar: 'var(--member-latte)' },
                  { bar: 'var(--member-macchiato)' },
                  { bar: 'var(--member-affogato)' },
                ].map((slot, idx) => (
                  <div
                    key={idx}
                    className="overflow-hidden rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)]"
                  >
                    <div className="h-1 w-full" style={{ backgroundColor: slot.bar }} />
                    <div className="aspect-[3/4] w-full bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                    <div className="space-y-2.5 p-5">
                      <div className="h-3 w-24 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                      <div className="h-8 w-36 rounded-[4px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                      <div className="h-10 w-full rounded-[4px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {displayMembers.map((member, index) => {
                  const visual = getMemberVisual(member, index)
                  const photo = member.image_url ? getAssetPath(member.image_url) : visual.fallbackImage
                  const stageName = member.nama_panggung || member.name || visual.memberName
                  const fullName = (() => {
                    const candidate = String(member.nama_lengkap || member.full_name || '').trim()
                    if (!candidate) return ''
                    const lower = candidate.toLowerCase()
                    if (
                      lower === String(stageName).toLowerCase() ||
                      lower === String(visual.drinkName).toLowerCase()
                    ) {
                      return ''
                    }
                    return candidate
                  })()
                  const bioText = String(member.jikoshoukai || member.bio || '').trim()
                  const infoRows = buildMemberInfoRows(member)
                  const socialLinks = buildMemberSocialLinks(member)

                  return (
                    <article
                      key={member.id || member.member_id || index}
                      className="flex h-full flex-col overflow-hidden rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)]"
                    >
                      <span
                        className="block h-1 w-full shrink-0"
                        style={{ backgroundColor: visual.color }}
                        aria-hidden="true"
                      />

                      <div className="aspect-[3/4] w-full overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]">
                        <img
                          src={photo}
                          alt={`${stageName}, ${visual.drinkName}`}
                          width="600"
                          height="800"
                          loading="lazy"
                          className="h-full w-full object-cover object-[center_18%]"
                          onError={(e) => {
                            e.currentTarget.onerror = null
                            e.currentTarget.src = visual.fallbackImage
                          }}
                        />
                      </div>

                      <div className="flex flex-1 flex-col p-5 sm:p-6">
                        <div>
                          <p className="ks-mono-label text-[var(--accent-text)]">
                            {visual.drinkName}
                          </p>
                          <h3 className="ks-zine-display mt-1.5 text-4xl leading-none text-[var(--text-primary)] sm:text-[2.75rem]">
                            {stageName}
                          </h3>
                          {fullName ? (
                            <p className="mt-1.5 text-xs font-medium tracking-[0.02em] text-[var(--text-secondary)]">
                              {fullName}
                            </p>
                          ) : null}
                        </div>

                        {bioText ? (
                          <div className="mt-4 flex-1 border-t border-[var(--border-subtle)] pt-3.5">
                            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                              {bioText}
                            </p>
                          </div>
                        ) : (
                          <div className="flex-1" aria-hidden="true" />
                        )}

                        {infoRows.length > 0 ? (
                          <dl className="mt-4 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
                            {infoRows.map((row) => (
                              <div key={row.label} className="flex items-baseline justify-between gap-4 py-2.5">
                                <dt className="ks-mono-label shrink-0 text-[10px] text-[var(--text-muted)]">
                                  {row.label}
                                </dt>
                                <dd
                                  className={`text-right text-xs font-semibold tabular-nums text-[var(--text-primary)] ${
                                    row.label === 'BIRTHDAY' ? 'uppercase' : ''
                                  }`}
                                >
                                  {row.value}
                                </dd>
                              </div>
                            ))}
                          </dl>
                        ) : null}

                        {socialLinks.length > 0 ? (
                          <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-4">
                            {socialLinks.map((soc) => {
                              const Icon = soc.icon
                              return (
                                <a
                                  key={soc.key}
                                  href={soc.href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={soc.aria}
                                  className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] px-3 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-action)] hover:text-[var(--accent-text)]"
                                >
                                  <Icon size={13} aria-hidden="true" />
                                  <span className="truncate">{soc.label}</span>
                                </a>
                              )
                            })}
                          </div>
                        ) : null}
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </div>
        </section>

        <section
          id="journey"
          className="relative scroll-mt-24 overflow-hidden border-t border-[var(--border-section)] bg-[var(--bg-contrast-band)] py-16 text-[var(--text-on-dark)] lg:py-24"
        >
          <CoffeePatternBg variant="kinetic-band" />
          <div className="ks-shell relative z-10">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-6 border-b border-[#F4EFE6]/16 pb-6">
              <div>
                <h2
                  className="ks-zine-display text-[var(--text-on-dark)]"
                  style={{ fontSize: 'clamp(2.4rem, 4.8vw, 4.2rem)' }}
                >
                  {String(aboutUs.journey_title || '').trim() || 'STAGE JOURNEY'}
                </h2>
                <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[var(--text-on-dark-muted)]">
                  {String(aboutUs.journey_desc || '').trim() ||
                    'Rekam jejak panggung dan momen kebersamaan Kohi Sekai dari kota ke kota.'}
                </p>
              </div>

              <div className="rounded-[4px] border border-[#F4EFE6]/20 bg-[#1A1512] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.12em] tabular-nums text-[#F5E6D3]">
                {loading && pastEvents.length === 0 ? '-- STAGES COMPLETED' : `${pastEvents.length} STAGES COMPLETED`}
              </div>
            </div>

            {loading && pastEvents.length === 0 ? (
              <div className="space-y-4">
                {[0, 1].map((idx) => (
                  <div
                    key={idx}
                    className="h-28 animate-pulse rounded-[4px] border border-[#F4EFE6]/12 bg-[#241E19]"
                  />
                ))}
              </div>
            ) : pastEvents.length === 0 ? (
              <div className="rounded-[4px] border border-[#F4EFE6]/14 bg-[#241E19] px-6 py-8">
                <p className="text-sm text-[#B0A599]">
                  Belum ada arsip panggung selesai yang tercatat. Riwayat stage akan muncul di sini setelah event berakhir.
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-10">
                  {groupEventsByYear(showAllJourney ? pastEvents : pastEvents.slice(0, 6)).map(([year, items]) => (
                    <div key={year} className="grid gap-6 lg:grid-cols-12 lg:gap-8">
                      <div className="lg:col-span-2">
                        <div className="ks-zine-display text-4xl leading-none tabular-nums text-[#E8944A] sm:text-5xl">
                          {year}
                        </div>
                      </div>

                      <div className="lg:col-span-10">
                        <div className="relative space-y-5 border-l border-[#F4EFE6]/18 pl-5 sm:pl-7">
                          {items.map((evt, idx) => {
                            const photos = getEventGalleryPhotos(evt)
                            const previewPhotos = photos.slice(0, 4)
                            const extraCount = Math.max(0, photos.length - 4)
                            const rawTime = evt.jam || evt.time || evt.event_time
                            const timeLabel = rawTime
                              ? /wib/i.test(String(rawTime))
                                ? String(rawTime).trim()
                                : `${rawTime} WIB`
                              : null
                            return (
                              <article
                                key={evt.id || `${year}-${idx}`}
                                className="relative rounded-[4px] border border-[#F4EFE6]/14 bg-[#241E19] p-5 sm:p-6"
                              >
                                <span
                                  aria-hidden="true"
                                  className="absolute -left-[25px] top-6 h-2.5 w-2.5 rounded-[1px] bg-[#E8944A] sm:-left-[33px]"
                                />

                                <div className="flex flex-wrap items-center justify-between gap-3">
                                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs font-bold uppercase tracking-[0.08em] tabular-nums text-[#E8944A]">
                                    <span>{formatShortEventDate(evt)}</span>
                                    {timeLabel ? (
                                      <>
                                        <span className="text-[#B0A599]" aria-hidden="true">·</span>
                                        <span className="text-[#B0A599]">{timeLabel}</span>
                                      </>
                                    ) : null}
                                  </div>

                                  <span className="rounded-[2px] border border-[#F4EFE6]/18 bg-[#1A1512] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[#B0A599]">
                                    COMPLETED
                                  </span>
                                </div>

                                <h3 className="ks-zine-display mt-2 text-2xl leading-[0.95] text-[#F5E6D3] sm:text-3xl">
                                  {eventTitle(evt)}
                                </h3>

                                {previewPhotos.length > 0 ? (
                                  <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                                    {previewPhotos.map((photo, pIdx) => {
                                      const showMoreOverlay = extraCount > 0 && pIdx === 3
                                      return (
                                        <button
                                          key={photo.id}
                                          type="button"
                                          onClick={() => setGalleryModal({ event: evt, index: pIdx })}
                                          aria-label={`Buka foto ${pIdx + 1} ${eventTitle(evt)}`}
                                          className="group relative aspect-[4/3] overflow-hidden rounded-[2px] border border-[#F4EFE6]/16 bg-[#1A1512]"
                                        >
                                          <img
                                            src={photo.url}
                                            alt={`${eventTitle(evt)} dokumentasi ${pIdx + 1}`}
                                            loading="lazy"
                                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                                          />
                                          {showMoreOverlay ? (
                                            <span className="absolute inset-0 flex items-center justify-center bg-[#14100D]/80 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#F5E6D3]">
                                              +{extraCount} Foto
                                            </span>
                                          ) : null}
                                        </button>
                                      )
                                    })}
                                  </div>
                                ) : null}
                              </article>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {!showAllJourney && pastEvents.length > 6 ? (
                  <div className="mt-8 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setShowAllJourney(true)}
                      className="ks-zine-btn min-h-[44px] rounded-[4px] border border-[#F4EFE6]/25 bg-[#241E19] px-6 text-xs font-bold uppercase tracking-[0.08em] text-[#F5E6D3] transition-colors hover:border-[#E8944A] hover:text-[#E8944A]"
                    >
                      Tampilkan Lebih Banyak (+{pastEvents.length - 6})
                    </button>
                  </div>
                ) : null}
              </>
            )}
          </div>
        </section>

        <KSNewsSection config={newsConfig} />
      </main>

      <FooterWithConfig />

      <EventGalleryModal
        event={galleryModal?.event}
        initialIndex={galleryModal?.index || 0}
        onClose={() => setGalleryModal(null)}
      />
    </div>
  )
}

export default KSAboutPageDesktop
