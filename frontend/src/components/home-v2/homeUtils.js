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

const MONTH_INDEX = {
  januari: 0, jan: 0,
  februari: 1, feb: 1,
  maret: 2, mar: 2,
  april: 3, apr: 3,
  mei: 4,
  juni: 5, jun: 5,
  juli: 6, jul: 6,
  agustus: 7, agu: 7, aug: 7,
  september: 8, sep: 8,
  oktober: 9, okt: 9, oct: 9,
  november: 10, nov: 10,
  desember: 11, des: 11, dec: 11,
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
  const monthNum = MONTH_INDEX[String(month).trim().toLowerCase()]
  const mm = monthNum !== undefined ? String(monthNum + 1).padStart(2, '0') : ''
  return {
    day,
    month,
    year,
    mm,
    shortMonth,
    dotted: [year, mm, day].filter(Boolean).join('.'),
    shortDot: [day, mm].filter(Boolean).join('.'),
    short: [day, shortMonth, year].filter(Boolean).join(' '),
    long: [day, month, year].filter(Boolean).join(' '),
  }
}

export function parseEventTimestampWIB(event) {
  if (!event) return null

  const timeMatch = String(event.time || event.jam || event.event_time || '').match(/(\d{1,2})[:.](\d{2})/)
  const hh = timeMatch ? String(Math.min(23, Number(timeMatch[1]))).padStart(2, '0') : '10'
  const mm = timeMatch ? String(Math.min(59, Number(timeMatch[2]))).padStart(2, '0') : '00'

  if (event.date) {
    const iso = String(event.date).trim()
    const ts = Date.parse(`${iso}T${hh}:${mm}:00+07:00`)
    if (!Number.isNaN(ts)) return ts
  }

  const day = Number(event.tanggal)
  const year = Number(event.tahun)
  const monthIdx = MONTH_INDEX[String(event.bulan || '').trim().toLowerCase()]
  if (Number.isFinite(day) && Number.isFinite(year) && monthIdx !== undefined) {
    const monthStr = String(monthIdx + 1).padStart(2, '0')
    const dayStr = String(day).padStart(2, '0')
    const ts = Date.parse(`${year}-${monthStr}-${dayStr}T${hh}:${mm}:00+07:00`)
    if (!Number.isNaN(ts)) return ts
  }

  return null
}

export function getCountdownParts(targetTs, nowTs) {
  if (!targetTs) return null
  const diff = targetTs - nowTs
  if (diff <= 0) {
    return { passed: true, days: 0, hours: 0, minutes: 0, seconds: 0 }
  }
  const totalSec = Math.floor(diff / 1000)
  return {
    passed: false,
    days: Math.floor(totalSec / 86400),
    hours: Math.floor((totalSec % 86400) / 3600),
    minutes: Math.floor((totalSec % 3600) / 60),
    seconds: totalSec % 60,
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
  const yyyy = date.getFullYear()
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const dd = String(date.getDate()).padStart(2, '0')
  return `${yyyy}.${mm}.${dd}`
}

export function youtubeId(url) {
  if (!url) return null
  try {
    const parsed = new URL(url)
    if (parsed.hostname.includes('youtu.be')) {
      const id = parsed.pathname.replace('/', '')
      return id || null
    }
    if (parsed.hostname.includes('youtube.com')) {
      if (parsed.pathname.startsWith('/embed/')) {
        return parsed.pathname.split('/embed/')[1]?.split('/')[0] || null
      }
      return parsed.searchParams.get('v') || null
    }
  } catch {
    return null
  }
  return null
}

export function youtubeEmbed(url, autoplay = false) {
  const id = youtubeId(url)
  if (!id) return null
  return `https://www.youtube.com/embed/${id}${autoplay ? '?autoplay=1' : ''}`
}

export function youtubeThumb(url) {
  const id = youtubeId(url)
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null
}

export function resolveMusicCover(item) {
  if (!item) return null
  const isYoutube = String(item.platform).toLowerCase() === 'youtube'
  const raw = item.thumbnail_url || (isYoutube ? youtubeThumb(item.link) : null)
  return raw ? assetUrl(raw) || raw : null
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
