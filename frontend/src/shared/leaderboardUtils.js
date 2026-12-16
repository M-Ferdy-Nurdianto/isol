export const PERIOD_OPTIONS = [
  { id: 'all', label: 'All Time' },
  { id: 'tahun', label: 'Tahun Ini' },
  { id: 'bulan', label: 'Bulan Ini' },
  { id: 'minggu', label: 'Minggu Ini' },
]

export const CHEKI_TYPE_OPTIONS = [
  { id: 'all', label: 'Semua Cheki' },
  { id: 'regular', label: 'Reguler Cheki' },
  { id: 'wide', label: 'Wide Cheki' },
]

export function getInitials(name) {
  if (!name) return 'KS'
  const parts = String(name).trim().split(/\s+/)
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  return String(name).slice(0, 2).toUpperCase()
}

export function normalizeLeaderboardRows(raw = []) {
  const seen = new Map()
  ;(Array.isArray(raw) ? raw : []).forEach((entry) => {
    const key = (entry?.name || '').trim().toUpperCase()
    if (!key) return
    const existing = seen.get(key)
    if (!existing || Number(entry.chekiCount) > Number(existing.chekiCount)) {
      seen.set(key, entry)
    }
  })
  return Array.from(seen.values())
    .sort((a, b) => Number(b.chekiCount) - Number(a.chekiCount))
    .slice(0, 10)
}

export function getRankTheme(rank) {
  const r = rank === 1 || rank === 2 || rank === 3 ? rank : 3
  return {
    bg: `var(--rank-${r}-bg)`,
    border: `var(--rank-${r}-border)`,
    badgeBg: `var(--rank-${r}-badge-bg)`,
    badgeFg: `var(--rank-${r}-badge-fg)`,
    sub: `var(--rank-${r}-sub)`,
  }
}

export function buildDesktopPodiumSlots(entries = []) {
  return [
    { rank: 2, entry: entries[1] || null },
    { rank: 1, entry: entries[0] || null },
    { rank: 3, entry: entries[2] || null },
  ]
}

export function buildMobilePodiumSlots(entries = []) {
  return [
    { rank: 1, entry: entries[0] || null },
    { rank: 2, entry: entries[1] || null },
    { rank: 3, entry: entries[2] || null },
  ]
}

export function buildRankFourToTen(entries = []) {
  return Array.from({ length: 7 }, (_, idx) => ({
    rank: idx + 4,
    entry: entries[idx + 3] || null,
  }))
}
