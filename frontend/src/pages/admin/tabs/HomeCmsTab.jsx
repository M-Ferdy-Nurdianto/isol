import React, { useState, useEffect } from 'react'
import api from '../../../lib/api'
import { showToast } from '../../../lib/toast'
import { getAssetPath } from '../../../lib/pathUtils'
import { FaSave, FaUpload, FaTrash, FaPlus, FaCrop } from 'react-icons/fa'
import ImageCropperModal from '../modals/ImageCropperModal'
import DragDropZone from '../components/DragDropZone'
import { formatNewsDateTime, resolveNewsTimestamp } from '../../../shared/newsUtils'
import { adminTabCache } from '../adminTabCache'

const DEFAULT_SECTION_LABELS = {
  upcoming_title: 'Upcoming Event',
  upcoming_desc: '',
  members_title: 'Members',
  music_title: 'Music',
  merch_title: 'Cheki & Merch',
  merch_cheki_desc: 'Pilih member favoritmu dan pesan tiket cheki langsung melalui Shop.',
  leaderboard_title: 'Leaderboard',
  leaderboard_desc: 'Podium apresiasi untuk para kolektor cheki resmi Kohi Sekai.',
  faq_title: 'FAQ',
  faq_desc: 'Hal-hal yang paling sering ditanyakan seputar event, cheki, dan merch Kohi Sekai.',
  contact_title: 'Ingin bekerja sama dengan Kohi Sekai?',
  contact_desc: 'Untuk keperluan event, booking panggung, atau kolaborasi, silakan hubungi tim manajemen Kohi Sekai.',
  social_desc: 'Ikuti update panggung, konten behind the scenes, dan aktivitas harian Kohi Sekai.',
}

const DEFAULT_SHOP_SETTINGS = {
  cheki_desc: 'Pilih tanggal event pada kalender di bawah, tentukan member favoritmu, lalu pesan tiket 2-Shot Cheki langsung ke halaman checkout.',
  lineup_title: 'Member Cheki Lineup',
  lineup_desc: 'Pilih member favoritmu untuk sesi 2-Shot Cheki di event terpilih.',
  grup_title: 'Cheki Grup (Semua Member)',
  grup_desc: 'Foto polaroid eksklusif bersama seluruh member Kohi Sekai dalam satu frame kenangan.',
  merch_desc: 'Koleksi merchandise resmi Kohi Sekai untuk menemani keseharian dan momen live show bersama.',
  past_stages_title: 'PAST STAGES',
}

const DEFAULT_MUSIC_SETTINGS = {
  hero_desc: 'Setiap lagu Kohi Sekai menyimpan cerita hangat yang menemani harimu, seperti secangkir kopi favorit di meja pertama.',
  spotify_title: 'Spotify Releases',
  youtube_title: 'Watch On YouTube',
  artist_desc: 'Ikuti halaman artis Kohi Sekai untuk mendapat notifikasi saat single berikutnya dirilis.',
}

const UnsavedBadge = ({ show }) =>
  show ? (
    <span className="inline-flex items-center rounded-lg border border-[var(--warning)]/50 bg-[var(--warning)]/15 px-2.5 py-1 text-[11px] font-bold text-[var(--warning)]">
      Ada perubahan belum disimpan
    </span>
  ) : null

const HomeCmsTab = () => {
  const [subTab, setSubTab] = useState('hero')
  const [loading, setLoading] = useState(!adminTabCache.homeConfig)
  const [saving, setSaving] = useState(false)
  const [uploadingGroupPhoto, setUploadingGroupPhoto] = useState(false)
  const [cropModalOpen, setCropModalOpen] = useState(false)
  const [cropImageSrc, setCropImageSrc] = useState(null)

  const [aboutCropModalOpen, setAboutCropModalOpen] = useState(false)
  const [aboutCropImageSrc, setAboutCropImageSrc] = useState(null)
  const [aboutCropIndex, setAboutCropIndex] = useState(null)

  const [heroSection, setHeroSection] = useState({
    title: '',
    subtitle: '',
    tagline: '',
  })
  const [sectionLabels, setSectionLabels] = useState(DEFAULT_SECTION_LABELS)
  const [eventsSection, setEventsSection] = useState({ empty_text: '' })
  const [shopSettings, setShopSettings] = useState(DEFAULT_SHOP_SETTINGS)
  const [musicSettings, setMusicSettings] = useState(DEFAULT_MUSIC_SETTINGS)
  const [newsTitle, setNewsTitle] = useState('News')
  const [newsItems, setNewsItems] = useState([])
  const [uploadingNewsIndex, setUploadingNewsIndex] = useState(null)
  const [socialLinks, setSocialLinks] = useState([
    { platform: 'Instagram', url: '' },
    { platform: 'TikTok', url: '' },
    { platform: 'YouTube', url: '' },
    { platform: 'Twitter', url: '' },
    { platform: 'WhatsApp', url: '' },
    { platform: 'Spotify', url: '' },
    { platform: 'Discord', url: '' },
    { platform: 'Facebook', url: '' },
  ])
  const [faqItems, setFaqItems] = useState([{ q: '', a: '' }])
  const [faqCp, setFaqCp] = useState({ name: '', phone: '', email: '', note: '' })
  const [footerSection, setFooterSection] = useState({
    brand_description: '',
    copyright_text: '',
    location: '',
    creator_text: '@ikifer',
    creator_url: 'https://instagram.com/ikifer',
  })
  const [groupPhoto, setGroupPhoto] = useState({ url: '', overlay_text: '' })
  const [aboutUs, setAboutUs] = useState({
    title: '',
    subtitle: '',
    description: '',
    location: 'Yogyakarta',
    since: '2026',
    carousel_caption: '',
    images: [],
    members_title: 'Members',
    members_desc: '',
    journey_title: 'STAGE JOURNEY',
    journey_desc: 'Rekam jejak panggung dan momen kebersamaan Kohi Sekai dari kota ke kota.',
  })

  const [snapshots, setSnapshots] = useState({})

  useEffect(() => {
    if (adminTabCache.homeConfig) {
      applyConfigData(adminTabCache.homeConfig)
    }
    fetchConfig({ silent: Boolean(adminTabCache.homeConfig) })
  }, [])

  const applyConfigData = async (configData) => {
    if (!configData) return

    const parseJson = (val) => {
      if (!val) return {}
      if (typeof val === 'string') {
        try { return JSON.parse(val) } catch { return {} }
      }
      return val
    }

    const rawHero = parseJson(configData.hero_settings) || {}
    const nextHero = {
      title: rawHero.title || 'KOHI SEKAI',
      subtitle: rawHero.subtitle || 'Tiga rasa, satu dunia. Kohi Sekai hadir membawa energi idol yang hangat, kuat, dan penuh semangat.',
      tagline: rawHero.tagline || 'WE ARE',
    }
    setHeroSection(nextHero)

    const rawLabels = parseJson(configData.section_labels) || {}
    const {
      upcoming_cta: _unusedUpcomingCta,
      members_cta: _unusedMembersCta,
      music_cta: _unusedMusicCta,
      merch_cta: _unusedMerchCta,
      ...restLabels
    } = rawLabels
    const nextLabels = {
      ...DEFAULT_SECTION_LABELS,
      ...restLabels,
      members_title: rawLabels.members_title || rawLabels.members_label || DEFAULT_SECTION_LABELS.members_title,
    }
    setSectionLabels(nextLabels)

    const rawEventsSec = parseJson(configData.events_section) || {}
    const nextEventsSec = {
      empty_text: rawEventsSec.empty_text || '',
    }
    setEventsSection(nextEventsSec)

    const rawShop = parseJson(configData.shop_settings) || {}
    const nextShop = { ...DEFAULT_SHOP_SETTINGS, ...rawShop }
    setShopSettings(nextShop)

    const rawMusic = parseJson(configData.music_settings) || {}
    const nextMusic = { ...DEFAULT_MUSIC_SETTINGS, ...rawMusic }
    setMusicSettings(nextMusic)

    const nextNewsTitle = configData.news_title || 'News'
    setNewsTitle(nextNewsTitle)
    const parsedNews = parseJson(configData.news_items)
    const nextNewsItems = Array.isArray(parsedNews) ? parsedNews : []
    setNewsItems(nextNewsItems)

    const parsedSocial = parseJson(configData.social_links)
    const defaultPlatforms = ['Instagram', 'TikTok', 'YouTube', 'Twitter', 'WhatsApp', 'Spotify', 'Discord', 'Facebook']
    const initialSocials = defaultPlatforms.map((platform) => {
      const existing = Array.isArray(parsedSocial)
        ? parsedSocial.find((s) => s.platform === platform || (platform === 'Twitter' && (s.platform === 'Twitter / X' || s.platform === 'Twitter')))
        : null
      return { platform, url: existing ? existing.url : '' }
    })
    setSocialLinks(initialSocials)

    const parsedFaq = parseJson(configData.faq_items)
    let nextFaqItems = [{ q: '', a: '' }]
    if (Array.isArray(parsedFaq) && parsedFaq.length > 0) {
      nextFaqItems = parsedFaq
    } else {
      try {
        const faqRes = await api.get('/faqs')
        if (faqRes.data?.data && faqRes.data.data.length > 0) {
          nextFaqItems = faqRes.data.data.map((f) => ({ q: f.tanya || f.q || '', a: f.jawab || f.a || '' }))
        }
      } catch {
      }
    }
    setFaqItems(nextFaqItems)

    const parsedCp = parseJson(configData.faq_cp) || {}
    const nextFaqCp = {
      name: parsedCp.name || '',
      phone: parsedCp.phone || '',
      email: parsedCp.email || '',
      note: parsedCp.note || '',
    }
    setFaqCp(nextFaqCp)

    const rawFooter = parseJson(configData.footer_settings) || {}
    const nextFooter = {
      brand_description: rawFooter.brand_description || '',
      copyright_text: rawFooter.copyright_text || '',
      location: rawFooter.location || '',
      creator_text: rawFooter.creator_text || '@ikifer',
      creator_url: rawFooter.creator_url || 'https://instagram.com/ikifer',
    }
    setFooterSection(nextFooter)

    const rawGroupPhoto = parseJson(configData.group_photo) || {}
    const groupUrl = rawGroupPhoto.url && !rawGroupPhoto.url.includes('placeholder')
      ? rawGroupPhoto.url
      : '/images/members/group.webp'
    const nextGroupPhoto = {
      url: groupUrl,
      overlay_text: rawGroupPhoto.overlay_text || 'KOHI SEKAI',
    }
    setGroupPhoto(nextGroupPhoto)

    const rawAbout = parseJson(configData.about_us) || {}
    const cleanMembersDesc = /klik\s+pada\s+member/i.test(String(rawAbout.members_desc || ''))
      ? ''
      : (rawAbout.members_desc || '')
    const rawAboutMembersTitle = String(rawAbout.members_title || '').trim()
    const nextAboutUs = {
      title: rawAbout.title || 'ABOUT\nKOHI SEKAI',
      subtitle: rawAbout.subtitle || 'Japanese-Style Idol Group dari Yogyakarta',
      description: rawAbout.description || '',
      location: rawAbout.location || 'Yogyakarta',
      since: rawAbout.since || '2026',
      carousel_caption: rawAbout.carousel_caption || '',
      images: Array.isArray(rawAbout.images) ? rawAbout.images : [],
      members_title: !rawAboutMembersTitle || /^tiga\s+rasa\s+kopi$/i.test(rawAboutMembersTitle) ? 'Members' : rawAboutMembersTitle,
      members_desc: cleanMembersDesc,
      journey_title: rawAbout.journey_title || 'STAGE JOURNEY',
      journey_desc: rawAbout.journey_desc || 'Rekam jejak panggung dan momen kebersamaan Kohi Sekai dari kota ke kota.',
    }
    setAboutUs(nextAboutUs)

    setSnapshots({
      hero: JSON.stringify(nextHero),
      groupPhoto: JSON.stringify(nextGroupPhoto),
      homeSections: JSON.stringify({ sectionLabels: nextLabels, eventsSection: nextEventsSec }),
      about: JSON.stringify(nextAboutUs),
      shopMusic: JSON.stringify({ shopSettings: nextShop, musicSettings: nextMusic }),
      news: JSON.stringify({ newsTitle: nextNewsTitle, newsItems: nextNewsItems }),
      faq: JSON.stringify({ faqItems: nextFaqItems, faqCp: nextFaqCp }),
      social: JSON.stringify(initialSocials),
      footer: JSON.stringify(nextFooter),
    })
  }

  const fetchConfig = async ({ silent = false } = {}) => {
    try {
      if (!silent) setLoading(true)
      const res = await api.get('/config')
      const configData = res.data?.data || {}
      adminTabCache.homeConfig = configData
      applyConfigData(configData)
    } catch (err) {
      console.error(err)
    } finally {
      if (!silent) setLoading(false)
    }
  }

  const handleSave = async (key, value) => {
    try {
      setSaving(true)
      await api.patch('/config', { [key]: JSON.stringify(value) })
      showToast.success('Konfigurasi berhasil disimpan!')
      fetchConfig()
    } catch {
      showToast.error('Gagal menyimpan konfigurasi')
    } finally {
      setSaving(false)
    }
  }

  const handleSaveHomeSections = async () => {
    try {
      setSaving(true)
      await api.patch('/config', {
        section_labels: JSON.stringify(sectionLabels),
        events_section: JSON.stringify(eventsSection),
      })
      showToast.success('Teks section Home berhasil disimpan!')
      fetchConfig()
    } catch {
      showToast.error('Gagal menyimpan teks section Home')
    } finally {
      setSaving(false)
    }
  }

  const handleSaveShopAndMusic = async () => {
    try {
      setSaving(true)
      await api.patch('/config', {
        shop_settings: JSON.stringify(shopSettings),
        music_settings: JSON.stringify(musicSettings),
      })
      showToast.success('Pengaturan teks Shop & Music berhasil disimpan!')
      fetchConfig()
    } catch {
      showToast.error('Gagal menyimpan pengaturan Shop & Music')
    } finally {
      setSaving(false)
    }
  }

  const handleSaveFaq = async () => {
    const filtered = faqItems.filter((item) => item.q.trim() !== '' && item.a.trim() !== '')
    try {
      setSaving(true)
      await api.patch('/config', {
        faq_items: JSON.stringify(filtered),
        faq_cp: JSON.stringify(faqCp),
      })
      showToast.success('FAQ & Kontak berhasil disimpan!')
      fetchConfig()
    } catch (err) {
      console.error(err)
      showToast.error('Gagal menyimpan FAQ & Kontak')
    } finally {
      setSaving(false)
    }
  }

  const handleAddFaqItem = () => {
    setFaqItems([...faqItems, { q: '', a: '' }])
  }

  const handleRemoveFaqItem = (index) => {
    const newItems = [...faqItems]
    newItems.splice(index, 1)
    if (newItems.length === 0) newItems.push({ q: '', a: '' })
    setFaqItems(newItems)
  }

  const handleChangeFaqItem = (index, field, value) => {
    const newItems = [...faqItems]
    newItems[index][field] = value
    setFaqItems(newItems)
  }

  const handleSaveSocial = async () => {
    try {
      setSaving(true)
      await api.patch('/config', {
        social_links: JSON.stringify(socialLinks),
      })
      showToast.success('Social Links berhasil disimpan!')
      fetchConfig()
    } catch {
      showToast.error('Gagal menyimpan Social Links')
    } finally {
      setSaving(false)
    }
  }

  const updateSocialLink = (index, field, value) => {
    const newLinks = [...socialLinks]
    newLinks[index][field] = value
    setSocialLinks(newLinks)
  }

  const handleGroupPhotoFileSelect = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setCropImageSrc(reader.result)
      setCropModalOpen(true)
    }
    reader.readAsDataURL(file)
  }

  const handleGroupPhotoCropComplete = async (file) => {
    setCropModalOpen(false)
    setCropImageSrc(null)
    if (!file) return
    try {
      setUploadingGroupPhoto(true)
      const formData = new FormData()
      formData.append('file', file)
      const res = await api.post('/upload/member-image?type=hero', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      const imageUrl = res.data?.data?.url
      if (imageUrl) {
        setGroupPhoto((prev) => {
          const updated = { ...prev, url: imageUrl }
          handleSave('group_photo', updated)
          return updated
        })
      }
    } catch {
      showToast.error('Gagal upload foto grup')
    } finally {
      setUploadingGroupPhoto(false)
    }
  }

  const handleNewsImageUpload = async (e, index) => {
    const file = e.target?.files?.[0]
    if (!file) return
    try {
      setUploadingNewsIndex(index)
      const formData = new FormData()
      formData.append('file', file)
      const res = await api.post('/upload/member-image?type=news', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      const imageUrl = res.data?.data?.url
      if (imageUrl) {
        setNewsItems((prev) => prev.map((it, i) => (i === index ? { ...it, image_url: imageUrl } : it)))
        showToast.success('Gambar berita diperbarui! Klik Simpan untuk menerapkan.')
      }
    } catch {
      showToast.error('Gagal upload foto berita')
    } finally {
      setUploadingNewsIndex(null)
      if (e.target && typeof e.target.value === 'string') {
        try { e.target.value = '' } catch {}
      }
    }
  }

  const handleAboutFileSelect = (e) => {
    const file = e.target?.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setAboutCropImageSrc(reader.result)
      setAboutCropIndex(null)
      setAboutCropModalOpen(true)
    }
    reader.readAsDataURL(file)
  }

  const handleEditAboutCrop = (index) => {
    const imgUrl = aboutUs.images?.[index]
    if (!imgUrl) return
    setAboutCropImageSrc(getAssetPath(imgUrl))
    setAboutCropIndex(index)
    setAboutCropModalOpen(true)
  }

  const handleAboutCropComplete = async (croppedFile) => {
    setAboutCropModalOpen(false)
    setAboutCropImageSrc(null)
    if (!croppedFile) return
    try {
      setSaving(true)
      const formData = new FormData()
      formData.append('file', croppedFile)
      const res = await api.post('/upload/member-image?type=about', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      const imageUrl = res.data?.data?.url
      if (imageUrl) {
        setAboutUs((prev) => {
          const newImages = [...(prev.images || [])]
          if (aboutCropIndex !== null && aboutCropIndex >= 0) {
            newImages[aboutCropIndex] = imageUrl
          } else {
            newImages.push(imageUrl)
          }
          return { ...prev, images: newImages.slice(0, 3) }
        })

        setTimeout(() => {
          setAboutUs((current) => {
            handleSave('about_us', current)
            return current
          })
        }, 100)

        showToast.success('Foto carousel berhasil di-crop & disimpan!')
      }
    } catch {
      showToast.error('Gagal memproses & upload foto')
    } finally {
      setSaving(false)
      setAboutCropIndex(null)
    }
  }

  const removeAboutImage = (index) => {
    setAboutUs((prev) => {
      const newImages = [...(prev.images || [])]
      newImages.splice(index, 1)
      const updated = { ...prev, images: newImages }
      handleSave('about_us', updated)
      return updated
    })
  }

  const addNewsItem = () => {
    if (newsItems.length >= 9) {
      showToast.error('Maksimal 9 berita')
      return
    }
    setNewsItems([
      ...newsItems,
      { id: Date.now().toString(), title: '', image_url: '', ig_link: '', created_at: '', _isDraft: true },
    ])
  }

  const removeNewsItem = (index) => {
    setNewsItems(newsItems.filter((_, i) => i !== index))
  }

  const updateNewsItem = (index, field, value) => {
    const newItems = [...newsItems]
    newItems[index][field] = value
    setNewsItems(newItems)
  }

  const handleSaveNews = async () => {
    try {
      setSaving(true)
      const nowIso = new Date().toISOString()
      const stampedNews = (Array.isArray(newsItems) ? newsItems : []).map((it) => {
        const { _isDraft, ...rest } = it || {}
        const existingTs = _isDraft ? '' : resolveNewsTimestamp(it)
        return {
          ...rest,
          created_at: existingTs || nowIso,
        }
      })
      await api.patch('/config', {
        news_title: newsTitle,
        news_items: JSON.stringify(stampedNews),
      })
      setNewsItems(stampedNews)
      showToast.success('Berita berhasil disimpan!')
      fetchConfig()
    } catch {
      showToast.error('Gagal menyimpan berita')
    } finally {
      setSaving(false)
    }
  }

  const isDirtyHero = Boolean(snapshots.hero && snapshots.hero !== JSON.stringify(heroSection))
  const isDirtyGroupPhoto = Boolean(snapshots.groupPhoto && snapshots.groupPhoto !== JSON.stringify(groupPhoto))
  const isDirtyHomeSections = Boolean(
    snapshots.homeSections &&
      snapshots.homeSections !== JSON.stringify({ sectionLabels, eventsSection })
  )
  const isDirtyAbout = Boolean(snapshots.about && snapshots.about !== JSON.stringify(aboutUs))
  const isDirtyShopMusic = Boolean(
    snapshots.shopMusic && snapshots.shopMusic !== JSON.stringify({ shopSettings, musicSettings })
  )
  const isDirtyNews = Boolean(snapshots.news && snapshots.news !== JSON.stringify({ newsTitle, newsItems }))
  const isDirtyFaq = Boolean(snapshots.faq && snapshots.faq !== JSON.stringify({ faqItems, faqCp }))
  const isDirtySocial = Boolean(snapshots.social && snapshots.social !== JSON.stringify(socialLinks))
  const isDirtyFooter = Boolean(snapshots.footer && snapshots.footer !== JSON.stringify(footerSection))

  const tabs = [
    { id: 'hero', label: 'Home & Hero', dirty: isDirtyHero || isDirtyGroupPhoto || isDirtyHomeSections },
    { id: 'about', label: 'About Us', dirty: isDirtyAbout },
    { id: 'shop_music', label: 'Shop & Music', dirty: isDirtyShopMusic },
    { id: 'news', label: 'News', dirty: isDirtyNews },
    { id: 'faq', label: 'FAQ & Contact', dirty: isDirtyFaq },
    { id: 'social', label: 'Social Media', dirty: isDirtySocial },
    { id: 'footer', label: 'Footer', dirty: isDirtyFooter },
  ]

  const inputClass =
    'w-full bg-[var(--input-bg)] border border-[var(--input-border)] rounded-lg px-3.5 py-2.5 text-[14px] font-medium text-[var(--text-primary)] placeholder:text-[var(--input-placeholder)] focus:border-[var(--input-focus)] focus:outline-none transition-colors'
  const textareaClass = `${inputClass} resize-y leading-relaxed`
  const saveBtnClass =
    'inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white transition-opacity hover:opacity-95 disabled:opacity-60'
  const groupCardClass = 'space-y-4 rounded-xl border border-[var(--border-sub)] bg-[var(--surface-sub)] p-4 sm:p-5'

  if (loading) return <div className="py-10 text-center">Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 rounded-2xl border border-border bg-surface p-4">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-[13px] font-bold transition-colors ${
              subTab === t.id
                ? 'bg-primary text-white shadow-sm'
                : 'border border-[var(--input-border)] bg-[var(--subtab-bg,var(--background))] text-[var(--text-primary)] hover:border-primary hover:text-[var(--primary-text)]'
            }`}
          >
            <span>{t.label}</span>
            {t.dirty && (
              <span
                className={`h-2 w-2 rounded-full ${
                  subTab === t.id ? 'bg-white' : 'bg-[var(--warning)]'
                }`}
                title="Ada perubahan belum disimpan"
              />
            )}
          </button>
        ))}
      </div>

      {subTab === 'hero' && (
        <div className="space-y-6">
          <div className="space-y-4 rounded-2xl border border-border bg-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <div>
                <h2 className="text-lg font-bold text-[var(--text-primary)]">Hero — Tagline, Judul &amp; Deskripsi</h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Teks pembuka utama pada bagian paling atas halaman Home.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <UnsavedBadge show={isDirtyHero} />
                <button
                  onClick={() => handleSave('hero_settings', heroSection)}
                  disabled={saving}
                  className={saveBtnClass}
                >
                  <FaSave /> Simpan Hero
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Tagline Kecil</label>
                <input
                  type="text"
                  value={heroSection.tagline}
                  onChange={(e) => setHeroSection({ ...heroSection, tagline: e.target.value })}
                  className={inputClass}
                  placeholder="WE ARE"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Judul Utama</label>
                <input
                  type="text"
                  value={heroSection.title}
                  onChange={(e) => setHeroSection({ ...heroSection, title: e.target.value })}
                  className={inputClass}
                  placeholder="KOHI SEKAI"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Deskripsi Hero</label>
              <textarea
                rows={2}
                value={heroSection.subtitle}
                onChange={(e) => setHeroSection({ ...heroSection, subtitle: e.target.value })}
                className={textareaClass}
                placeholder="Tiga rasa, satu dunia..."
              />
            </div>
          </div>

          <div className="space-y-5 rounded-2xl border border-border bg-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <div>
                <h3 className="text-lg font-bold text-[var(--text-primary)]">Foto Grup Hero (16:9 Landscape)</h3>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Ditampilkan di sisi kanan Hero Home dan di banner Contact Home.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <UnsavedBadge show={isDirtyGroupPhoto} />
                <button
                  onClick={() => handleSave('group_photo', groupPhoto)}
                  disabled={saving}
                  className={saveBtnClass}
                >
                  <FaSave /> Simpan Foto &amp; Caption
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-[var(--text-secondary)]">Preview Saat Ini</label>
                <div className="flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl border-[1.5px] border-dashed border-[var(--border-dashed)] bg-[var(--surface-sub)]">
                  {groupPhoto.url ? (
                    <img
                      src={groupPhoto.url.startsWith('http') ? groupPhoto.url : getAssetPath(groupPhoto.url)}
                      alt="Hero Group"
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        e.target.onerror = null
                        e.target.src = getAssetPath('/images/members/group.webp')
                      }}
                    />
                  ) : (
                    <span className="text-xs text-[var(--text-secondary)]">Belum ada gambar</span>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-xs font-bold text-[var(--text-secondary)]">
                    Upload Foto Baru (Otomatis WebP &amp; Crop 16:9)
                  </label>
                  <DragDropZone onFileDrop={handleGroupPhotoFileSelect} className="w-full">
                    {({ isDragging }) => (
                      <label
                        className={`flex w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed px-4 py-5 text-center transition-colors ${
                          isDragging
                            ? 'border-primary bg-primary/15 text-[var(--primary-text)]'
                            : 'border-[var(--border-dashed)] bg-[var(--surface-sub)] text-[var(--primary-text)] hover:border-primary hover:bg-primary/10'
                        }`}
                      >
                        <FaUpload className="text-base" />
                        <span className="text-sm font-bold">
                          {uploadingGroupPhoto ? 'Mengunggah Foto...' : 'Pilih File / Tarik Ke Sini'}
                        </span>
                        <span className="text-[11px] text-[var(--text-secondary)]">
                          Format PNG/JPG/WebP · otomatis crop 16:9
                        </span>
                        <input
                          type="file"
                          className="hidden"
                          accept="image/*"
                          onChange={handleGroupPhotoFileSelect}
                          disabled={uploadingGroupPhoto}
                        />
                      </label>
                    )}
                  </DragDropZone>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                    Label Caption Bar Bawah Foto
                  </label>
                  <input
                    type="text"
                    value={groupPhoto.overlay_text || ''}
                    onChange={(e) => setGroupPhoto({ ...groupPhoto, overlay_text: e.target.value })}
                    className={inputClass}
                    placeholder="KOHI SEKAI"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-5 rounded-2xl border border-border bg-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <div>
                <h3 className="text-lg font-bold text-[var(--text-primary)]">Judul &amp; Teks Section Halaman Home</h3>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Dikelompokkan per section sesuai urutan tampilan di halaman Home.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <UnsavedBadge show={isDirtyHomeSections} />
                <button
                  onClick={handleSaveHomeSections}
                  disabled={saving}
                  className={saveBtnClass}
                >
                  <FaSave /> Simpan Teks Home
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div className={groupCardClass}>
                <div className="border-b border-border pb-2.5">
                  <h4 className="text-sm font-bold text-[var(--text-primary)]">1. Upcoming Event</h4>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Judul Section</label>
                    <input
                      type="text"
                      value={sectionLabels.upcoming_title || ''}
                      onChange={(e) => setSectionLabels({ ...sectionLabels, upcoming_title: e.target.value })}
                      className={inputClass}
                      placeholder="Upcoming Event"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                      Deskripsi Section (opsional)
                    </label>
                    <textarea
                      rows={2}
                      value={sectionLabels.upcoming_desc || ''}
                      onChange={(e) => setSectionLabels({ ...sectionLabels, upcoming_desc: e.target.value })}
                      className={textareaClass}
                      placeholder="Kosongkan jika tidak perlu subteks..."
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                      Teks Saat Jadwal Kosong
                    </label>
                    <textarea
                      rows={2}
                      value={eventsSection.empty_text || ''}
                      onChange={(e) => setEventsSection({ ...eventsSection, empty_text: e.target.value })}
                      className={textareaClass}
                      placeholder="Pantau social media Kohi Sekai untuk info event terbaru."
                    />
                  </div>
                </div>
              </div>

              <div className={groupCardClass}>
                <div className="border-b border-border pb-2.5">
                  <h4 className="text-sm font-bold text-[var(--text-primary)]">2. Members</h4>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Judul Section</label>
                  <input
                    type="text"
                    value={sectionLabels.members_title || ''}
                    onChange={(e) => setSectionLabels({ ...sectionLabels, members_title: e.target.value })}
                    className={inputClass}
                    placeholder="Members"
                  />
                </div>
              </div>

              <div className={groupCardClass}>
                <div className="border-b border-border pb-2.5">
                  <h4 className="text-sm font-bold text-[var(--text-primary)]">3. Music</h4>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Judul Section</label>
                  <input
                    type="text"
                    value={sectionLabels.music_title || ''}
                    onChange={(e) => setSectionLabels({ ...sectionLabels, music_title: e.target.value })}
                    className={inputClass}
                    placeholder="Music"
                  />
                </div>
              </div>

              <div className={groupCardClass}>
                <div className="border-b border-border pb-2.5">
                  <h4 className="text-sm font-bold text-[var(--text-primary)]">4. Cheki &amp; Merch</h4>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                  <div className="md:col-span-4">
                    <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Judul Section</label>
                    <input
                      type="text"
                      value={sectionLabels.merch_title || ''}
                      onChange={(e) => setSectionLabels({ ...sectionLabels, merch_title: e.target.value })}
                      className={inputClass}
                      placeholder="Cheki & Merch"
                    />
                  </div>
                  <div className="md:col-span-8">
                    <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                      Subteks Strip 2-Shot Cheki
                    </label>
                    <textarea
                      rows={2}
                      value={sectionLabels.merch_cheki_desc || ''}
                      onChange={(e) => setSectionLabels({ ...sectionLabels, merch_cheki_desc: e.target.value })}
                      className={textareaClass}
                    />
                  </div>
                </div>
              </div>

              <div className={groupCardClass}>
                <div className="border-b border-border pb-2.5">
                  <h4 className="text-sm font-bold text-[var(--text-primary)]">5. Leaderboard</h4>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                  <div className="md:col-span-4">
                    <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Judul Section</label>
                    <input
                      type="text"
                      value={sectionLabels.leaderboard_title || ''}
                      onChange={(e) => setSectionLabels({ ...sectionLabels, leaderboard_title: e.target.value })}
                      className={inputClass}
                      placeholder="Leaderboard"
                    />
                  </div>
                  <div className="md:col-span-8">
                    <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Deskripsi</label>
                    <textarea
                      rows={2}
                      value={sectionLabels.leaderboard_desc || ''}
                      onChange={(e) => setSectionLabels({ ...sectionLabels, leaderboard_desc: e.target.value })}
                      className={textareaClass}
                    />
                  </div>
                </div>
              </div>

              <div className={groupCardClass}>
                <div className="border-b border-border pb-2.5">
                  <h4 className="text-sm font-bold text-[var(--text-primary)]">6. FAQ</h4>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                  <div className="md:col-span-4">
                    <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Judul Section</label>
                    <input
                      type="text"
                      value={sectionLabels.faq_title || ''}
                      onChange={(e) => setSectionLabels({ ...sectionLabels, faq_title: e.target.value })}
                      className={inputClass}
                      placeholder="FAQ"
                    />
                  </div>
                  <div className="md:col-span-8">
                    <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Deskripsi</label>
                    <textarea
                      rows={2}
                      value={sectionLabels.faq_desc || ''}
                      onChange={(e) => setSectionLabels({ ...sectionLabels, faq_desc: e.target.value })}
                      className={textareaClass}
                    />
                  </div>
                </div>
              </div>

              <div className={groupCardClass}>
                <div className="border-b border-border pb-2.5">
                  <h4 className="text-sm font-bold text-[var(--text-primary)]">7. Contact &amp; Social Media</h4>
                  <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                    Daftar nomor kontak WhatsApp/Email manajemen diatur di tab{' '}
                    <button
                      type="button"
                      onClick={() => setSubTab('faq')}
                      className="font-bold text-[var(--primary-text)] underline"
                    >
                      FAQ &amp; Contact
                    </button>
                    , dan URL akun media sosial diatur di tab{' '}
                    <button
                      type="button"
                      onClick={() => setSubTab('social')}
                      className="font-bold text-[var(--primary-text)] underline"
                    >
                      Social Media
                    </button>
                    .
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                      Judul Banner Kerja Sama
                    </label>
                    <input
                      type="text"
                      value={sectionLabels.contact_title || ''}
                      onChange={(e) => setSectionLabels({ ...sectionLabels, contact_title: e.target.value })}
                      className={inputClass}
                      placeholder="Ingin bekerja sama dengan Kohi Sekai?"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                      Deskripsi Banner Kerja Sama
                    </label>
                    <textarea
                      rows={2}
                      value={sectionLabels.contact_desc || ''}
                      onChange={(e) => setSectionLabels({ ...sectionLabels, contact_desc: e.target.value })}
                      className={textareaClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                      Deskripsi Singkat Social Media
                    </label>
                    <textarea
                      rows={2}
                      value={sectionLabels.social_desc || ''}
                      onChange={(e) => setSectionLabels({ ...sectionLabels, social_desc: e.target.value })}
                      className={textareaClass}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'about' && (
        <div className="space-y-6 rounded-2xl border border-border bg-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <h2 className="text-xl font-bold text-[var(--text-primary)]">About Us Page Settings</h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Kelola galeri foto grup, teks pengenalan, serta judul section di halaman About Us.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <UnsavedBadge show={isDirtyAbout} />
              <button
                onClick={() => handleSave('about_us', aboutUs)}
                disabled={saving}
                className={saveBtnClass}
              >
                <FaSave /> Simpan About Us
              </button>
            </div>
          </div>

          <div className="space-y-5">
            <div className={groupCardClass}>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
                <div>
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">1. Carousel Foto Grup (Maksimal 3 Gambar)</h3>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    Setiap foto dapat di-crop 16:9 agar rasio tampil di About Us sama persis.
                  </p>
                </div>
                <span className="text-xs font-medium text-[var(--text-secondary)]">Rasio Crop: 16:9</span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {(aboutUs.images || []).map((imgUrl, i) => (
                  <div
                    key={i}
                    className="group relative aspect-video overflow-hidden rounded-xl border border-border bg-surface"
                  >
                    <img src={getAssetPath(imgUrl)} alt={`Foto Grup ${i + 1}`} className="h-full w-full object-cover" />
                    <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/65 p-2 opacity-0 transition-opacity group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={() => handleEditAboutCrop(i)}
                        className="flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1.5 text-xs font-bold text-white transition-opacity hover:opacity-95"
                        title="Atur Crop & Zoom"
                      >
                        <FaCrop size={12} /> Atur Crop
                      </button>
                      <button
                        type="button"
                        onClick={() => removeAboutImage(i)}
                        className="rounded-lg bg-red-600 p-2 text-xs text-white transition-colors hover:bg-red-700"
                        title="Hapus Foto"
                      >
                        <FaTrash size={12} />
                      </button>
                    </div>
                  </div>
                ))}

                {(aboutUs.images || []).length < 3 && (
                  <DragDropZone onFileDrop={handleAboutFileSelect} className="w-full">
                    {({ isDragging }) => (
                      <label
                        className={`flex aspect-video w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-4 text-center transition-colors ${
                          isDragging
                            ? 'border-primary bg-primary/15 text-[var(--primary-text)]'
                            : 'border-[var(--primary-text)]/50 bg-surface text-[var(--primary-text)] hover:border-primary hover:bg-primary/10'
                        }`}
                      >
                        <FaUpload className="text-xl" />
                        <span className="text-xs font-bold">
                          Upload &amp; Crop Foto ({(aboutUs.images || []).length}/3)
                        </span>
                        <span className="text-[11px] text-[var(--text-secondary)]">
                          Pilih file atau seret foto (16:9)
                        </span>
                        <input type="file" className="hidden" accept="image/*" onChange={handleAboutFileSelect} />
                      </label>
                    )}
                  </DragDropZone>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                    Caption Bar Carousel (Opsional)
                  </label>
                  <input
                    type="text"
                    value={aboutUs.carousel_caption || ''}
                    onChange={(e) => setAboutUs({ ...aboutUs, carousel_caption: e.target.value })}
                    className={inputClass}
                    placeholder={`${(aboutUs.location || 'YOGYAKARTA').toUpperCase()} · EST. ${aboutUs.since || '2026'}`}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                    Kota / Asal (Tampil di Carousel &amp; Statistik Since)
                  </label>
                  <input
                    type="text"
                    value={aboutUs.location ?? ''}
                    onChange={(e) => setAboutUs({ ...aboutUs, location: e.target.value })}
                    className={inputClass}
                    placeholder="Yogyakarta"
                  />
                </div>
              </div>
            </div>

            <div className={groupCardClass}>
              <div className="border-b border-border pb-2.5">
                <h3 className="text-sm font-bold text-[var(--text-primary)]">2. Profil Grup &amp; Tahun Berdiri</h3>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                    Judul Hero (Baris baru untuk 2 baris)
                  </label>
                  <textarea
                    rows={2}
                    value={aboutUs.title || ''}
                    onChange={(e) => setAboutUs({ ...aboutUs, title: e.target.value })}
                    className={textareaClass}
                    placeholder={'ABOUT\nKOHI SEKAI'}
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Subtitle Hero</label>
                    <input
                      type="text"
                      value={aboutUs.subtitle || ''}
                      onChange={(e) => setAboutUs({ ...aboutUs, subtitle: e.target.value })}
                      className={inputClass}
                      placeholder="Japanese-Style Idol Group dari Yogyakarta"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Tahun (Since)</label>
                    <input
                      type="text"
                      value={aboutUs.since || '2026'}
                      onChange={(e) => setAboutUs({ ...aboutUs, since: e.target.value })}
                      className={inputClass}
                      placeholder="2026"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Deskripsi Profil Grup</label>
                <textarea
                  rows={4}
                  value={aboutUs.description || ''}
                  onChange={(e) => setAboutUs({ ...aboutUs, description: e.target.value })}
                  className={textareaClass}
                  placeholder="Kohi Sekai adalah..."
                />
              </div>
            </div>

            <div className={groupCardClass}>
              <div className="border-b border-border pb-2.5">
                <h3 className="text-sm font-bold text-[var(--text-primary)]">3. Section Members</h3>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Judul Section Members</label>
                  <input
                    type="text"
                    value={aboutUs.members_title || 'Members'}
                    onChange={(e) => setAboutUs({ ...aboutUs, members_title: e.target.value })}
                    className={inputClass}
                    placeholder="Members"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                    Subjudul Members (Opsional)
                  </label>
                  <input
                    type="text"
                    value={aboutUs.members_desc || ''}
                    onChange={(e) => setAboutUs({ ...aboutUs, members_desc: e.target.value })}
                    className={inputClass}
                    placeholder="Kosongkan jika tidak perlu"
                  />
                </div>
              </div>
            </div>

            <div className={groupCardClass}>
              <div className="border-b border-border pb-2.5">
                <h3 className="text-sm font-bold text-[var(--text-primary)]">4. Stage Journey (Past Events)</h3>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                <div className="md:col-span-4">
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Judul Stage Journey</label>
                  <input
                    type="text"
                    value={aboutUs.journey_title || 'STAGE JOURNEY'}
                    onChange={(e) => setAboutUs({ ...aboutUs, journey_title: e.target.value })}
                    className={inputClass}
                    placeholder="STAGE JOURNEY"
                  />
                </div>
                <div className="md:col-span-8">
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                    Deskripsi Stage Journey
                  </label>
                  <textarea
                    rows={2}
                    value={aboutUs.journey_desc || ''}
                    onChange={(e) => setAboutUs({ ...aboutUs, journey_desc: e.target.value })}
                    className={textareaClass}
                    placeholder="Rekam jejak panggung dan momen kebersamaan Kohi Sekai dari kota ke kota."
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'shop_music' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-5">
            <div>
              <h2 className="text-xl font-bold text-[var(--text-primary)]">Pengaturan Teks Halaman Shop &amp; Music</h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Menyesuaikan heading dan teks pengantar pada halaman publik Shop serta Music.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <UnsavedBadge show={isDirtyShopMusic} />
              <button
                onClick={handleSaveShopAndMusic}
                disabled={saving}
                className={saveBtnClass}
              >
                <FaSave /> Simpan Shop &amp; Music
              </button>
            </div>
          </div>

          <div className="space-y-5 rounded-2xl border border-border bg-surface p-6">
            <h3 className="border-b border-border pb-3 text-base font-bold text-[var(--text-primary)]">Halaman Shop</h3>

            <div className={groupCardClass}>
              <h4 className="text-sm font-bold text-[var(--text-primary)]">1. Deskripsi Hero Tab Shop</h4>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                    Deskripsi Tab Tickets &amp; Cheki
                  </label>
                  <textarea
                    rows={3}
                    value={shopSettings.cheki_desc || ''}
                    onChange={(e) => setShopSettings({ ...shopSettings, cheki_desc: e.target.value })}
                    className={textareaClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                    Deskripsi Tab Official Merch
                  </label>
                  <textarea
                    rows={3}
                    value={shopSettings.merch_desc || ''}
                    onChange={(e) => setShopSettings({ ...shopSettings, merch_desc: e.target.value })}
                    className={textareaClass}
                  />
                </div>
              </div>
            </div>

            <div className={groupCardClass}>
              <h4 className="text-sm font-bold text-[var(--text-primary)]">2. Member Cheki Lineup</h4>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                <div className="md:col-span-4">
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                    Judul Member Lineup
                  </label>
                  <input
                    type="text"
                    value={shopSettings.lineup_title || ''}
                    onChange={(e) => setShopSettings({ ...shopSettings, lineup_title: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div className="md:col-span-8">
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                    Subteks Member Lineup
                  </label>
                  <textarea
                    rows={2}
                    value={shopSettings.lineup_desc || ''}
                    onChange={(e) => setShopSettings({ ...shopSettings, lineup_desc: e.target.value })}
                    className={textareaClass}
                  />
                </div>
              </div>
            </div>

            <div className={groupCardClass}>
              <h4 className="text-sm font-bold text-[var(--text-primary)]">3. Cheki Grup &amp; Arsip Past Stages</h4>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Judul Cheki Grup</label>
                  <input
                    type="text"
                    value={shopSettings.grup_title || ''}
                    onChange={(e) => setShopSettings({ ...shopSettings, grup_title: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                    Judul Arsip Past Stages (Bawah Shop)
                  </label>
                  <input
                    type="text"
                    value={shopSettings.past_stages_title || ''}
                    onChange={(e) => setShopSettings({ ...shopSettings, past_stages_title: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                    Deskripsi Cheki Grup
                  </label>
                  <textarea
                    rows={2}
                    value={shopSettings.grup_desc || ''}
                    onChange={(e) => setShopSettings({ ...shopSettings, grup_desc: e.target.value })}
                    className={textareaClass}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-border bg-surface p-6">
            <h3 className="border-b border-border pb-3 text-base font-bold text-[var(--text-primary)]">Halaman Music</h3>
            <div className={groupCardClass}>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Deskripsi Hero Music</label>
                  <textarea
                    rows={2}
                    value={musicSettings.hero_desc || ''}
                    onChange={(e) => setMusicSettings({ ...musicSettings, hero_desc: e.target.value })}
                    className={textareaClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Judul Bagian Spotify</label>
                  <input
                    type="text"
                    value={musicSettings.spotify_title || ''}
                    onChange={(e) => setMusicSettings({ ...musicSettings, spotify_title: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Judul Bagian YouTube</label>
                  <input
                    type="text"
                    value={musicSettings.youtube_title || ''}
                    onChange={(e) => setMusicSettings({ ...musicSettings, youtube_title: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                    Deskripsi Kartu Artist Spotify (saat jumlah lagu ganjil)
                  </label>
                  <textarea
                    rows={2}
                    value={musicSettings.artist_desc || ''}
                    onChange={(e) => setMusicSettings({ ...musicSettings, artist_desc: e.target.value })}
                    className={textareaClass}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'news' && (
        <div className="space-y-6 rounded-2xl border border-border bg-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <h2 className="text-xl font-bold text-[var(--text-primary)]">News Carousel Settings</h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Unggah poster Instagram portrait 4:5 dan tautkan ke postingan aslinya.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <UnsavedBadge show={isDirtyNews} />
              <button
                onClick={handleSaveNews}
                disabled={saving}
                className={saveBtnClass}
              >
                <FaSave /> Simpan News
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Judul Section News</label>
            <input
              type="text"
              value={newsTitle}
              onChange={(e) => setNewsTitle(e.target.value)}
              className={inputClass}
              placeholder="News"
            />
          </div>

          <div className="border-t border-border pt-4">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-bold text-[var(--text-primary)]">Daftar Berita (Maksimal 9)</h3>
              {newsItems.length < 9 && (
                <button
                  onClick={addNewsItem}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--pill-border)] bg-[var(--surface-sub)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] transition-colors hover:border-primary hover:text-[var(--primary-text)]"
                >
                  <FaPlus size={10} /> Tambah Berita
                </button>
              )}
            </div>

            <div className="space-y-4">
              {(Array.isArray(newsItems) ? newsItems : []).map((item, index) => (
                <div key={item.id || index} className="relative rounded-xl border border-[var(--border-sub)] bg-[var(--surface-sub)] p-4">
                  <button
                    onClick={() => removeNewsItem(index)}
                    className="absolute right-4 top-4 text-xs font-bold text-[var(--danger)] hover:underline"
                  >
                    Hapus
                  </button>
                  <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 pr-14">
                    <h4 className="text-sm font-bold text-[var(--primary-text)]">Berita {index + 1}</h4>
                    <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                      {formatNewsDateTime(item)
                        ? `Diposting: ${formatNewsDateTime(item)}`
                        : 'Diposting otomatis saat disimpan'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-3">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Judul Berita</label>
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => updateNewsItem(index, 'title', e.target.value)}
                          className={inputClass}
                          placeholder="Judul..."
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Link Post Instagram</label>
                        <input
                          type="text"
                          value={item.ig_link}
                          onChange={(e) => updateNewsItem(index, 'ig_link', e.target.value)}
                          className={inputClass}
                          placeholder="https://instagram.com/p/..."
                        />
                        <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                          Saat kartu diklik, pengunjung langsung diarahkan ke link Instagram ini.
                        </p>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                        Poster Instagram (Portrait 4:5)
                      </label>
                      <DragDropZone
                        onFileDrop={(e) => handleNewsImageUpload(e, index)}
                        className="w-full max-w-[240px] rounded-xl"
                      >
                        {({ isDragging }) => (
                          <label
                            className={`group relative flex aspect-[4/5] w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 transition-colors ${
                              isDragging
                                ? 'border-primary bg-primary/15'
                                : item.image_url
                                  ? 'border-border bg-surface hover:border-primary'
                                  : 'border-dashed border-[var(--primary-text)]/50 bg-surface hover:border-primary'
                            }`}
                            title="Klik atau tarik gambar ke sini untuk upload / menimpa"
                          >
                            <input
                              type="file"
                              className="hidden"
                              accept="image/*"
                              onChange={(e) => handleNewsImageUpload(e, index)}
                            />

                            {item.image_url ? (
                              <>
                                <img
                                  src={getAssetPath(item.image_url)}
                                  alt={item.title || 'Preview'}
                                  className="h-full w-full object-cover"
                                />
                                <div
                                  className={`absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/70 p-4 text-center text-white transition-opacity ${
                                    uploadingNewsIndex === index || isDragging
                                      ? 'opacity-100'
                                      : 'opacity-0 group-hover:opacity-100'
                                  }`}
                                >
                                  <FaUpload className="text-lg text-primary" />
                                  <span className="text-xs font-bold leading-snug">
                                    {uploadingNewsIndex === index
                                      ? 'Mengunggah gambar...'
                                      : isDragging
                                        ? 'Lepas untuk menimpa gambar'
                                        : 'Klik atau tarik gambar untuk mengganti'}
                                  </span>
                                </div>
                              </>
                            ) : (
                              <div className="flex flex-col items-center justify-center gap-2 p-5 text-center">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-[var(--primary-text)]">
                                  <FaUpload />
                                </div>
                                <span className="text-xs font-bold text-[var(--text-primary)]">
                                  {uploadingNewsIndex === index
                                    ? 'Mengunggah gambar...'
                                    : isDragging
                                      ? 'Lepas gambar di sini'
                                      : 'Klik atau Tarik Gambar'}
                                </span>
                                <span className="text-[11px] text-[var(--text-secondary)]">
                                  Rasio Portrait Instagram (4:5)
                                </span>
                              </div>
                            )}
                          </label>
                        )}
                      </DragDropZone>
                    </div>
                  </div>
                </div>
              ))}

              {newsItems.length === 0 && (
                <div className="py-8 text-center text-sm text-[var(--text-secondary)]">
                  Belum ada berita. Klik tombol Tambah Berita.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {subTab === 'faq' && (
        <div className="space-y-6 rounded-2xl border border-border bg-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <h2 className="text-xl font-bold text-[var(--text-primary)]">FAQ &amp; Kontak Manajemen</h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Kelola daftar pertanyaan FAQ dan info kontak resmi manajemen Kohi Sekai.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <UnsavedBadge show={isDirtyFaq} />
              <button
                onClick={handleSaveFaq}
                disabled={saving}
                className={saveBtnClass}
              >
                <FaSave /> Simpan FAQ &amp; Kontak
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-base font-bold text-[var(--text-primary)]">1. Daftar Pertanyaan FAQ</h3>
            {faqItems.map((item, i) => (
              <div key={i} className="relative space-y-3 rounded-xl border border-[var(--border-sub)] bg-[var(--surface-sub)] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--primary-text)]">Pertanyaan #{i + 1}</span>
                  <button
                    onClick={() => handleRemoveFaqItem(i)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[var(--danger)] hover:underline"
                    title="Hapus"
                  >
                    <FaTrash size={11} /> Hapus
                  </button>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Pertanyaan (Q)</label>
                  <input
                    type="text"
                    value={item.q}
                    onChange={(e) => handleChangeFaqItem(i, 'q', e.target.value)}
                    className={inputClass}
                    placeholder="Contoh: Bagaimana cara membeli tiket?"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Jawaban (A)</label>
                  <textarea
                    rows={3}
                    value={item.a}
                    onChange={(e) => handleChangeFaqItem(i, 'a', e.target.value)}
                    className={textareaClass}
                    placeholder="Contoh: Kamu bisa memesan di halaman shop."
                  />
                </div>
              </div>
            ))}

            <button
              onClick={handleAddFaqItem}
              className="flex w-full items-center justify-center gap-2 rounded-xl border-[1.5px] border-dashed border-[var(--border-dashed)] bg-[var(--surface-sub)] py-3 text-sm font-bold text-[var(--primary-text)] transition-colors hover:border-primary hover:bg-primary/10"
            >
              <FaPlus /> Tambah Pertanyaan
            </button>
          </div>

          <div className={groupCardClass}>
            <div className="border-b border-border pb-2.5">
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                2. Kontak Manajemen (Section Official Contact)
              </h3>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Ditampilkan pada bagian Management &amp; Direct Contact di halaman Home.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Nama / Tim Manajemen</label>
                <input
                  type="text"
                  value={faqCp.name || ''}
                  onChange={(e) => setFaqCp({ ...faqCp, name: e.target.value })}
                  className={inputClass}
                  placeholder="Contoh: Admin Kohi Sekai"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Nomor WhatsApp</label>
                <input
                  type="text"
                  value={faqCp.phone || ''}
                  onChange={(e) => setFaqCp({ ...faqCp, phone: e.target.value })}
                  className={inputClass}
                  placeholder="Contoh: 6281234567890"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Email Manajemen (opsional)</label>
                <input
                  type="email"
                  value={faqCp.email || ''}
                  onChange={(e) => setFaqCp({ ...faqCp, email: e.target.value })}
                  className={inputClass}
                  placeholder="booking@kohisekai.id"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                  Keterangan / Paragraf Pengantar
                </label>
                <textarea
                  rows={2}
                  value={faqCp.note || ''}
                  onChange={(e) => setFaqCp({ ...faqCp, note: e.target.value })}
                  className={textareaClass}
                  placeholder="Tim manajemen kami siap membantu koordinasi jadwal tampil..."
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'social' && (
        <div className="space-y-6 rounded-2xl border border-border bg-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <h2 className="text-xl font-bold text-[var(--text-primary)]">Social Media Settings</h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Platform yang dikosongkan otomatis disembunyikan dari halaman publik.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <UnsavedBadge show={isDirtySocial} />
              <button
                onClick={handleSaveSocial}
                disabled={saving}
                className={saveBtnClass}
              >
                <FaSave /> Simpan Social Media
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {socialLinks.map((link, index) => (
              <div
                key={index}
                className="flex flex-col items-start gap-2 rounded-xl border border-[var(--border-sub)] bg-[var(--surface-sub)] p-4 sm:flex-row sm:items-center sm:gap-4"
              >
                <div className="w-full sm:w-1/4">
                  <div className="font-bold text-[var(--text-primary)]">{link.platform}</div>
                </div>
                <div className="w-full sm:w-3/4">
                  <input
                    type="text"
                    value={link.url}
                    onChange={(e) => updateSocialLink(index, 'url', e.target.value)}
                    className={inputClass}
                    placeholder="Kosongkan jika tidak ingin ditampilkan (contoh: https://...)"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'footer' && (
        <div className="space-y-5 rounded-2xl border border-border bg-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <h2 className="text-xl font-bold text-[var(--text-primary)]">Footer Settings</h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Mengatur deskripsi brand, lokasi, hak cipta, dan kredit pembuat situs di bagian footer.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <UnsavedBadge show={isDirtyFooter} />
              <button
                onClick={() => handleSave('footer_settings', footerSection)}
                disabled={saving}
                className={saveBtnClass}
              >
                <FaSave /> Simpan Footer
              </button>
            </div>
          </div>

          <div className={groupCardClass}>
            <h3 className="text-sm font-bold text-[var(--text-primary)]">1. Informasi Brand &amp; Copyright</h3>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Deskripsi Brand (di bawah logo)
              </label>
              <textarea
                rows={3}
                value={footerSection.brand_description}
                onChange={(e) => setFooterSection({ ...footerSection, brand_description: e.target.value })}
                className={textareaClass}
                placeholder="Seperti kopi, kami hadir untuk beri tambahan energi."
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                  Lokasi / Sub-label (opsional)
                </label>
                <input
                  type="text"
                  value={footerSection.location || ''}
                  onChange={(e) => setFooterSection({ ...footerSection, location: e.target.value })}
                  className={inputClass}
                  placeholder="YOGYAKARTA"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Copyright Text</label>
                <input
                  type="text"
                  value={footerSection.copyright_text}
                  onChange={(e) => setFooterSection({ ...footerSection, copyright_text: e.target.value })}
                  className={inputClass}
                  placeholder="© 2026 Kohi Sekai. All rights reserved."
                />
              </div>
            </div>
          </div>

          <div className={groupCardClass}>
            <h3 className="text-sm font-bold text-[var(--text-primary)]">2. Creator Credit</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                  Creator Credit (Teks)
                </label>
                <input
                  type="text"
                  value={footerSection.creator_text ?? '@ikifer'}
                  onChange={(e) => setFooterSection({ ...footerSection, creator_text: e.target.value })}
                  className={inputClass}
                  placeholder="@ikifer"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Creator Credit URL</label>
                <input
                  type="text"
                  value={footerSection.creator_url ?? 'https://instagram.com/ikifer'}
                  onChange={(e) => setFooterSection({ ...footerSection, creator_url: e.target.value })}
                  className={inputClass}
                  placeholder="https://instagram.com/ikifer"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      <ImageCropperModal
        isOpen={cropModalOpen}
        onClose={() => {
          setCropModalOpen(false)
          setCropImageSrc(null)
        }}
        imageSrc={cropImageSrc}
        aspect={16 / 9}
        onCropComplete={handleGroupPhotoCropComplete}
      />

      <ImageCropperModal
        isOpen={aboutCropModalOpen}
        onClose={() => {
          setAboutCropModalOpen(false)
          setAboutCropImageSrc(null)
          setAboutCropIndex(null)
        }}
        imageSrc={aboutCropImageSrc}
        aspect={16 / 9}
        onCropComplete={handleAboutCropComplete}
      />
    </div>
  )
}

export default HomeCmsTab
