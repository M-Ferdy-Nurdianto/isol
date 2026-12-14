import React, { useState, useEffect } from 'react'
import api from '../../../lib/api'
import { showToast } from '../../../lib/toast'
import { getAssetPath } from '../../../lib/pathUtils'
import { FaSave, FaUpload, FaTrash, FaPlus, FaCrop } from 'react-icons/fa'
import ImageCropperModal from '../modals/ImageCropperModal'
import DragDropZone from '../components/DragDropZone'

import { adminTabCache } from '../adminTabCache'

const DEFAULT_SECTION_LABELS = {
  group_label: 'Grup',
  group_title: 'Manifesto',
  group_cta: 'Kenali member',
  members_label: 'Member',
  members_cta: 'Semua member',
  news_label: 'Berita',
  news_desc: '',
  leaderboard_label: 'Fanclub',
  leaderboard_title: 'Papan Peringkat',
  leaderboard_desc: '',
  upcoming_label: 'Jadwal',
  upcoming_title: 'Panggung Berikutnya',
  upcoming_desc: '',
  upcoming_cta: 'Semua jadwal',
  social_label: 'Koneksi',
  social_title: 'Kanal Resmi',
  social_desc: '',
  faq_label: 'FAQ',
  faq_title: 'Pertanyaan Umum',
  faq_desc: '',
}

const HomeCmsTab = () => {
  const [subTab, setSubTab] = useState('hero')
  const [loading, setLoading] = useState(!adminTabCache.homeConfig)
  const [saving, setSaving] = useState(false)
  const [config, setConfig] = useState({})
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
    cta_1_text: '', 
    cta_1_link: '', 
    cta_2_text: '', 
    cta_2_link: '',
    corner_left_1: '',
    corner_left_2: '',
    corner_right_1: '',
    corner_right_2: ''
  })
  const [membersSection, setMembersSection] = useState({ title: '', description: '' })
  const [sectionLabels, setSectionLabels] = useState(DEFAULT_SECTION_LABELS)
  const [newsTitle, setNewsTitle] = useState('News')
  const [newsItems, setNewsItems] = useState([])
  const [eventsSection, setEventsSection] = useState({ empty_text: '' })
  const [socialLinks, setSocialLinks] = useState([
    { platform: 'Instagram', url: '' },
    { platform: 'TikTok', url: '' },
    { platform: 'YouTube', url: '' },
    { platform: 'Twitter', url: '' },
    { platform: 'WhatsApp', url: '' },
    { platform: 'Spotify', url: '' }
  ])
  const [faqItems, setFaqItems] = useState([{ q: '', a: '' }])
  const [faqCp, setFaqCp] = useState({ name: '', phone: '', note: '' })
  const [footerSection, setFooterSection] = useState({
    brand_description: '',
    copyright_text: '',
    tagline: '',
    location: '',
    tagline_jp: 'コーヒーの世界',
    brand_subtitle_jp: 'コーヒーの世界へようこそ',
    creator_text: '@ikifer',
    creator_url: 'https://instagram.com/ikifer'
  })
  const [groupPhoto, setGroupPhoto] = useState({ url: '', overlay_text: '', overlay_desc: '' })
  const [aboutUs, setAboutUs] = useState({ 
    title: '', 
    subtitle: '', 
    description: '', 
    since: '2026', 
    images: [], 
    members_badge: 'Members', 
    members_title: 'TIGA\nRASA KOPI', 
    members_desc: 'Klik pada member untuk melihat profil lengkap.' 
  })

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
          try { return JSON.parse(val) } catch(e) { return {} }
        }
        return val
      }

      const rawHero = parseJson(configData.hero_settings) || {}
      setHeroSection({
        title: rawHero.title || 'KOHI SEKAI',
        subtitle: rawHero.subtitle || 'Tiga rasa, satu dunia. Kohi Sekai hadir membawa energi idol yang hangat, kuat, dan penuh semangat.',
        tagline: rawHero.tagline || 'WE ARE',
        cta_1_text: rawHero.cta_1_text || 'Lihat Jadwal',
        cta_1_link: rawHero.cta_1_link || '/shop',
        cta_2_text: rawHero.cta_2_text || 'Kenali Kami',
        cta_2_link: rawHero.cta_2_link || '/about',
        corner_left_1: rawHero.corner_left_1 || 'コーヒーの世界へ',
        corner_left_2: rawHero.corner_left_2 || 'Kohi Sekai 2026',
        corner_right_1: rawHero.corner_right_1 || 'ラテ · マキアート',
        corner_right_2: rawHero.corner_right_2 || 'アフォガート'
      })
      setMembersSection(parseJson(configData.members_section) || { title: '', description: '' })
      setSectionLabels({ ...DEFAULT_SECTION_LABELS, ...(parseJson(configData.section_labels) || {}) })
      setNewsTitle(configData.news_title || 'News')
      const parsedNews = parseJson(configData.news_items)
      setNewsItems(Array.isArray(parsedNews) ? parsedNews : [])
      setEventsSection(parseJson(configData.events_section) || { empty_text: '' })
      const parsedSocial = parseJson(configData.social_links)
      const defaultPlatforms = ['Instagram', 'TikTok', 'YouTube', 'Twitter', 'WhatsApp', 'Spotify']
      const initialSocials = defaultPlatforms.map(platform => {
        const existing = Array.isArray(parsedSocial) ? parsedSocial.find(s => s.platform === platform || (platform === 'Twitter' && (s.platform === 'Twitter / X' || s.platform === 'Twitter'))) : null;
        return { platform, url: existing ? existing.url : '' }
      })
      setSocialLinks(initialSocials)
      const parsedFaq = parseJson(configData.faq_items)
      if (Array.isArray(parsedFaq) && parsedFaq.length > 0) {
        setFaqItems(parsedFaq)
      } else {
        try {
          const faqRes = await api.get('/faqs')
          if (faqRes.data?.data && faqRes.data.data.length > 0) {
            setFaqItems(faqRes.data.data.map(f => ({ q: f.tanya || f.q || '', a: f.jawab || f.a || '' })))
          } else {
            setFaqItems([{ q: '', a: '' }])
          }
        } catch {
          setFaqItems([{ q: '', a: '' }])
        }
      }
      const parsedCp = parseJson(configData.faq_cp)
      if (parsedCp) {
        setFaqCp(parsedCp)
      }
      const rawFooter = parseJson(configData.footer_settings) || {}
      setFooterSection({
        brand_description: rawFooter.brand_description || '',
        copyright_text: rawFooter.copyright_text || '',
        tagline: rawFooter.tagline || '',
        location: rawFooter.location || '',
        tagline_jp: rawFooter.tagline_jp || 'コーヒーの世界',
        brand_subtitle_jp: rawFooter.brand_subtitle_jp || 'コーヒーの世界へようこそ',
        creator_text: rawFooter.creator_text || '@ikifer',
        creator_url: rawFooter.creator_url || 'https://instagram.com/ikifer'
      })
      const rawGroupPhoto = parseJson(configData.group_photo) || {}
      const groupUrl = (rawGroupPhoto.url && !rawGroupPhoto.url.includes('placeholder'))
        ? rawGroupPhoto.url
        : '/images/members/group.webp'
      setGroupPhoto({
        url: groupUrl,
        overlay_text: rawGroupPhoto.overlay_text || 'KOHI SEKAI',
        overlay_desc: rawGroupPhoto.overlay_desc || 'Tiga rasa kopi yang berbeda, satu dunia...'
      })
      const rawAbout = parseJson(configData.about_us) || {}
      setAboutUs({
        title: rawAbout.title || '',
        subtitle: rawAbout.subtitle || '',
        description: rawAbout.description || '',
        since: rawAbout.since || '2026',
        images: Array.isArray(rawAbout.images) ? rawAbout.images : [],
        members_badge: rawAbout.members_badge || 'Members',
        members_title: rawAbout.members_title || 'TIGA\nRASA KOPI',
        members_desc: rawAbout.members_desc || 'Klik pada member untuk melihat profil lengkap.'
      })

      setConfig(configData)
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

  const handleSaveFaq = async () => {
    // filter out empty
    const filtered = faqItems.filter(item => item.q.trim() !== '' && item.a.trim() !== '')
    try {
      setSaving(true)
      await api.patch('/config', {
        faq_items: JSON.stringify(filtered),
        faq_cp: JSON.stringify(faqCp)
      })
      showToast.success('FAQ berhasil disimpan!')
      fetchConfig()
    } catch (err) {
      console.error(err)
      showToast.error('Gagal menyimpan FAQ')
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
        social_links: JSON.stringify(socialLinks)
      })
      showToast.success('Social Links berhasil disimpan!')
      fetchConfig()
    } catch (err) {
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

  const handleSave = async (key, value) => {
    try {
      setSaving(true)
      await api.patch('/config', {
        [key]: JSON.stringify(value)
      })
      showToast.success('Konfigurasi berhasil disimpan!')
      fetchConfig()
    } catch (error) {
      showToast.error('Gagal menyimpan konfigurasi')
    } finally {
      setSaving(false)
    }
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
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      const imageUrl = res.data?.data?.url
      if (imageUrl) {
        setGroupPhoto(prev => {
          const updated = { ...prev, url: imageUrl }
          handleSave('group_photo', updated)
          return updated
        })
      }
    } catch (err) {
      showToast.error('Gagal upload foto grup')
    } finally {
      setUploadingGroupPhoto(false)
    }
  }

  const handleNewsImageUpload = async (e, index) => {
    const file = e.target.files[0]
    if (!file) return
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await api.post('/upload/member-image?type=news', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      const imageUrl = res.data?.data?.url
      if (imageUrl) {
        const newItems = [...newsItems]
        newItems[index].image_url = imageUrl
        setNewsItems(newItems)
      }
    } catch (err) {
      showToast.error('Gagal upload foto berita')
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
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      const imageUrl = res.data?.data?.url
      if (imageUrl) {
        let updatedAboutUs = null
        setAboutUs(prev => {
          const newImages = [...(prev.images || [])]
          if (aboutCropIndex !== null && aboutCropIndex >= 0) {
            newImages[aboutCropIndex] = imageUrl
          } else {
            newImages.push(imageUrl)
          }
          updatedAboutUs = { ...prev, images: newImages.slice(0, 3) }
          return updatedAboutUs
        })

        // Auto save to DB
        setTimeout(() => {
          setAboutUs(current => {
            handleSave('about_us', current)
            return current
          })
        }, 100)

        showToast.success('Foto carousel berhasil di-crop & disimpan!')
      }
    } catch (err) {
      showToast.error('Gagal memproses & upload foto')
    } finally {
      setSaving(false)
      setAboutCropIndex(null)
    }
  }

  const removeAboutImage = (index) => {
    setAboutUs(prev => {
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
    setNewsItems([...newsItems, { id: Date.now().toString(), title: '', summary: '', image_url: '', ig_link: '' }])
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
      await api.patch('/config', {
        news_title: newsTitle,
        news_items: JSON.stringify(newsItems)
      })
      showToast.success('Berita berhasil disimpan!')
      fetchConfig()
    } catch (error) {
      showToast.error('Gagal menyimpan berita')
    } finally {
      setSaving(false)
    }
  }



  const tabs = [
    { id: 'hero', label: 'Hero' },
    { id: 'about', label: 'About Us' },
    { id: 'news', label: 'News' },
    { id: 'faq', label: 'FAQ' },
    { id: 'social', label: 'Social Media' },
    { id: 'footer', label: 'Footer' },
  ]

  if (loading) return <div className="text-center py-10">Loading...</div>

  return (
    <div className="space-y-6">
      <div className="bg-surface border border-border p-5 rounded-2xl flex flex-wrap gap-2">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${subTab === t.id ? 'bg-primary text-white' : 'bg-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'hero' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between bg-surface p-4 rounded-2xl border border-border">
            <h2 className="text-xl font-bold">Hero Section Settings</h2>
            <button onClick={() => handleSave('hero_settings', heroSection)} disabled={saving} className="bg-primary text-[var(--text-primary)] px-6 py-2 rounded-lg font-bold flex items-center gap-2">
              <FaSave /> Simpan
            </button>
          </div>

          {/* Main Texts Card */}
          <div className="bg-surface p-6 rounded-2xl border border-border space-y-4">
            <h2 className="text-xl font-bold">Judul & Teks Utama</h2>
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">Tagline (Teks kecil di atas judul)</label>
              <input type="text" value={heroSection.tagline} onChange={e => setHeroSection({...heroSection, tagline: e.target.value})} className="w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg p-2 text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none transition-colors" placeholder="Contoh: KAMI ADALAH KOHI SEKAI" />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">Judul Utama</label>
              <input type="text" value={heroSection.title} onChange={e => setHeroSection({...heroSection, title: e.target.value})} className="w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg p-2 text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none transition-colors" placeholder="Contoh: KOHI SEKAI" />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">Subtitle (Deskripsi di bawah judul)</label>
              <textarea value={heroSection.subtitle} onChange={e => setHeroSection({...heroSection, subtitle: e.target.value})} className="w-full bg-background border border-border rounded-lg p-2 h-20" placeholder="Contoh: Tiga rasa, satu dunia..." />
            </div>
          </div>

          {/* Decorative Corners Card */}
          <div className="bg-surface p-6 rounded-2xl border border-border space-y-4">
            <h2 className="text-xl font-bold">Teks Dekorasi (Pojok Layar)</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1">Kiri Atas 1 (Baris 1)</label>
                <input type="text" value={heroSection.corner_left_1} onChange={e => setHeroSection({...heroSection, corner_left_1: e.target.value})} className="w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg p-2 text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none transition-colors" placeholder="コーヒーの世界へ" />
              </div>
              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1">Kiri Atas 2 (Baris 2)</label>
                <input type="text" value={heroSection.corner_left_2} onChange={e => setHeroSection({...heroSection, corner_left_2: e.target.value})} className="w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg p-2 text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none transition-colors" placeholder="Kohi Sekai 2026" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1">Kanan Atas 1 (Baris 1)</label>
                <input type="text" value={heroSection.corner_right_1} onChange={e => setHeroSection({...heroSection, corner_right_1: e.target.value})} className="w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg p-2 text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none transition-colors" placeholder="ラテ · マキアート" />
              </div>
              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1">Kanan Atas 2 (Baris 2)</label>
                <input type="text" value={heroSection.corner_right_2} onChange={e => setHeroSection({...heroSection, corner_right_2: e.target.value})} className="w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg p-2 text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none transition-colors" placeholder="アフォガート" />
              </div>
            </div>
          </div>

          {/* Hero Image Card */}
          <div className="bg-surface p-6 rounded-2xl border border-border space-y-6">
            <div>
              <h2 className="text-xl font-bold mb-1">Hero / Group Image (16:9 Landscape)</h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Foto ini akan ditampilkan di bawah judul utama (di atas bagian Member).
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              {/* Left: Preview */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-[var(--text-secondary)]">Preview Gambar Saat Ini</label>
                <div className="w-full aspect-video bg-background border border-border border-dashed rounded-xl overflow-hidden flex items-center justify-center">
                  {groupPhoto.url ? (
                    <img
                      src={groupPhoto.url.startsWith('http') ? groupPhoto.url : getAssetPath(groupPhoto.url)}
                      alt="Hero Image"
                      className="w-full h-full object-cover"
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

              {/* Right: Upload & Texts */}
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-bold text-[var(--text-secondary)] mb-2">Upload Foto Baru (Otomatis WebP & Crop 16:9)</label>
                  <DragDropZone onFileDrop={handleGroupPhotoFileSelect} className="w-full">
                    <label className="inline-flex items-center gap-2 px-4 py-3 bg-primary/20 border border-primary/40 hover:bg-primary/30 text-primary text-sm font-bold rounded-xl cursor-pointer transition-colors w-full justify-center">
                      <FaUpload /> {uploadingGroupPhoto ? 'Uploading...' : 'Pilih File / Tarik Ke Sini'}
                      <input type="file" className="hidden" accept="image/*" onChange={handleGroupPhotoFileSelect} disabled={uploadingGroupPhoto} />
                    </label>
                  </DragDropZone>
                </div>

                <div className="space-y-4">
                  <div className="p-4 bg-background border border-border rounded-xl space-y-4">
                    <h3 className="text-sm font-bold text-primary">Pengaturan Overlay Teks</h3>
                    <p className="text-[10px] text-[var(--text-secondary)] leading-relaxed">
                      Teks ini akan melayang di atas foto bagian kiri bawah. Saat pengguna mengarahkan kursor (hover) ke foto, teks ini akan menghilang.
                    </p>
                    <div>
                      <label className="block text-xs text-[var(--text-secondary)] mb-1">Judul Overlay</label>
                      <input 
                        type="text" 
                        value={groupPhoto.overlay_text || ''} 
                        onChange={e => setGroupPhoto({...groupPhoto, overlay_text: e.target.value})} 
                        className="w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg p-2 text-sm text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none transition-colors" 
                        placeholder="KOHI SEKAI" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[var(--text-secondary)] mb-1">Deskripsi Singkat (Opsional)</label>
                      <textarea 
                        value={groupPhoto.overlay_desc || ''} 
                        onChange={e => setGroupPhoto({...groupPhoto, overlay_desc: e.target.value})} 
                        className="w-full bg-surface border border-border rounded-lg p-2 h-16 text-sm" 
                        placeholder="Tiga rasa kopi yang berbeda, satu dunia..." 
                      />
                    </div>
                    <button 
                      onClick={() => handleSave('group_photo', groupPhoto)} 
                      disabled={saving} 
                      className="w-full bg-primary/20 text-primary hover:bg-primary/30 border border-primary/40 px-4 py-2 rounded-lg font-bold flex items-center justify-center gap-2"
                    >
                      <FaSave /> Simpan
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-surface p-6 rounded-2xl border border-border space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Judul Section Home</h2>
              <button onClick={() => handleSave('section_labels', sectionLabels)} disabled={saving} className="bg-primary text-[var(--text-primary)] px-4 py-2 rounded-lg font-bold flex items-center gap-2">
                <FaSave /> Simpan
              </button>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">Semua judul, subjudul, dan teks CTA section homepage diambil dari sini. Kosongkan subjudul untuk menyembunyikannya.</p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                ['group_label', 'Label Section Grup'],
                ['group_title', 'Judul Section Grup'],
                ['group_cta', 'CTA Section Grup'],
                ['members_label', 'Label Section Member'],
                ['members_cta', 'CTA Section Member'],
                ['news_label', 'Label Section Berita'],
                ['news_desc', 'Deskripsi Section Berita'],
                ['leaderboard_label', 'Label Papan Peringkat'],
                ['leaderboard_title', 'Judul Papan Peringkat'],
                ['leaderboard_desc', 'Deskripsi Papan Peringkat'],
                ['upcoming_label', 'Label Jadwal'],
                ['upcoming_title', 'Judul Jadwal'],
                ['upcoming_desc', 'Deskripsi Jadwal'],
                ['upcoming_cta', 'CTA Jadwal'],
                ['social_label', 'Label Koneksi'],
                ['social_title', 'Judul Koneksi'],
                ['social_desc', 'Deskripsi Koneksi'],
                ['faq_label', 'Label FAQ'],
                ['faq_title', 'Judul FAQ'],
                ['faq_desc', 'Deskripsi FAQ'],
              ].map(([key, label]) => (
                <div key={key}>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">{label}</label>
                  <input
                    type="text"
                    value={sectionLabels[key] || ''}
                    onChange={e => setSectionLabels({ ...sectionLabels, [key]: e.target.value })}
                    className="w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg p-2 text-sm text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none transition-colors"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {subTab === 'about' && (
        <div className="bg-surface p-6 rounded-2xl border border-border space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">About Us Page Settings</h2>
            <button onClick={() => handleSave('about_us', aboutUs)} disabled={saving} className="bg-primary text-[var(--text-primary)] px-4 py-2 rounded-lg font-bold flex items-center gap-2">
              <FaSave /> Simpan
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">Judul (Title)</label>
              <input type="text" value={aboutUs.title || ''} onChange={e => setAboutUs({...aboutUs, title: e.target.value})} className="w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg p-2 text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none transition-colors" placeholder="KOHI SEKAI" />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">Subtitle (Kanji/Jepang)</label>
              <input type="text" value={aboutUs.subtitle || ''} onChange={e => setAboutUs({...aboutUs, subtitle: e.target.value})} className="w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg p-2 text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none transition-colors" placeholder="コーヒーの世界へようこそ" />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">Deskripsi Lengkap</label>
              <textarea value={aboutUs.description || ''} onChange={e => setAboutUs({...aboutUs, description: e.target.value})} className="w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg p-2 h-32 text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none transition-colors" placeholder="Kohi Sekai adalah..." />
            </div>

            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">Tahun Berdiri (Since)</label>
              <input type="text" value={aboutUs.since || '2026'} onChange={e => setAboutUs({...aboutUs, since: e.target.value})} className="w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg p-2 text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none transition-colors" placeholder="2026" />
            </div>

            <div className="pt-4 border-t border-border space-y-3">
              <h3 className="font-bold text-sm text-primary">Seksi Daftar Member (About Us)</h3>
              <p className="text-[10px] text-[var(--text-secondary)]">Kustomisasi judul dan deskripsi seksi member pada halaman Tentang Kami.</p>

              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1">Badge Kategori (Kecil di atas)</label>
                <input 
                  type="text" 
                  value={aboutUs.members_badge ?? 'Members'} 
                  onChange={e => setAboutUs({...aboutUs, members_badge: e.target.value})} 
                  className="w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg p-2 text-sm text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none transition-colors" 
                  placeholder="Members" 
                />
              </div>

              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1">Judul Utama (Gunakan baris baru untuk warna aksen)</label>
                <textarea 
                  value={aboutUs.members_title ?? 'TIGA\nRASA KOPI'} 
                  onChange={e => setAboutUs({...aboutUs, members_title: e.target.value})} 
                  className="w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg p-2 h-16 text-sm text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none transition-colors" 
                  placeholder={"TIGA\nRASA KOPI"} 
                />
                <p className="text-[10px] text-[var(--text-secondary)] mt-1">Baris pertama berwarna krem, baris kedua berwarna amber (aksen brand).</p>
              </div>

              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1">Deskripsi Tambahan</label>
                <input 
                  type="text" 
                  value={aboutUs.members_desc ?? 'Klik pada member untuk melihat profil lengkap.'} 
                  onChange={e => setAboutUs({...aboutUs, members_desc: e.target.value})} 
                  className="w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg p-2 text-sm text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none transition-colors" 
                  placeholder="Klik pada member untuk melihat profil lengkap." 
                />
              </div>
            </div>

            <div className="pt-4 border-t border-border">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold">Carousel Foto Grup (Maksimal 3 Gambar)</h3>
                <span className="text-xs text-[var(--text-secondary)]">Rasio Crop: 16:9</span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] mb-3">Setiap foto dapat disesuaikan crop & zoom-nya agar posisi di carousel About Us selalu pas.</p>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {(aboutUs.images || []).map((imgUrl, i) => (
                  <div key={i} className="relative group aspect-video rounded-xl overflow-hidden border border-border bg-[var(--background)]">
                    <img src={getAssetPath(imgUrl)} alt={`Foto Grup ${i+1}`} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-2">
                      <button 
                        type="button"
                        onClick={() => handleEditAboutCrop(i)}
                        className="bg-primary hover:bg-primary/90 text-[var(--text-primary)] px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors"
                        title="Atur Crop & Zoom"
                      >
                        <FaCrop size={12} /> Atur Crop
                      </button>
                      <button 
                        type="button"
                        onClick={() => removeAboutImage(i)} 
                        className="bg-red-500 hover:bg-red-600 text-[var(--text-primary)] p-2 rounded-lg text-xs transition-colors"
                        title="Hapus Foto"
                      >
                        <FaTrash size={12} />
                      </button>
                    </div>
                  </div>
                ))}

                {(aboutUs.images || []).length < 3 && (
                  <DragDropZone onFileDrop={handleAboutFileSelect} className="w-full">
                    <label className="aspect-video w-full flex flex-col items-center justify-center gap-2 p-4 bg-[var(--background)] border-2 border-dashed border-[var(--border)] hover:border-[var(--primary)] hover:bg-[var(--primary)]/10 rounded-xl cursor-pointer text-center transition-colors">
                      <FaUpload className="text-xl text-[var(--primary)]" />
                      <span className="text-xs font-bold text-[var(--text-primary)]">
                        Upload &amp; Crop Foto ({(aboutUs.images || []).length}/3)
                      </span>
                      <span className="text-[11px] text-[var(--text-secondary)]">
                        Pilih file atau seret foto (16:9)
                      </span>
                      <input type="file" className="hidden" accept="image/*" onChange={handleAboutFileSelect} />
                    </label>
                  </DragDropZone>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'news' && (
        <div className="bg-surface p-6 rounded-2xl border border-border space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">News Carousel Settings</h2>
            <button onClick={handleSaveNews} disabled={saving} className="bg-primary text-[var(--text-primary)] px-4 py-2 rounded-lg font-bold flex items-center gap-2">
              <FaSave /> Simpan
            </button>
          </div>

          <div className="border-t border-border pt-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold">Daftar Berita (Maksimal 9)</h3>
              {newsItems.length < 9 && (
                <button onClick={addNewsItem} className="text-xs bg-[var(--border)] hover:bg-[var(--border)] px-3 py-1.5 rounded-lg font-bold">
                  + Tambah Berita
                </button>
              )}
            </div>
            
            <div className="space-y-4">
              {(Array.isArray(newsItems) ? newsItems : []).map((item, index) => (
                <div key={item.id || index} className="bg-background border border-border p-4 rounded-xl relative">
                  <button onClick={() => removeNewsItem(index)} className="absolute top-4 right-4 text-xs text-red-400 hover:text-red-300 font-bold">
                    Hapus
                  </button>
                  <h4 className="text-sm font-bold mb-3 text-primary">Berita {index + 1}</h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs text-[var(--text-secondary)] mb-1">Judul Berita</label>
                        <input type="text" value={item.title} onChange={e => updateNewsItem(index, 'title', e.target.value)} className="w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg p-2 text-sm text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none transition-colors" placeholder="Judul..." />
                      </div>
                      <div>
                        <label className="block text-xs text-[var(--text-secondary)] mb-1">Link Instagram (Opsional)</label>
                        <input type="text" value={item.ig_link} onChange={e => updateNewsItem(index, 'ig_link', e.target.value)} className="w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg p-2 text-sm text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none transition-colors" placeholder="https://instagram.com/..." />
                      </div>
                      <div>
                        <label className="block text-xs text-[var(--text-secondary)] mb-1">Isi Singkat (Summary)</label>
                        <textarea value={item.summary} onChange={e => updateNewsItem(index, 'summary', e.target.value)} className="w-full bg-surface border border-border rounded-lg p-2 text-sm h-20" placeholder="Isi berita..." />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-xs text-[var(--text-secondary)] mb-1">Gambar Banner (Landscape)</label>
                      {item.image_url ? (
                        <div className="relative w-full aspect-video rounded-lg overflow-hidden border border-border mb-2">
                          <img src={item.image_url} alt="Preview" className="w-full h-full object-cover" />
                        </div>
                      ) : (
                        <div className="w-full aspect-video bg-surface border border-dashed border-border rounded-lg flex items-center justify-center mb-2">
                          <span className="text-xs text-[var(--text-secondary)]">Belum ada gambar</span>
                        </div>
                      )}
                      <DragDropZone onFileDrop={(e) => handleNewsImageUpload(e, index)} className="w-full">
                        <label className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary/10 border border-primary/20 hover:bg-primary/20 text-primary text-xs font-bold rounded-lg cursor-pointer w-full justify-center">
                          <FaUpload /> Upload / Tarik Gambar
                          <input type="file" className="hidden" accept="image/*" onChange={(e) => handleNewsImageUpload(e, index)} />
                        </label>
                      </DragDropZone>
                    </div>
                  </div>
                </div>
              ))}
              
              {newsItems.length === 0 && (
                <div className="text-center py-8 text-[var(--text-secondary)] text-sm">Belum ada berita. Klik tombol + Tambah Berita.</div>
              )}
            </div>
          </div>
        </div>
      )}

      {subTab === 'faq' && (
        <div className="bg-surface p-6 rounded-2xl border border-border space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">FAQ Section Settings</h2>
            <button onClick={handleSaveFaq} disabled={saving} className="bg-primary text-[var(--text-primary)] px-4 py-2 rounded-lg font-bold flex items-center gap-2">
              <FaSave /> Simpan
            </button>
          </div>
          
          <div className="space-y-6 mt-4">
            {faqItems.map((item, i) => (
              <div key={i} className="p-4 border border-border rounded-lg bg-background space-y-4 relative">
                <button 
                  onClick={() => handleRemoveFaqItem(i)}
                  className="absolute top-2 right-2 text-red-500 hover:text-red-400"
                  title="Hapus"
                >
                  <FaTrash />
                </button>
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">Pertanyaan (Q)</label>
                  <input type="text" value={item.q} onChange={e => handleChangeFaqItem(i, 'q', e.target.value)} className="w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg p-2 text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none transition-colors" placeholder="Contoh: Bagaimana cara membeli tiket?" />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">Jawaban (A)</label>
                  <textarea value={item.a} onChange={e => handleChangeFaqItem(i, 'a', e.target.value)} className="w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg p-2 h-24 text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none transition-colors" placeholder="Contoh: Kamu bisa memesan di halaman shop." />
                </div>
              </div>
            ))}
            
            <button onClick={handleAddFaqItem} className="w-full py-3 border-2 border-dashed border-border rounded-lg text-[var(--text-secondary)] hover:text-primary hover:border-primary transition-colors flex items-center justify-center gap-2">
              <FaPlus /> Tambah Pertanyaan
            </button>
          </div>
          
          <div className="border-t border-border pt-6 space-y-4">
            <h3 className="font-bold text-lg">Contact Person (WhatsApp)</h3>
            <p className="text-xs text-[var(--text-secondary)]">Atur Contact Person (CP) yang ditampilkan di bawah tombol "Tanya via IG".</p>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="w-full sm:w-1/3">
                <label className="block text-xs text-[var(--text-secondary)] mb-1">Nama CP (opsional)</label>
                <input type="text" value={faqCp.name || ''} onChange={e => setFaqCp({...faqCp, name: e.target.value})} className="w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg p-2 text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none transition-colors" placeholder="Contoh: Admin Kohi Sekai" />
              </div>
              <div className="w-full sm:w-1/3">
                <label className="block text-xs text-[var(--text-secondary)] mb-1">Nomor WhatsApp CP (opsional)</label>
                <input type="text" value={faqCp.phone || ''} onChange={e => setFaqCp({...faqCp, phone: e.target.value})} className="w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg p-2 text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none transition-colors" placeholder="Contoh: 6281234567890" />
              </div>
              <div className="w-full sm:w-1/3">
                <label className="block text-xs text-[var(--text-secondary)] mb-1">Catatan CP (opsional)</label>
                <input type="text" value={faqCp.note || ''} onChange={e => setFaqCp({...faqCp, note: e.target.value})} className="w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg p-2 text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none transition-colors" placeholder="Info singkat kontak" />
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'social' && (
        <div className="bg-surface p-6 rounded-2xl border border-border space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Social Media Settings</h2>
            <button onClick={handleSaveSocial} disabled={saving} className="bg-primary text-[var(--text-primary)] px-4 py-2 rounded-lg font-bold flex items-center gap-2">
              <FaSave /> Simpan
            </button>
          </div>
          
          <div className="space-y-4 mt-4">
            {socialLinks.map((link, index) => (
              <div key={index} className="bg-background border border-border p-4 rounded-xl relative flex flex-col sm:flex-row gap-4 items-center">
                <div className="w-full sm:w-1/3">
                  <div className="font-bold text-text-primary pl-2">{link.platform}</div>
                </div>
                <div className="w-full sm:w-2/3">
                  <input 
                    type="text" 
                    value={link.url} 
                    onChange={e => updateSocialLink(index, 'url', e.target.value)} 
                    className="w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg p-2 text-sm text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none transition-colors" 
                    placeholder={`Kosongkan untuk redirect ke IG Kohi Sekai`} 
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'footer' && (
        <div className="bg-surface p-6 rounded-2xl border border-border space-y-4">
          <h2 className="text-xl font-bold">Footer Settings</h2>
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1">Brand Description</label>
            <textarea value={footerSection.brand_description} onChange={e => setFooterSection({...footerSection, brand_description: e.target.value})} className="w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg p-2 h-24 text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none transition-colors" />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1">Copyright Text</label>
            <input type="text" value={footerSection.copyright_text} onChange={e => setFooterSection({...footerSection, copyright_text: e.target.value})} className="w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg p-2 text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none transition-colors" />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1">Tagline Footer</label>
            <input type="text" value={footerSection.tagline || ''} onChange={e => setFooterSection({...footerSection, tagline: e.target.value})} className="w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg p-2 text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none transition-colors" placeholder="Contoh: Unit idol resmi" />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1">Lokasi / Keterangan Singkat</label>
            <input type="text" value={footerSection.location || ''} onChange={e => setFooterSection({...footerSection, location: e.target.value})} className="w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg p-2 text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none transition-colors" placeholder="Kota atau keterangan resmi" />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1">Tagline Kanji Bawah (コーヒーの世界)</label>
            <input type="text" value={footerSection.tagline_jp ?? 'コーヒーの世界'} onChange={e => setFooterSection({...footerSection, tagline_jp: e.target.value})} className="w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg p-2 text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none transition-colors" placeholder="コーヒーの世界" />
            <p className="text-[10px] text-[var(--text-secondary)] mt-1">Teks kanji yang tampil di pojok kanan bawah footer di samping hak cipta.</p>
          </div>
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1">Subjudul Kanji Brand (Header Footer)</label>
            <input type="text" value={footerSection.brand_subtitle_jp ?? 'コーヒーの世界へようこそ'} onChange={e => setFooterSection({...footerSection, brand_subtitle_jp: e.target.value})} className="w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg p-2 text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none transition-colors" placeholder="コーヒーの世界へようこそ" />
            <p className="text-[10px] text-[var(--text-secondary)] mt-1">Teks kanji yang tampil di bawah logo KOHI SEKAI pada footer.</p>
          </div>
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1">Creator Website Credit (Teks)</label>
            <input type="text" value={footerSection.creator_text ?? '@ikifer'} onChange={e => setFooterSection({...footerSection, creator_text: e.target.value})} className="w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg p-2 text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none transition-colors" placeholder="@ikifer" />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1">Creator Website URL</label>
            <input type="text" value={footerSection.creator_url ?? 'https://instagram.com/ikifer'} onChange={e => setFooterSection({...footerSection, creator_url: e.target.value})} className="w-full bg-[var(--input-bg)] border border-[var(--border)] rounded-lg p-2 text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none transition-colors" placeholder="https://instagram.com/ikifer" />
          </div>
          <button onClick={() => handleSave('footer_settings', footerSection)} disabled={saving} className="bg-primary text-[var(--text-primary)] px-4 py-2 rounded-lg font-bold flex items-center gap-2">
            <FaSave /> Simpan
          </button>
        </div>
      )}

      {/* Image Cropper Modal (Group Photo) */}
      <ImageCropperModal
        isOpen={cropModalOpen}
        onClose={() => { setCropModalOpen(false); setCropImageSrc(null); }}
        imageSrc={cropImageSrc}
        aspect={16 / 9}
        onCropComplete={handleGroupPhotoCropComplete}
      />

      {/* About Us Image Cropper Modal */}
      <ImageCropperModal
        isOpen={aboutCropModalOpen}
        onClose={() => { setAboutCropModalOpen(false); setAboutCropImageSrc(null); setAboutCropIndex(null); }}
        imageSrc={aboutCropImageSrc}
        aspect={16 / 9}
        onCropComplete={handleAboutCropComplete}
      />
    </div>
  )
}

export default HomeCmsTab



