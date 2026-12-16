const NEWS_DATE_FORMATTER = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

const NEWS_TIME_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

const EPOCH_MS_REGEX = /^\d{13}$/
const MIN_EPOCH_MS = 1577836800000
const MAX_EPOCH_MS = 4102444800000

export function resolveNewsTimestamp(item) {
  if (!item || item._isDraft) return ''
  const explicit = item.date || item.published_at || item.created_at
  if (explicit) return explicit
  const rawId = String(item.id || '').trim()
  if (EPOCH_MS_REGEX.test(rawId)) {
    const ms = Number(rawId)
    if (ms >= MIN_EPOCH_MS && ms <= MAX_EPOCH_MS) {
      return new Date(ms).toISOString()
    }
  }
  return ''
}

export function formatNewsDateTime(item) {
  const raw = resolveNewsTimestamp(item)
  if (!raw) return ''
  const parsed = new Date(raw)
  if (Number.isNaN(parsed.getTime())) return ''
  return `${NEWS_DATE_FORMATTER.format(parsed)} · ${NEWS_TIME_FORMATTER.format(parsed)}`
}
