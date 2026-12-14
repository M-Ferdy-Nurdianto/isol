import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { FaHeart, FaBirthdayCake, FaInstagram, FaTwitter, FaLock, FaArrowLeft, FaArrowRight, FaUsers, FaCalendarAlt, FaMusic, FaHistory } from 'react-icons/fa'

import DesktopFooter from '../../components/home-v2/DesktopFooter'
import FooterWithConfig from '../../components/home-v2/FooterWithConfig'
import KSNewsSection from '../../components/home/KSNewsSection'
import api from '../../lib/api'
import { getAssetPath } from '../../lib/pathUtils'
import { useInView, animate } from 'motion/react'
import { useRef } from 'react'
import { getInstagramDisplay, getInstagramUrl } from '../../utils/instagram'

// === Animated Counter ===
const AnimatedCounter = ({ from = 0, to }) => {
  const nodeRef = useRef()
  const inView = useInView(nodeRef, { once: true })

  useEffect(() => {
    if (!inView) return
    const controls = animate(from, to, {
      duration: 1.5,
      ease: "easeOut",
      onUpdate(value) {
        if (nodeRef.current) {
          nodeRef.current.textContent = Math.round(value)
        }
      }
    })
    return () => controls.stop()
  }, [from, to, inView])

  return <span ref={nodeRef}>{from}</span>
}

// === Group Photo Carousel ===
const GroupPhotoCarousel = ({ images }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const displayImages = images && images.length > 0 ? images.map(img => getAssetPath(img)) : [getAssetPath('/images/members/group.webp')];

  useEffect(() => {
    if (displayImages.length <= 1 || isHovered) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % displayImages.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [displayImages.length, isHovered, currentIndex]);

  const handleNext = () => setCurrentIndex((prev) => (prev + 1) % displayImages.length);
  const handlePrev = () => setCurrentIndex((prev) => (prev - 1 + displayImages.length) % displayImages.length);

  const handleDragEnd = (e, { offset }) => {
    const swipe = offset.x;
    if (swipe < -50) handleNext();
    else if (swipe > 50) handlePrev();
  };

  return (
    <div
      className="group relative w-full sm:w-[480px] lg:w-[560px] aspect-video rounded-2xl overflow-hidden border border-border shadow-lg bg-surface"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <AnimatePresence mode="wait">
        <motion.img
          key={currentIndex}
          src={displayImages[currentIndex]}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="absolute inset-0 w-full h-full object-cover"
          alt="Kohi Sekai Group"
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.2}
          onDragEnd={handleDragEnd}
        />
      </AnimatePresence>

      {displayImages.length > 1 && (
        <>
          <div className="absolute inset-0 flex items-center justify-between p-4 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <button onClick={handlePrev} className="pointer-events-auto w-10 h-10 rounded-full bg-background border border-border text-text-primary flex items-center justify-center hover:bg-primary hover:text-white transition-colors">
              <FaArrowLeft size={12} />
            </button>
            <button onClick={handleNext} className="pointer-events-auto w-10 h-10 rounded-full bg-background border border-border text-text-primary flex items-center justify-center hover:bg-primary hover:text-white transition-colors transform rotate-180">
              <FaArrowLeft size={12} />
            </button>
          </div>

          <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2 z-10">
            {displayImages.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`w-2 h-2 rounded-full transition-all ${currentIndex === idx ? 'w-6 bg-primary' : 'bg-white/50 hover:bg-white'}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

// === Member Detail Modal ===
const MemberDetail = ({ member, members, onNavigate, onClose }) => {
  const isSecret = false;
  const name = isSecret ? '???' : (member.nama_panggung || 'Member');
  const imageUrl = member.image_url ? getAssetPath(member.image_url) : null;
  const currentIndex = members.findIndex(m => (m.id || m.member_id) === (member.id || member.member_id));

  const handlePrev = (e) => {
    e.stopPropagation();
    const prevIdx = (currentIndex - 1 + members.length) % members.length;
    onNavigate(members[prevIdx]);
  };
  const handleNext = (e) => {
    e.stopPropagation();
    const nextIdx = (currentIndex + 1) % members.length;
    onNavigate(members[nextIdx]);
  };

  const handleDragEnd = (e, { offset }) => {
    if (offset.y > 100) onClose(); // swipe down to close
    else if (offset.x < -50) handleNext(e);
    else if (offset.x > 50) handlePrev(e);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/80" />

      <motion.div
        data-lenis-prevent
        initial={{ y: "100%", opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: "100%", opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        onClick={e => e.stopPropagation()}
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={0.2}
        onDragEnd={handleDragEnd}
        className="relative w-full sm:max-w-4xl bg-surface sm:rounded-3xl rounded-t-3xl overflow-hidden max-h-[90vh] sm:max-h-[85vh] flex flex-col sm:flex-row shadow-2xl"
      >
        {/* Mobile Swipe Handle */}
        <div className="w-full flex justify-center py-3 sm:hidden absolute top-0 left-0 z-20">
          <div className="w-12 h-1.5 rounded-full bg-white/20" />
        </div>

        {/* Close Button (Desktop) */}
        <button
          onClick={onClose}
          className="hidden sm:flex absolute top-6 right-6 z-20 w-10 h-10 items-center justify-center rounded-full bg-background/50 hover:bg-background text-text-secondary hover:text-white transition-colors"
        >
          &times;
        </button>

        {/* Left Column: Photo */}
        <div className="w-full sm:w-[40%] flex-shrink-0 relative bg-background">
          <div className="w-full aspect-[4/5] sm:h-full relative overflow-hidden">
            {imageUrl && !isSecret ? (
              <img src={imageUrl} alt={name} className="absolute inset-0 w-full h-full object-cover object-top" />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-surface border-r border-border">
                {isSecret && <FaLock size={56} className="text-zinc-600" />}
              </div>
            )}
          </div>

          {/* Mobile Close X (Top Right corner of image) */}
          <button
            onClick={onClose}
            className="sm:hidden absolute top-4 right-4 z-20 w-10 h-10 items-center justify-center rounded-full bg-black/50 text-white flex"
          >
            &times;
          </button>
        </div>

        {/* Right Column: Info */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-10 bg-surface">
          <div className="space-y-8 pb-16 sm:pb-0">
            {/* Header */}
            <div>
              <p className="text-xs font-bold tracking-[0.3em] uppercase text-text-secondary/60 mb-2">
                {isSecret ? '?????·?????·?????' : (member.nama_kanji || 'Kohi Sekai')}
              </p>
              <h2 className="text-4xl sm:text-5xl font-black text-text-primary tracking-tight">
                {name}
              </h2>
              <p className="text-sm font-bold text-text-secondary mt-2">
                {isSecret ? 'Identitas rahasia' : (member.tagline || 'Idol Profile')}
              </p>
            </div>

            {/* Content */}
            {!isSecret && (
              <div className="space-y-6">
                {member.jikoshoukai && (
                  <div>
                    <h3 className="text-[11px] font-bold tracking-wider text-text-secondary/50 uppercase mb-2">Profile</h3>
                    <p className="text-sm text-text-secondary leading-relaxed">{member.jikoshoukai}</p>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {member.tanggal_lahir && (
                    <div className="bg-background/50 rounded-xl p-4 border border-border/50">
                      <p className="text-[10px] font-bold tracking-wider text-text-secondary/50 uppercase mb-1">Ulang Tahun</p>
                      <p className="text-sm font-bold text-text-primary">{member.tanggal_lahir}</p>
                    </div>
                  )}
                  {member.catatan && (
                    <div className="bg-background/50 rounded-xl p-4 border border-border/50">
                      <p className="text-[10px] font-bold tracking-wider text-text-secondary/50 uppercase mb-1">Catatan</p>
                      <p className="text-sm font-bold text-text-primary">{member.catatan}</p>
                    </div>
                  )}
                </div>

                {/* Social Links */}
                {(member.instagram || member.tiktok || member.twitter) && (
                  <div className="pt-2 flex flex-wrap gap-3">
                    {member.instagram && (() => {
                      const instagramUrl = getInstagramUrl(member.instagram)
                      const instagramLabel = getInstagramDisplay(member.instagram) || member.instagram
                      if (!instagramUrl) return null
                      return (
                        <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-background border border-border text-xs font-bold hover:border-primary hover:text-primary transition-colors min-h-[44px]">
                          <FaInstagram size={14} /> {instagramLabel}
                        </a>
                      )
                    })()}
                    {member.tiktok && (
                      <a href={`https://tiktok.com/${member.tiktok.replace('@', '')}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-background border border-border text-xs font-bold hover:border-primary hover:text-primary transition-colors min-h-[44px]">
                        TikTok
                      </a>
                    )}
                    {member.twitter && (
                      <a href={`https://x.com/${member.twitter.replace('@', '')}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-background border border-border text-xs font-bold hover:border-primary hover:text-primary transition-colors min-h-[44px]">
                        <FaTwitter size={14} /> {member.twitter}
                      </a>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Navigation Controls (Floating Bottom) */}
        <div className="absolute bottom-0 right-0 sm:bottom-6 sm:right-6 w-full sm:w-auto p-4 sm:p-0 bg-surface sm:bg-transparent border-t border-border sm:border-none flex justify-between sm:justify-end gap-3 z-20">
          <button onClick={handlePrev} className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 min-h-[44px] rounded-full bg-background border border-border text-text-secondary hover:text-white hover:border-zinc-500 transition-colors text-xs font-bold">
            <FaArrowLeft size={10} /> Prev
          </button>
          <button onClick={handleNext} className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 min-h-[44px] rounded-full bg-primary text-white hover:bg-primary/90 transition-colors text-xs font-bold">
            Next <FaArrowLeft size={10} className="transform rotate-180" />
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

// === Member Grid Card (Clean Deep Coffee Aesthetic) ===
const MemberGridCard = ({ member, onClick, index }) => {
  const isSecret = false
  const name = isSecret ? 'Secret Member' : (member.nama_panggung || 'Member')
  const imageUrl = member.image_url ? getAssetPath(member.image_url) : null
  const tagline = isSecret ? 'Coming Soon' : (member.tagline || member.role || '')

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.35, delay: index * 0.05 }}
      onClick={() => onClick(member)}
      className="group w-full text-left block rounded-2xl overflow-hidden bg-surface border border-white/10 hover:border-white/30 transition-all duration-300 hover:-translate-y-1 cursor-pointer"
    >
      {/* Photo Frame */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-black/60">
        {imageUrl && !isSecret ? (
          <img
            src={imageUrl}
            alt={name}
            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              e.target.onerror = null
              e.target.src = getAssetPath('/images/members/placeholder.webp')
            }}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-black/50 text-center">
            {isSecret ? (
              <FaLock size={20} className="text-zinc-500 mb-2" />
            ) : (
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg font-black text-white bg-white/10 mb-2">
                {name.charAt(0)}
              </div>
            )}
            <span className="text-[10px] font-bold tracking-widest text-text-secondary uppercase">
              {isSecret ? 'COMING SOON' : 'KOHI SEKAI'}
            </span>
          </div>
        )}
      </div>

      {/* Minimal Info */}
      <div className="p-3.5 sm:p-4 bg-surface">
        <h3 className="text-sm sm:text-base font-bold text-text-primary group-hover:text-primary transition-colors truncate">
          {name}
        </h3>
        {tagline && (
          <p className="text-xs text-text-secondary truncate mt-0.5">
            {tagline}
          </p>
        )}
      </div>
    </motion.div>
  )
}

// In-memory cache for instantaneous, zero-animation page switching
let cachedAboutData = null

// === Main About Page ===
const KSAboutPage = () => {
  const [members, setMembers] = useState(() => cachedAboutData?.members || [])
  const [groupInfo, setGroupInfo] = useState(() => cachedAboutData?.groupInfo || null)
  const [selectedMember, setSelectedMember] = useState(null)
  const [aboutUs, setAboutUs] = useState(() => cachedAboutData?.aboutUs || { title: '', subtitle: '', description: '', images: [], since: '2026' })
  const [newsConfig, setNewsConfig] = useState(() => cachedAboutData?.newsConfig || { news_items: [], news_title: 'News' })
  const [stats, setStats] = useState(() => cachedAboutData?.stats || { members: 0, events: 0, music: 0 })
  const [loading, setLoading] = useState(() => !cachedAboutData)

  useEffect(() => {
    Promise.allSettled([
      api.get('/members'),
      api.get('/config'),
      api.get('/config/stats')
    ]).then(([membersRes, configRes, statsRes]) => {
      let allMembers = []
      let group = null
      if (membersRes.status === 'fulfilled' && membersRes.value.data?.success) {
        const all = membersRes.value.data.data || []
        group = all.find(m => m.member_id === 'group')
        allMembers = all.filter(m => m.member_id !== 'group')
        setGroupInfo(group || null)
        setMembers(allMembers)
      }

      let parsedAboutUs = { title: '', subtitle: '', description: '', images: [], since: '2026' }
      let parsedNewsConfig = { news_items: [], news_title: 'News' }
      if (configRes.status === 'fulfilled' && configRes.value.data?.success) {
        const rawData = configRes.value.data.data || {}
        const configStr = rawData.about_us
        if (configStr) {
          try {
            parsedAboutUs = JSON.parse(configStr)
            setAboutUs(parsedAboutUs)
          } catch (e) { }
        }
        let parsedNewsItems = []
        if (rawData.news_items) {
          try {
            parsedNewsItems = typeof rawData.news_items === 'string' ? JSON.parse(rawData.news_items) : rawData.news_items
          } catch (e) { }
        }
        parsedNewsConfig = {
          news_items: Array.isArray(parsedNewsItems) ? parsedNewsItems : [],
          news_title: rawData.news_title || 'News',
        }
        setNewsConfig(parsedNewsConfig)
      }

      let statsData = { members: 0, events: 0, music: 0 }
      if (statsRes.status === 'fulfilled' && statsRes.value.data?.success) {
        statsData = statsRes.value.data.data || statsData
        setStats(statsData)
      }

      cachedAboutData = {
        members: allMembers,
        groupInfo: group,
        aboutUs: parsedAboutUs,
        newsConfig: parsedNewsConfig,
        stats: statsData,
      }
    }).catch(console.error).finally(() => setLoading(false))
  }, [])

  const placeholderMembers = [
    { id: 'latte', member_id: 'latte', nama_panggung: 'Kohi Latte', tagline: 'Manis seperti latte.', color: 'var(--primary)', nama_kanji: 'コーヒー・ラテ' },
    { id: 'macchiato', member_id: 'macchiato', nama_panggung: 'Kohi Macchiato', tagline: 'Tegas seperti macchiato.', color: 'var(--accent)', nama_kanji: 'コーヒー・マキアート' },
    { id: 'affogato', member_id: 'affogato', nama_panggung: 'Kohi Affogato', tagline: 'Misterius seperti affogato.', color: '#C9A97E', nama_kanji: 'コーヒー・アフォガート' },
  ]

  const displayMembers = members.length > 0 ? members : placeholderMembers

  return (
    <div className="min-h-screen bg-background text-text-primary overflow-x-hidden">
      

      <main>
        {/* === GROUP STORY SECTION === */}
        <section className="relative pt-24 sm:pt-40 pb-12 sm:pb-32 px-4 overflow-hidden bg-background bg-pattern-cross">

          <div className="container mx-auto max-w-7xl relative z-10">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-16">
              {/* Text */}
              <div className="flex-1 w-full text-center lg:text-left">
                {loading ? (
                  <div className="space-y-4 animate-pulse">
                    <div className="h-3 w-20 rounded bg-surface" />
                    <div className="h-14 sm:h-20 w-72 sm:w-96 rounded-2xl bg-surface" />
                    <div className="h-4 w-48 rounded bg-surface" />
                    <div className="space-y-2 pt-2">
                      <div className="h-4 w-full max-w-lg rounded bg-surface" />
                      <div className="h-4 w-5/6 max-w-lg rounded bg-surface" />
                      <div className="h-4 w-4/6 max-w-lg rounded bg-surface" />
                    </div>
                  </div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                  >
                    <p className="text-[10px] sm:text-xs font-black tracking-[0.4em] text-primary uppercase mb-3">About Us</p>
                    <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight text-text-primary leading-none mb-4 sm:mb-6">
                      {aboutUs.title ? (
                        <span dangerouslySetInnerHTML={{ __html: aboutUs.title.replace(/\n/g, '<br />') }} />
                      ) : (
                        <>KOHI<br /><span className="text-primary">SEKAI</span></>
                      )}
                    </h1>
                    <p className="text-sm font-black tracking-[0.3em] text-primary/70 uppercase mb-8">
                      {aboutUs.subtitle || groupInfo?.nama_kanji || 'コーヒーの世界へようこそ'}
                    </p>
                    <p className="text-base sm:text-lg text-text-secondary leading-relaxed max-w-lg whitespace-pre-wrap">
                      {aboutUs.description || groupInfo?.jikoshoukai ||
                        'Kohi Sekai (コーヒー・世界) adalah grup idol Indonesia yang terinspirasi dari budaya kopi Jepang dan semangat idol modern. Nama ini berarti "Dunia Kopi" — tempat di mana tiga rasa yang berbeda berpadu menjadi satu harmoni yang kuat.\n\nSetiap member membawa karakter uniknya sendiri, seperti tiga varian kopi favorit yang tak tergantikan: Latte, Macchiato, dan Affogato.'
                      }
                    </p>
                  </motion.div>
                )}
              </div>

              {/* Decorative visual */}
              {loading ? (
                <div className="w-full max-w-md lg:w-[460px] aspect-video rounded-3xl bg-surface animate-pulse mx-auto" />
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
                  className="w-full lg:w-auto flex justify-center"
                >
                  <GroupPhotoCarousel images={aboutUs.images} />
                </motion.div>
              )}
            </div>
          </div>
        </section>

        {/* Milestones strip - Solid Deep Coffee Stat Cards */}
        <section className="py-10 sm:py-16 px-4 bg-surface/40 border-y border-white/5 bg-pattern-grid overflow-hidden">
          <div className="container mx-auto max-w-6xl">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
              {[
                { label: 'Member', value: stats.members, sub: 'Talenta Aktif' },
                { label: 'Event', value: stats.events, sub: 'Panggung & Live' },
                { label: 'Lagu', value: stats.music, sub: 'Rilisan Single' },
                { label: 'Since', value: aboutUs.since || '2026', sub: 'Yogyakarta', isString: true },
              ].map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.08, duration: 0.4 }}
                    className="bg-surface border border-border hover:border-primary/40 rounded-2xl p-4 sm:p-6 flex flex-col items-center justify-center text-center relative group transition-colors shadow-sm"
                  >
                    {/* Top subtle highlight */}
                    <div className="absolute top-0 inset-x-4 h-px bg-primary/20 group-hover:bg-primary/50 transition-colors" />

                    {/* Number / Value */}
                    <p className="text-2xl sm:text-4xl md:text-5xl font-black text-primary leading-none tracking-tight">
                      {stat.isString ? stat.value : <AnimatedCounter from={0} to={stat.value} />}
                    </p>

                    {/* Stat Label */}
                    <p className="text-xs sm:text-sm font-black tracking-wider text-text-primary uppercase mt-2">
                      {stat.label}
                    </p>

                    {/* Micro subtext */}
                    <p className="text-[10px] sm:text-xs text-text-secondary mt-1 font-medium">
                      {stat.sub}
                    </p>
                  </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* === MEMBERS SECTION === */}
        <section className="py-20 sm:py-32 px-4 bg-background bg-pattern-dots relative overflow-hidden">
          <div className="container mx-auto max-w-7xl flex flex-col items-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-12 sm:mb-16 text-center flex flex-col items-center"
            >
              <p className="text-xs font-black tracking-[0.5em] text-primary uppercase mb-3">
                {aboutUs.members_badge || 'Members'}
              </p>
              <h2 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tighter text-text-primary leading-none text-center">
                {aboutUs.members_title ? (
                  aboutUs.members_title.includes('\n') ? (
                    aboutUs.members_title.split('\n').map((line, idx) => (
                      <span key={idx}>
                        {idx > 0 && <br />}
                        <span className={idx % 2 === 1 ? 'text-primary' : ''}>{line}</span>
                      </span>
                    ))
                  ) : (
                    aboutUs.members_title
                  )
                ) : (
                  <>TIGA<br /><span className="text-primary">RASA KOPI</span></>
                )}
              </h2>
              <p className="text-text-secondary mt-4 max-w-md text-center">
                {aboutUs.members_desc || 'Klik pada member untuk melihat profil lengkap.'}
              </p>
            </motion.div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 w-full max-w-4xl mx-auto">
                {[1, 2, 3].map(i => (
                  <div key={i} className="w-full aspect-[4/5] rounded-2xl bg-surface animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 w-full max-w-4xl mx-auto">
                {displayMembers.map((member, i) => (
                  <MemberGridCard
                    key={member.id || member.member_id || i}
                    member={member}
                    index={i}
                    onClick={setSelectedMember}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* === NEWS SECTION === */}
        <KSNewsSection config={newsConfig} />
      </main>

      <FooterWithConfig />

      {/* Member Detail Modal */}
      <AnimatePresence>
        {selectedMember && (
          <MemberDetail member={selectedMember} members={displayMembers} onNavigate={setSelectedMember} onClose={() => setSelectedMember(null)} />
        )}
      </AnimatePresence>
    </div>
  )
}

export default KSAboutPage
