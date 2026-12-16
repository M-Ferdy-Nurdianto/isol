const EVENT_MONTH_MAP = {
  januari: 0,
  februari: 1,
  maret: 2,
  april: 3,
  mei: 4,
  juni: 5,
  juli: 6,
  agustus: 7,
  september: 8,
  oktober: 9,
  november: 10,
  desember: 11,
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  jun: 5,
  jul: 6,
  agu: 7,
  ags: 7,
  sep: 8,
  okt: 9,
  nov: 10,
  des: 11
}

export const getTodayWibUtcMs = () => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date())
  const getPart = (type) => Number(parts.find((p) => p.type === type)?.value || 0)
  return Date.UTC(getPart('year'), getPart('month') - 1, getPart('day'))
}

export const parseEventDateUtcMs = (ev) => {
  if (!ev) return null
  if (ev.tanggal !== undefined && ev.tanggal !== null) {
    const raw = String(ev.tanggal).trim()
    if (raw && Number.isNaN(Number(raw))) {
      const parsed = new Date(raw)
      if (!Number.isNaN(parsed.getTime())) {
        return Date.UTC(parsed.getFullYear(), parsed.getMonth(), parsed.getDate())
      }
    }
  }
  const year = parseInt(ev.tahun, 10)
  const month = EVENT_MONTH_MAP[String(ev.bulan || '').trim().toLowerCase()]
  const day = parseInt(ev.tanggal, 10) || 1
  if (!Number.isNaN(year) && month !== undefined) {
    return Date.UTC(year, month, day)
  }
  return null
}

export const getNearestUpcomingEvent = (events = []) => {
  if (!Array.isArray(events) || events.length === 0) return null
  const todayMs = getTodayWibUtcMs()

  const upcoming = []
  const allDated = []
  const undated = []

  events.forEach((ev) => {
    const ms = parseEventDateUtcMs(ev)
    if (ms === null) {
      undated.push(ev)
      return
    }
    allDated.push({ ev, ms })
    if (!ev.is_past && ms >= todayMs) {
      upcoming.push({ ev, ms })
    }
  })

  if (upcoming.length > 0) {
    upcoming.sort((a, b) => a.ms - b.ms)
    return upcoming[0].ev
  }

  if (allDated.length > 0) {
    allDated.sort((a, b) => b.ms - a.ms)
    return allDated[0].ev
  }

  return undated[0] || events[0]
}

export const sortEventsForAdminFilter = (events = []) => {
  if (!Array.isArray(events) || events.length === 0) return []
  const todayMs = getTodayWibUtcMs()
  const upcoming = []
  const past = []
  const undated = []

  events.forEach((ev) => {
    const ms = parseEventDateUtcMs(ev)
    if (ms === null) {
      undated.push(ev)
    } else if (!ev.is_past && ms >= todayMs) {
      upcoming.push({ ev, ms })
    } else {
      past.push({ ev, ms })
    }
  })

  upcoming.sort((a, b) => a.ms - b.ms)
  past.sort((a, b) => b.ms - a.ms)
  return [...upcoming.map((x) => x.ev), ...past.map((x) => x.ev), ...undated]
}

export const getDefaultEventFilterId = (events = []) => {
  const nearest = getNearestUpcomingEvent(events)
  return nearest ? String(nearest.id) : 'all'
}
