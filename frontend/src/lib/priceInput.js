export const parsePriceInput = (raw) => {
  if (raw === undefined || raw === null) return ''
  const cleaned = String(raw).trim().toLowerCase().replace(/^rp\.?\s*/i, '').replace(/\s+/g, '')
  if (!cleaned) return ''

  const suffixMatch = cleaned.match(/^([\d.,]+)(k|rb|jt)$/i)
  if (suffixMatch) {
    const numStr = suffixMatch[1].replace(',', '.')
    const numVal = parseFloat(numStr)
    if (!Number.isFinite(numVal)) return ''
    const multiplier = suffixMatch[2].toLowerCase() === 'jt' ? 1000000 : 1000
    const result = Math.round(numVal * multiplier)
    return result > 0 ? String(result) : '0'
  }

  const digits = cleaned.replace(/\D/g, '')
  return digits
}

export const formatPriceDisplay = (val) => {
  if (val === undefined || val === null || val === '') return ''
  const digits = String(val).replace(/\D/g, '')
  return digits ? Number(digits).toLocaleString('id-ID') : ''
}
