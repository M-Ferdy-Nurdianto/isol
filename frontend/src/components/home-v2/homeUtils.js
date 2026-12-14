import { getAssetPath } from '../../lib/pathUtils'

export const MONTH_SHORT = {
  Januari: 'Jan',
  Februari: 'Feb',
  Maret: 'Mar',
  April: 'Apr',
  Mei: 'Mei',
  Juni: 'Jun',
  Juli: 'Jul',
  Agustus: 'Agu',
  September: 'Sep',
  Oktober: 'Okt',
  November: 'Nov',
  Desember: 'Des',
}

export function assetUrl(url, fallback) {
  const chosen = url && !String(url).includes('placeholder') ? url : fallback
  if (!chosen) return null
  return String(chosen).startsWith('http') ? chosen : getAssetPath(chosen)
}

export function eventParts(event) {
  if (!event) return null
  const day = String(event.tanggal || '').padStart(2, '0')
  const month = event.bulan || ''
  const year = event.tahun || ''
  const shortMonth = MONTH_SHORT[month] || month
  return {
    day,
    month,
    year,
    shortMonth,
    short: [day, shortMonth, year].filter(Boolean).join(' '),
    long: [day, month, year].filter(Boolean).join(' '),
  }
}

export function eventTitle(event) {
  return event?.nama_event || event?.nama || 'Live Kohi Sekai'
}

export function checkoutUrl(event) {
  if (!event?.id) return '/shop'
  return `/checkout?eventId=${event.id}`
}

export function rupiah(value) {
  if (value === null || value === undefined || value === '') return null
  const number = Number(value)
  if (!Number.isFinite(number)) return null
  return `Rp ${number.toLocaleString('id-ID')}`
}

export function newsDate(value) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}

export function youtubeEmbed(url) {
  if (!url) return null
  try {
    const parsed = new URL(url)
    if (parsed.hostname.includes('youtu.be')) {
      const id = parsed.pathname.replace('/', '')
      return id ? `https://www.youtube.com/embed/${id}` : null
    }
    if (parsed.hostname.includes('youtube.com')) {
      if (parsed.pathname.startsWith('/embed/')) return url
      const id = parsed.searchParams.get('v')
      return id ? `https://www.youtube.com/embed/${id}` : null
    }
  } catch {
    return null
  }
  return null
}

export function platformLabel(platform) {
  const key = String(platform || '').toLowerCase()
  if (key === 'spotify') return 'Spotify'
  if (key === 'youtube') return 'YouTube'
  if (key === 'apple') return 'Apple Music'
  if (key === 'tiktok') return 'TikTok'
  if (key === 'instagram') return 'Instagram'
  return platform || 'Musik'
}

export function scrollToId(id) {
  if (typeof document === 'undefined') return
  const target = document.getElementById(id)
  if (!target) return
  if (typeof window !== 'undefined' && window.__lenis?.scrollTo) {
    window.__lenis.scrollTo(target, { offset: 0, duration: 1.1 })
    return
  }
  target.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
