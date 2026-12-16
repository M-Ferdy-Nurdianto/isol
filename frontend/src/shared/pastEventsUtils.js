import { MONTH_SHORT, parseEventTimestampWIB, assetUrl } from '../components/home-v2/homeUtils'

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

export function getEventDateValue(event) {
  if (!event) return 0
  const ts = parseEventTimestampWIB(event)
  if (ts) return ts
  const year = Number(event.tahun) || 0
  const mIdx = MONTH_INDEX[String(event.bulan || '').trim().toLowerCase()] ?? 0
  const day = Number(event.tanggal) || 1
  return new Date(year, mIdx, day).getTime()
}

export function isPastEvent(event, nowDate = new Date()) {
  if (!event) return false
  if (event.is_past) return true
  const startOfToday = new Date(nowDate)
  startOfToday.setHours(0, 0, 0, 0)
  const mIdx = MONTH_INDEX[String(event.bulan || '').trim().toLowerCase()] ?? 0
  const eventDay = new Date(Number(event.tahun) || 0, mIdx, Number(event.tanggal) || 1)
  return eventDay < startOfToday
}

export function filterAndSortPastEvents(events = []) {
  const list = Array.isArray(events) ? events : []
  const now = new Date()
  return list
    .filter((ev) => isPastEvent(ev, now))
    .sort((a, b) => getEventDateValue(b) - getEventDateValue(a))
}

export function groupEventsByYear(pastEvents = []) {
  const groups = new Map()
  ;(Array.isArray(pastEvents) ? pastEvents : []).forEach((ev) => {
    const year = String(ev?.tahun || 'Lainnya')
    if (!groups.has(year)) groups.set(year, [])
    groups.get(year).push(ev)
  })
  return Array.from(groups.entries()).sort((a, b) => Number(b[0]) - Number(a[0]))
}

export function getEventGalleryPhotos(event) {
  const raw = Array.isArray(event?.event_gallery) ? event.event_gallery : []
  return raw
    .filter((item) => item && item.path && String(item.tipe || 'photo').toLowerCase() !== 'video')
    .map((item, idx) => ({
      id: item.id || `gallery-${idx}`,
      url: assetUrl(item.path) || item.path,
      credit: item.kredit || '',
    }))
}

export function formatShortEventDate(event) {
  if (!event) return '--'
  const day = String(event.tanggal || '').padStart(2, '0')
  const month = MONTH_SHORT[event.bulan] || event.bulan || ''
  const year = event.tahun || ''
  return [day, month, year].filter(Boolean).join(' ')
}
