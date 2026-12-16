import React, { useState, useEffect, useRef } from 'react'
import { FaPlus, FaEdit, FaTrash, FaYoutube, FaSpotify, FaImage, FaArrowLeft, FaGripVertical } from 'react-icons/fa'
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, rectSortingStrategy, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import Swal from 'sweetalert2'
import api from '../../../lib/api'
import { showToast } from '../../../lib/toast'
import DragDropImageUpload from '../components/DragDropImageUpload'

const extractYouTubeID = (url) => {
  const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/
  const match = url.match(regExp)
  return (match && match[7].length === 11) ? match[7] : false
}

const SortableMusicCard = ({ item, openForm, handleDelete }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.8 : 1,
  }

  return (
    <div ref={setNodeRef} style={style} className="bg-surface border border-border rounded-2xl overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.8)] group transition-all duration-300 hover:border-[var(--border)] relative">
      <div 
        {...attributes} 
        {...listeners} 
        className="absolute top-3 left-3 w-8 h-8 bg-black/80 border border-[var(--border)] rounded-lg flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-grab active:cursor-grabbing z-20 shadow-lg hover:bg-[var(--border)] transition-colors"
        title="Drag untuk mengubah urutan"
      >
        <FaGripVertical />
      </div>

      <div className="relative aspect-video bg-[var(--surface)] border-b border-[var(--border)] flex items-center justify-center overflow-hidden">
        {item.thumbnail_url ? (
          <img src={item.thumbnail_url} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="text-[var(--text-secondary)]">
            <FaImage size={40} />
          </div>
        )}
      </div>
      <div className="p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-lg font-bold text-[var(--text-primary)] truncate">{item.title}</h3>
          {item.theme_color && (
            <span
              className="w-3.5 h-3.5 rounded-full border border-white/20 shrink-0"
              style={{ backgroundColor: item.theme_color }}
              title={`Warna Custom: ${item.theme_color}`}
            />
          )}
        </div>
        <div className="flex gap-2 mt-5">
          <button onClick={() => openForm(item)} className="flex-1 bg-[var(--border)] hover:bg-[var(--border)] text-[var(--text-primary)] px-3 py-2 rounded-lg text-sm font-bold flex justify-center items-center gap-2 border border-[var(--border)] transition-colors">
            <FaEdit /> Edit
          </button>
          <button onClick={() => handleDelete(item.id, item.title)} className="px-4 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg border border-red-500/20 flex items-center justify-center transition-colors">
            <FaTrash />
          </button>
        </div>
      </div>
    </div>
  )
}

import { adminTabCache } from '../adminTabCache'

const MusicTab = () => {
  const [music, setMusic] = useState(adminTabCache.musicList || [])
  const [loading, setLoading] = useState(!adminTabCache.musicList)
  const [showForm, setShowForm] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  
  const [formData, setFormData] = useState({
    platform: 'youtube',
    title: '',
    link: '',
    thumbnail_url: '',
    theme_color: '',
    status: 'published',
    order: 0
  })

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleDragEnd = async (event) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    let newArray = []
    setMusic((items) => {
      const itemToMove = items.find(i => i.id === active.id)
      if (!itemToMove) return items

      let spotifyList = items.filter(i => i.platform === 'spotify')
      let youtubeList = items.filter(i => i.platform === 'youtube')

      if (itemToMove.platform === 'spotify') {
        const oldIndex = spotifyList.findIndex(i => i.id === active.id)
        const newIndex = spotifyList.findIndex(i => i.id === over.id)
        if (newIndex !== -1) {
          spotifyList = arrayMove(spotifyList, oldIndex, newIndex)
        }
      } else {
        const oldIndex = youtubeList.findIndex(i => i.id === active.id)
        const newIndex = youtubeList.findIndex(i => i.id === over.id)
        if (newIndex !== -1) {
          youtubeList = arrayMove(youtubeList, oldIndex, newIndex)
        }
      }

      newArray = [...spotifyList, ...youtubeList]
      adminTabCache.musicList = newArray
      return newArray
    })

    if (newArray.length === 0) return

    try {
      const payload = newArray.map((item, idx) => ({ id: item.id, order: idx }))
      await api.patch('/music/bulk/reorder', { items: payload }, { skipGlobalLoading: true })
    } catch (error) {
      showToast.error('Gagal menyimpan urutan baru')
      fetchMusic()
    }
  }

  const [coverFile, setCoverFile] = useState(null)
  const [coverPreview, setCoverPreview] = useState('')
  const [saving, setSaving] = useState(false)

  const fileInputRef = useRef(null)

  useEffect(() => {
    fetchMusic({ silent: Boolean(adminTabCache.musicList) })
  }, [])

  const fetchMusic = async ({ silent = false } = {}) => {
    try {
      if (!silent) setLoading(true)
      const res = await api.get('/music', {
        params: { isAdmin: 'true', _t: Date.now() },
        headers: { 'Cache-Control': 'no-cache' }
      })
      const list = res.data.data || []
      adminTabCache.musicList = list
      setMusic(list)
    } catch (error) {
      console.error(error)
      if (!silent) showToast.error('Gagal mengambil data musik')
    } finally {
      if (!silent) setLoading(false)
    }
  }

  const [fetchingMeta, setFetchingMeta] = useState(false)

  const handleLinkChange = async (e) => {
    const link = e.target.value
    const lower = link.toLowerCase()
    const detectedPlatform = lower.includes('spotify.com')
      ? 'spotify'
      : (lower.includes('youtube.com') || lower.includes('youtu.be'))
        ? 'youtube'
        : formData.platform

    setFormData(prev => ({ ...prev, link, platform: detectedPlatform }))

    if (detectedPlatform === 'youtube') {
      const videoId = extractYouTubeID(link)
      if (videoId) {
        setFormData(prev => ({
          ...prev,
          link,
          thumbnail_url: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`
        }))
        setFetchingMeta(true)
        try {
          const res = await fetch(`https://noembed.com/embed?url=${encodeURIComponent(link)}`)
          const data = await res.json()
          if (data?.title) {
            setFormData(prev => ({ ...prev, title: data.title }))
          }
        } catch (err) {
          console.warn('[MusicTab] noembed fetch failed:', err)
        } finally {
          setFetchingMeta(false)
        }
      } else {
        setFormData(prev => ({ ...prev, thumbnail_url: '' }))
      }
    } else if (detectedPlatform === 'spotify') {
      if (link.includes('spotify.com')) {
        setFetchingMeta(true)
        try {
          const res = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(link)}`)
          const data = await res.json()
          setFormData(prev => ({
            ...prev,
            title: data.title || prev.title,
            thumbnail_url: data.thumbnail_url || prev.thumbnail_url
          }))
          if (data.thumbnail_url) {
            setCoverPreview(data.thumbnail_url)
          }
        } catch (err) {
          console.warn('[MusicTab] Spotify oEmbed fetch failed:', err)
        } finally {
          setFetchingMeta(false)
        }
      }
    }
  }

  const handlePlatformChange = (platform) => {
    setFormData(prev => ({ ...prev, platform, thumbnail_url: '', link: '' }))
    setCoverFile(null)
    setCoverPreview('')
  }

  const openForm = (item = null) => {
    if (item) {
      setEditingItem(item)
      setFormData({
        platform: item.platform,
        title: item.title,
        link: item.link,
        thumbnail_url: item.thumbnail_url || '',
        theme_color: item.theme_color || '',
        order: item.order || 0
      })
      setCoverPreview(item.platform === 'spotify' ? (item.thumbnail_url || '') : '')
    } else {
      setEditingItem(null)
      setFormData({
        platform: 'youtube',
        title: '',
        link: '',
        thumbnail_url: '',
        theme_color: '',
        order: music.length
      })
      setCoverPreview('')
    }
    setCoverFile(null)
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingItem(null)
  }

  const handleCoverChange = (file) => {
    if (!file) return
    setCoverFile(file)
    setCoverPreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.title || !formData.link) {
      return showToast.warning('Title dan Link wajib diisi')
    }

    if (formData.platform === 'youtube' && !extractYouTubeID(formData.link)) {
      return showToast.warning('Link YouTube tidak valid')
    }

    if (formData.platform === 'spotify' && !formData.link.includes('spotify.com')) {
      return showToast.warning('Link Spotify tidak valid')
    }

    setSaving(true)
    try {
      let finalThumbnailUrl = formData.thumbnail_url

      if (formData.platform === 'spotify' && coverFile) {
        const formDataUpload = new FormData()
        formDataUpload.append('file', coverFile)
        const uploadRes = await api.post('/upload/music-cover', formDataUpload, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
        finalThumbnailUrl = uploadRes.data.data.url
      }

      const payload = {
        ...formData,
        thumbnail_url: finalThumbnailUrl,
        order: parseInt(formData.order) || 0
      }

      if (editingItem) {
        const res = await api.patch(`/music/${editingItem.id}`, payload)
        const updated = res.data?.data
        if (updated?.id) {
          setMusic((prev) => {
            const next = prev.map((item) => (item.id === updated.id ? updated : item))
            adminTabCache.musicList = next
            return next
          })
        }
        showToast.success('Musik berhasil diupdate')
      } else {
        const res = await api.post('/music', payload)
        const created = res.data?.data
        if (created?.id) {
          setMusic((prev) => {
            const next = [...prev, created]
            adminTabCache.musicList = next
            return next
          })
        }
        showToast.success('Musik berhasil ditambahkan')
      }
      closeForm()
      await fetchMusic({ silent: true })
    } catch (error) {
      showToast.error(error.response?.data?.error || 'Gagal menyimpan musik')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id, title) => {
    const result = await Swal.fire({
      title: 'Hapus Musik?',
      text: `Yakin ingin menghapus ${title}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Ya, Hapus'
    })

    if (!result.isConfirmed) return

    try {
      await api.delete(`/music/${id}`)
      setMusic((prev) => {
        const next = prev.filter((item) => item.id !== id)
        adminTabCache.musicList = next
        return next
      })
      showToast.success('Musik dihapus')
      await fetchMusic({ silent: true })
    } catch (error) {
      showToast.error('Gagal menghapus musik')
    }
  }

  return (
    <div className="space-y-6">
      {!showForm ? (
        <>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-surface border border-border p-6 rounded-2xl shadow-sm">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-[var(--text-primary)] flex items-center gap-2">
            Music CMS
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mt-1">Kelola portofolio musik (YouTube & Spotify)</p>
        </div>
        <button
          onClick={() => openForm()}
          className="bg-primary hover:bg-primary/90 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all shadow-sm"
        >
          <FaPlus /> Tambah Musik
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-primary">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={music.map(i => i.id)} strategy={rectSortingStrategy}>
            <div>
              <h3 className="text-xl font-bold text-[var(--text-primary)] mb-4 flex items-center gap-2"><FaSpotify className="text-[#1DB954]" /> Spotify Tracks</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
                {music.filter(m => m.platform === 'spotify').map(item => (
                  <SortableMusicCard key={item.id} item={item} openForm={openForm} handleDelete={handleDelete} />
                ))}
                {music.filter(m => m.platform === 'spotify').length === 0 && (
                  <div className="col-span-full py-10 text-center text-[var(--text-secondary)] rounded-2xl border border-dashed border-[var(--border)] bg-[var(--border)]">
                    Belum ada data Spotify
                  </div>
                )}
              </div>

              <h3 className="text-xl font-bold text-[var(--text-primary)] mb-4 flex items-center gap-2"><FaYoutube className="text-red-500" /> YouTube Videos</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {music.filter(m => m.platform === 'youtube').map(item => (
                  <SortableMusicCard key={item.id} item={item} openForm={openForm} handleDelete={handleDelete} />
                ))}
                {music.filter(m => m.platform === 'youtube').length === 0 && (
                  <div className="col-span-full py-10 text-center text-[var(--text-secondary)] rounded-2xl border border-dashed border-[var(--border)] bg-[var(--border)]">
                    Belum ada data YouTube
                  </div>
                )}
              </div>
            </div>
          </SortableContext>
        </DndContext>
      )}
      </>
      ) : (
        <div className="space-y-6 animate-fade-in max-w-3xl mx-auto">
          <div className="flex items-center gap-3">
            <button
              onClick={closeForm}
              className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] p-2 hover:bg-[var(--border)] rounded-lg transition-colors"
              title="Kembali"
            >
              <FaArrowLeft />
            </button>
            <div>
              <h2 className="text-xl md:text-2xl font-black text-[var(--text-primary)] tracking-tight">
                {editingItem ? 'Edit Musik' : 'Tambah Musik Baru'}
              </h2>
              <p className="text-xs text-[var(--text-secondary)] font-medium mt-1">
                {editingItem ? 'Ubah detail lagu / video musik.' : 'Tambahkan lagu atau video musik ke halaman Music.'}
              </p>
            </div>
          </div>
            
          <form onSubmit={handleSubmit} className="bg-surface border border-border rounded-2xl p-6 space-y-6 shadow-2xl">
              <div className="space-y-4">
                <label className="block text-sm font-bold text-[var(--text-secondary)]">Platform</label>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => handlePlatformChange('youtube')}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border font-bold transition-all ${
                      formData.platform === 'youtube' 
                      ? 'bg-red-500/10 border-red-500/50 text-red-400' 
                      : 'bg-[var(--border)] border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--border)]'
                    }`}
                  >
                    <FaYoutube size={20} /> YouTube
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePlatformChange('spotify')}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border font-bold transition-all ${
                      formData.platform === 'spotify' 
                      ? 'bg-[#1DB954]/10 border-[#1DB954]/50 text-[#1DB954]' 
                      : 'bg-[var(--border)] border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--border)]'
                    }`}
                  >
                    <FaSpotify size={20} /> Spotify
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-[var(--text-secondary)]">Link {formData.platform === 'youtube' ? 'Video' : 'Track/Album'} <span className="text-red-400">*</span></label>
                <div className="relative">
                  <input
                    type="url"
                    required
                    value={formData.link}
                    onChange={handleLinkChange}
                    className="w-full bg-black/30 border border-[var(--border)] rounded-xl px-4 py-3 text-[var(--text-primary)] focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all pr-10"
                    placeholder={formData.platform === 'youtube' ? 'https://youtube.com/watch?v=...' : 'https://open.spotify.com/track/...'}
                  />
                  {fetchingMeta && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    </div>
                  )}
                </div>
                {fetchingMeta && (
                  <p className="text-[11px] text-[var(--text-secondary)] animate-pulse">Mengambil judul & thumbnail otomatis...</p>
                )}
                {!fetchingMeta && formData.title && formData.link && (
                  <p className="text-[11px] text-emerald-400 flex items-center gap-1">
                    <span>&#10003;</span> Judul otomatis terisi: <span className="font-bold truncate max-w-[300px]">{formData.title}</span>
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-[var(--text-secondary)]">Judul (Title) <span className="text-red-400">*</span></label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-black/30 border border-[var(--border)] rounded-xl px-4 py-3 text-[var(--text-primary)] focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all"
                  placeholder="Contoh: Close Friend (otomatis terisi dari link)"
                />
              </div>

              {formData.platform === 'youtube' && formData.thumbnail_url && (
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-[var(--text-secondary)]">Preview Thumbnail</label>
                  <div className="aspect-video w-full max-w-sm rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--background)]">
                    <img src={formData.thumbnail_url} alt="Thumbnail preview" className="w-full h-full object-cover" />
                  </div>
                </div>
              )}

              {formData.platform === 'spotify' && (
                <>
                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-[var(--text-secondary)]">Cover Artwork (Opsional)</label>
                    <DragDropImageUpload
                      onImageChange={handleCoverChange}
                      previewUrl={coverPreview}
                      onRemove={() => { setCoverFile(null); setCoverPreview(''); setFormData(p => ({...p, thumbnail_url: ''})) }}
                    />
                  </div>

                  <div className="space-y-3 bg-[var(--background)] border border-[var(--border)] p-4 rounded-xl">
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="block text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                          Warna Card / Player (Opsional)
                        </label>
                        <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                          Sesuaikan warna card musik sesuka admin. Kosongkan untuk mengikuti warna asli dari link Spotify.
                        </p>
                      </div>
                      {formData.theme_color && (
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, theme_color: '' })}
                          className="text-[11px] text-red-400 hover:text-red-300 font-bold transition"
                        >
                          Reset ke Asli Spotify
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, theme_color: '' })}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                          !formData.theme_color
                            ? 'bg-[#1DB954]/20 border-[#1DB954] text-[#1DB954] shadow-sm'
                            : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        Asli Spotify (Default)
                      </button>

                      {[
                        { name: 'Dark Mode', color: '#121212' },
                        { name: 'Deep Espresso', color: '#1A1512' },
                        { name: 'Dark Coffee', color: '#241E19' },
                        { name: 'Warm Amber', color: '#E8944A' },
                        { name: 'Ungu Spesial', color: '#A855F7' },
                        { name: 'Spotify Green', color: '#1DB954' },
                      ].map(preset => (
                        <button
                          key={preset.color}
                          type="button"
                          onClick={() => setFormData({ ...formData, theme_color: preset.color })}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                            formData.theme_color === preset.color
                              ? 'ring-2 ring-offset-2 ring-offset-[var(--surface)] ring-[var(--primary)] text-white'
                              : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                          }`}
                          style={formData.theme_color === preset.color ? { backgroundColor: preset.color, borderColor: preset.color } : {}}
                        >
                          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: preset.color }} />
                          <span>{preset.name}</span>
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <label className="text-xs text-[var(--text-secondary)] font-medium">Atau custom:</label>
                      <input
                        type="color"
                        value={formData.theme_color || '#1A1512'}
                        onChange={e => setFormData({ ...formData, theme_color: e.target.value })}
                        className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-0"
                        title="Pilih warna custom"
                      />
                      <input
                        type="text"
                        placeholder="Hex (#...)"
                        value={formData.theme_color || ''}
                        onChange={e => setFormData({ ...formData, theme_color: e.target.value })}
                        className="px-3 py-1.5 bg-[var(--surface)] border border-[var(--border)] text-[var(--text-primary)] rounded-lg text-xs font-mono w-28 focus:outline-none focus:border-[var(--primary)]"
                      />
                      {formData.theme_color && (
                        <div
                          className="w-6 h-6 rounded-md border border-white/20 shrink-0"
                          style={{ backgroundColor: formData.theme_color }}
                          title="Preview Warna"
                        />
                      )}
                    </div>
                  </div>
                </>
              )}

              <div className="pt-4 flex justify-end gap-3 border-t border-[var(--border)]">
                <button type="button" onClick={closeForm} className="px-6 py-2.5 rounded-xl font-bold text-[var(--text-secondary)] hover:bg-[var(--border)] transition-colors">
                  Batal
                </button>
                <button type="submit" disabled={saving} className="bg-primary hover:bg-primary/90 text-white px-8 py-2.5 rounded-xl font-bold transition-all disabled:opacity-50">
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
        </div>
      )}
    </div>
  )
}

export default MusicTab

