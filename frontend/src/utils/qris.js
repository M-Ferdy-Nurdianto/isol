import jsQR from 'jsqr'
import QRCode from 'qrcode'

/**
 * Compute CRC-16/CCITT-FALSE checksum for EMVCo QRIS payload.
 */
export function crc16(str) {
  let crc = 0xffff
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8
    for (let j = 0; j < 8; j++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) : (crc << 1)
      crc &= 0xffff
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0')
}

/**
 * Strip existing top-level EMVCo tag 54 (Transaction Amount) if present,
 * so dynamic QRIS never ends up with duplicate tag 54.
 */
function stripTag54(payload) {
  let idx = 0
  let result = ''
  while (idx + 4 <= payload.length) {
    const tag = payload.slice(idx, idx + 2)
    const lenStr = payload.slice(idx + 2, idx + 4)
    const len = parseInt(lenStr, 10)
    if (!/^\d{2}$/.test(lenStr) || Number.isNaN(len) || idx + 4 + len > payload.length) {
      // Malformed TLV; safer to return original payload unchanged
      return payload
    }
    const chunk = payload.slice(idx, idx + 4 + len)
    if (tag !== '54') {
      result += chunk
    }
    idx += 4 + len
  }
  return result || payload
}

function normalizeAmount(amount) {
  // Amount must become a clean positive integer string (no decimals/dots/commas/currency).
  if (typeof amount === 'number') {
    return Number.isFinite(amount) ? Math.round(amount) : NaN
  }

  let raw = String(amount ?? '').trim()
  if (!raw) return NaN

  // Drop currency symbols, letters and whitespace but keep separators.
  raw = raw.replace(/[^0-9.,-]/g, '')
  if (!raw) return NaN

  const negative = raw.startsWith('-')
  raw = raw.replace(/-/g, '')

  // Indonesian thousand separators: 40.000 or 40.000,00
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(raw)) {
    raw = raw.replace(/\./g, '').replace(',', '.')
  } else if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(raw)) {
    // English thousand separators: 40,000 or 40,000.00
    raw = raw.replace(/,/g, '')
  } else {
    // Single decimal separator of any kind -> decimal point
    raw = raw.replace(',', '.')
  }

  const n = Number(raw)
  if (!Number.isFinite(n) || negative) return NaN
  return Math.round(n)
}

/**
 * Normalize ANY valid QRIS string into a clean STATIC body (no CRC, no Tag 54,
 * point-of-initiation forced to "11"). Accepts both static QRIS (010211) and
 * dynamic QRIS strings copied from another generator (010212, possibly already
 * carrying Tag 54).
 * @param {string} rawPayload
 * @returns {string} normalized body WITHOUT the trailing "6304" + CRC
 */
function toStaticBody(rawPayload) {
  if (typeof rawPayload !== 'string' || !rawPayload.trim()) {
    throw new Error('Payload QRIS tidak tersedia')
  }

  // Trim whitespace/newlines first.
  let body = rawPayload.trim()

  if (!body.startsWith('000201')) {
    throw new Error('Format QRIS tidak valid (harus diawali 000201)')
  }

  // Strip trailing CRC (6304XXXX). Be tolerant of a CRC tag placed earlier.
  if (/6304[0-9A-Fa-f]{4}$/.test(body)) {
    body = body.slice(0, -8)
  } else {
    const lastCrcIdx = body.lastIndexOf('6304')
    if (lastCrcIdx !== -1 && lastCrcIdx >= body.length - 8) {
      body = body.slice(0, lastCrcIdx)
    }
  }

  // Force the point-of-initiation method back to static (11) for storage,
  // regardless of whether the admin pasted a static or a dynamic QRIS string.
  if (body.startsWith('000201010212')) {
    body = '000201010211' + body.slice(12)
  }

  // Drop any existing Tag 54 so a single amount can be added deterministically.
  body = stripTag54(body)

  return body
}

/**
 * Build a crisp, canonical STATIC QRIS payload from any scanned/pasted QRIS
 * string. Trims whitespace, validates the 000201 prefix, strips any Tag 54
 * transaction amount, forces point-of-initiation to "11" and recalculates a
 * valid CRC-16/CCITT-FALSE checksum.
 * @param {string} rawPayload - Any valid QRIS string (static or dynamic)
 * @returns {string} clean static QRIS string (with CRC16)
 */
export function buildStaticQris(rawPayload) {
  const body = toStaticBody(rawPayload)
  const withCrcTag = body + '6304'
  return withCrcTag + crc16(withCrcTag)
}

/**
 * Backwards-compatible alias for buildStaticQris.
 * Handles static (010211) and dynamic (010212 with Tag 54) inputs alike.
 * @param {string} rawPayload - Any valid QRIS string pasted by the admin
 * @returns {string} normalized static QRIS string (with CRC16)
 */
export function normalizeStaticQris(rawPayload) {
  return buildStaticQris(rawPayload)
}

/**
 * Build a dynamic QRIS payload with a locked nominal amount.
 * @param {string} rawPayload - Static OR dynamic QRIS string (any valid QRIS)
 * @param {number|string} amount - Order total in IDR (positive integer)
 * @returns {string} Dynamic QRIS string with updated CRC16
 */
export function buildDynamicQris(rawPayload, amount) {
  // Normalizes (trim + strip CRC + 12->11 + strip Tag 54) and validates format.
  const body = toStaticBody(rawPayload)

  const intAmount = normalizeAmount(amount)
  if (!Number.isFinite(intAmount) || intAmount < 1) {
    throw new Error('Nominal tagihan harus lebih dari Rp0')
  }

  // Switch point of initiation method from static (11) to dynamic (12).
  // Only touch the EMVCo root tag 01 (right after the "000201" payload format tag).
  let dynamic = body.startsWith('000201010211')
    ? '000201010212' + body.slice(12)
    : body

  const amountStr = String(intAmount)
  const tag54 = '54' + String(amountStr.length).padStart(2, '0') + amountStr

  // Insert Tag 54 before country code (58) when possible; else append.
  if (dynamic.includes('5802ID')) {
    dynamic = dynamic.replace('5802ID', tag54 + '5802ID')
  } else {
    dynamic += tag54
  }

  const withCrcTag = dynamic + '6304'
  return withCrcTag + crc16(withCrcTag)
}

/**
 * Parse a top-level EMVCo TLV string into [{ tag, len, value, raw }].
 * Stops safely on malformed input.
 */
export function parseTlv(payload) {
  const out = []
  if (!payload || typeof payload !== 'string') return out
  let idx = 0
  while (idx + 4 <= payload.length) {
    const tag = payload.slice(idx, idx + 2)
    const lenStr = payload.slice(idx + 2, idx + 4)
    if (!/^\d{2}$/.test(lenStr)) break
    const len = parseInt(lenStr, 10)
    if (Number.isNaN(len) || idx + 4 + len > payload.length) break
    out.push({ tag, len, value: payload.slice(idx + 4, idx + 4 + len), raw: payload.slice(idx, idx + 4 + len) })
    idx += 4 + len
  }
  return out
}

function findTag(tlvs, tag) {
  const found = tlvs.find(t => t.tag === tag)
  return found ? found.value : ''
}

/**
 * Parse an EMVCo TLV string into a flat { tag: value } map.
 * Only top-level tags are mapped; nested templates are returned as raw values.
 */
export function parseEmvTags(payload) {
  const tags = {}
  if (!payload || typeof payload !== 'string') return tags
  for (const item of parseTlv(payload)) {
    tags[item.tag] = item.value
  }
  return tags
}

/**
 * Extract human-readable + verification fields from a QRIS payload.
 * Superset of the admin/checkout needs:
 * - merchantName (Tag 59), merchantCity (Tag 60), NMID, acquirer
 * - pointOfInitiation: '11' static, '12' dynamic
 * - amount (Tag 54), currency (Tag 53), country (Tag 58), CRC validity
 */
export function parseQrisInfo(payload) {
  const raw = String(payload || '').trim()
  const info = {
    raw,
    valid: /^000201/.test(raw),
    isValid: /^000201/.test(raw) && raw.length >= 40,
    pointOfInitiation: '',
    merchantName: '',
    merchantCity: '',
    country: '',
    currency: '',
    amount: '',
    nmid: '',
    acquirer: '',
    isDynamic: false,
    hasTag62: false,
    crc: '',
    crcValid: false,
  }
  if (!raw) return info

  const tlvs = parseTlv(raw)
  const tags = parseEmvTags(raw)

  info.pointOfInitiation = tags['01'] || ''
  info.merchantName = tags['59'] || ''
  info.merchantCity = tags['60'] || ''
  info.country = tags['58'] || ''
  info.currency = tags['53'] || ''
  info.amount = tags['54'] || ''
  info.hasTag62 = Boolean(tags['62'])
  info.isDynamic = info.pointOfInitiation === '12' || raw.includes('010212')

  // Acquirer + NMID live in the merchant-account templates (Tags 26..45, sub-tag 00/02).
  for (let t = 26; t <= 45; t++) {
    const tagKey = String(t).padStart(2, '0')
    const value = tags[tagKey]
    if (!value) continue
    const sub = parseEmvTags(value)
    if (sub['00'] && !info.acquirer) info.acquirer = sub['00'].toUpperCase()
    if (sub['02'] && !info.nmid && /^ID/i.test(sub['02'])) info.nmid = sub['02']
  }

  // Official NMID in Tag 51 (sub-tag 02) takes precedence.
  if (tags['51']) {
    const sub51 = parseEmvTags(tags['51'])
    if (sub51['02']) info.nmid = sub51['02']
    if (!info.acquirer && sub51['00']) info.acquirer = sub51['00'].toUpperCase()
  }

  if (!info.nmid) {
    // Common QRIS NMID shape: ID + 13..22 digits (e.g. ID1020021181745)
    const m = raw.match(/ID\d{13,22}/)
    if (m) info.nmid = m[0]
  }

  const crcMatch = raw.match(/6304([0-9A-Fa-f]{4})$/)
  if (crcMatch) {
    info.crc = crcMatch[1].toUpperCase()
    info.crcValid = info.crc === crc16(raw.slice(0, -4))
  }

  return info
}

// Acquirers that reject client-side static -> dynamic conversion without their server API.
const STRICT_DYNAMIC_ACQUIRERS = [
  'ID.DANA.WWW',
  'ID.CO.SHOPEE.WWW',
  'COM.SHOPEE.WWW',
  'ID.SHOPEEPAY.WWW',
  'COM.OVO.WWW',
  'ID.CO.OVO.WWW',
  'ID.LINKAJA.WWW',
]

function isStrictDynamicAcquirer(acquirer) {
  const value = String(acquirer || '').toUpperCase()
  if (!value) return false
  return STRICT_DYNAMIC_ACQUIRERS.some((a) => value === a || value.startsWith(a))
}

/**
 * Decide whether a QRIS payload can safely be converted to a client-side
 * dynamic QR (010212 + locked Tag 54), or must stay static.
 */
export function checkDynamicQrisSupport(rawPayload) {
  const info = parseQrisInfo(rawPayload)

  if (!info.isValid) {
    return {
      supported: false,
      reason: 'Format kode QRIS tidak valid (harus diawali 000201).',
      info,
    }
  }

  if (isStrictDynamicAcquirer(info.acquirer)) {
    return {
      supported: false,
      reason: `QRIS diterbitkan oleh ${info.acquirer} yang menolak nominal dinamis tanpa API resmi. Otomatis dialihkan ke mode QRIS Statis agar pembeli tidak gagal bayar.`,
      info,
    }
  }

  if (info.pointOfInitiation === '12') {
    return {
      supported: false,
      reason: 'QR yang diunggah adalah QR Dinamis sementara (bisa kedaluwarsa). Otomatis dialihkan ke mode Statis. Unggah QRIS Statis permanen jika ingin mode Dinamis.',
      info,
    }
  }

  return {
    supported: true,
    reason: 'QRIS mendukung mode Dinamis otomatis dengan nominal terkunci.',
    info,
  }
}

/**
 * Validate a raw QRIS string pasted manually by admin.
 */
export function isValidStaticQris(payload) {
  const clean = String(payload || '').trim()
  if (!/^000201/.test(clean) || clean.length < 40) return false
  const info = parseQrisInfo(clean)
  // CRC may be absent in rare drafts; accept it, but reject clearly malformed TLVs.
  return parseTlv(clean).length > 0 && (!info.crc || info.crcValid)
}

function decodeImageData(canvas, ctx, img, maxDim, cropRatio) {
  const naturalW = img.naturalWidth || img.width
  const naturalH = img.naturalHeight || img.height
  if (!naturalW || !naturalH) return null

  const cropW = Math.round(naturalW * cropRatio)
  const cropH = Math.round(naturalH * cropRatio)
  const sx = Math.round((naturalW - cropW) / 2)
  const sy = Math.round((naturalH - cropH) / 2)

  const scale = maxDim ? Math.min(1, maxDim / Math.max(cropW, cropH)) : Math.min(1, 2400 / Math.max(cropW, cropH))
  const dw = Math.max(1, Math.round(cropW * scale))
  const dh = Math.max(1, Math.round(cropH * scale))

  canvas.width = dw
  canvas.height = dh
  ctx.drawImage(img, sx, sy, cropW, cropH, 0, 0, dw, dh)

  const imageData = ctx.getImageData(0, 0, dw, dh)

  // Pass 1: raw pixels
  let code = jsQR(imageData.data, dw, dh, { inversionAttempts: 'attemptBoth' })
  if (code && code.data) return code.data

  // Pass 2: grayscale + high-contrast binarization (helps photos/posters with logos)
  const data = imageData.data
  const bin = new Uint8ClampedArray(data.length)
  for (let i = 0; i < data.length; i += 4) {
    const g = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]
    const v = g > 140 ? 255 : 0
    bin[i] = v
    bin[i + 1] = v
    bin[i + 2] = v
    bin[i + 3] = 255
  }
  code = jsQR(bin, dw, dh, { inversionAttempts: 'attemptBoth' })
  if (code && code.data) return code.data

  return null
}

/**
 * Decode a QRIS string from an uploaded image File using jsQR + Canvas.
 * Tries the original image and several scaled/cropped variants so posters,
 * high-res screenshots and images with logos/white borders still decode.
 * @param {File} file
 * @returns {Promise<string>} Decoded static QRIS payload
 */
export function decodeQrisFromFile(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('File gambar tidak ditemukan'))
      return
    }

    const url = URL.createObjectURL(file)
    const img = new Image()
    let settled = false

    const cleanup = () => {
      try { URL.revokeObjectURL(url) } catch {}
    }

    img.onload = () => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      if (!ctx) {
        cleanup()
        reject(new Error('Browser tidak mendukung pemrosesan gambar QRIS.'))
        return
      }

      const attempts = [
        { maxDim: null, cropRatio: 1 },
        { maxDim: 1600, cropRatio: 1 },
        { maxDim: 1200, cropRatio: 1 },
        { maxDim: 900, cropRatio: 1 },
        { maxDim: 800, cropRatio: 1 },
        { maxDim: 600, cropRatio: 1 },
        { maxDim: 1200, cropRatio: 0.9 },
        { maxDim: 900, cropRatio: 0.9 },
        { maxDim: 800, cropRatio: 0.8 },
      ]

      let firstQrData = ''
      for (const attempt of attempts) {
        try {
          const decoded = decodeImageData(canvas, ctx, img, attempt.maxDim, attempt.cropRatio)
          if (!decoded) continue
          const clean = String(decoded).replace(/^\uFEFF/, '').trim()
          if (!firstQrData) firstQrData = clean
          if (/^000201/.test(clean)) {
            settled = true
            cleanup()
            resolve(clean)
            return
          }
        } catch {
          // try next attempt
        }
      }

      cleanup()
      if (!settled) {
        if (firstQrData) {
          reject(new Error('QR terbaca, tetapi bukan QRIS/EMVCo yang valid.'))
        } else {
          reject(new Error('QR Code tidak terbaca. Pastikan gambar QRIS jelas, tidak terpotong, dan tidak blur.'))
        }
      }
    }

    img.onerror = () => {
      cleanup()
      if (!settled) reject(new Error('Gagal memuat file gambar QRIS.'))
    }

    img.src = url
  })
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Gagal memuat gambar QRIS'))
    img.src = src
  })
}

/**
 * Trigger a browser download for a Blob/object URL.
 */
function triggerDownload(href, filename) {
  const a = document.createElement('a')
  a.href = href
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
}

/**
 * Download the uploaded QRIS image when no raw payload is available.
 */
async function downloadFallbackImage(url, filename) {
  const res = await fetch(url)
  if (!res.ok) throw new Error('Gagal mengunduh gambar QRIS')
  const blob = await res.blob()
  const blobUrl = URL.createObjectURL(blob)
  try {
    triggerDownload(blobUrl, filename)
  } finally {
    setTimeout(() => URL.revokeObjectURL(blobUrl), 1000)
  }
}

/**
 * Generate and download a high-res QRIS PNG.
 *
 * Static mode renders the clean static QR (no locked amount) with an
 * "INPUT NOMINAL MANUAL" label. Dynamic mode locks the amount into the QR.
 * When `payload` is empty, falls back to downloading `fallbackImageUrl`.
 *
 * @param {string} payload - Raw QRIS payload (static or dynamic).
 * @param {object} [options]
 * @param {'static'|'dynamic'} [options.mode='dynamic']
 * @param {number|string} [options.amount] - Required for dynamic mode.
 * @param {string} [options.merchantName]
 * @param {string} [options.filename]
 * @param {string} [options.fallbackImageUrl] - Used only when payload is empty.
 */
export async function downloadQrisPng(payload, options = {}) {
  const mode = options.mode === 'static' ? 'static' : 'dynamic'
  const merchantName = String(options.merchantName || 'Kohi Sekai').trim() || 'Kohi Sekai'
  const intAmount = normalizeAmount(options.amount)
  const defaultName = mode === 'static'
    ? 'QRIS-Statis-Kohi-Sekai.png'
    : `QRIS-Kohi-Sekai-${Number.isFinite(intAmount) ? intAmount : 'Dinamis'}.png`
  const filename = options.filename || defaultName

  const hasPayload = typeof payload === 'string' && payload.trim().length > 0

  if (!hasPayload) {
    if (options.fallbackImageUrl) {
      await downloadFallbackImage(options.fallbackImageUrl, filename)
      return
    }
    throw new Error('Kode QRIS tidak tersedia untuk diunduh')
  }

  const qrPayload = mode === 'static'
    ? buildStaticQris(payload)
    : buildDynamicQris(payload, options.amount)

  const qrDataUrl = await QRCode.toDataURL(qrPayload, {
    width: 900,
    margin: 4, // quiet zone
    color: { dark: '#000000', light: '#FFFFFF' },
    errorCorrectionLevel: 'M',
  })

  const qrImg = await loadImage(qrDataUrl)
  const padding = 48
  const labelHeight = 96
  const width = qrImg.width + padding * 2
  const height = qrImg.height + padding * 2 + labelHeight

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  // White background / quiet zone
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(0, 0, width, height)

  // QR
  ctx.drawImage(qrImg, padding, padding)

  // Labels
  ctx.textAlign = 'center'
  ctx.fillStyle = '#111111'
  ctx.font = 'bold 28px Arial, sans-serif'
  const title = mode === 'static'
    ? `QRIS STATIS - ${merchantName.toUpperCase()}`
    : `QRIS DINAMIS - ${merchantName.toUpperCase()}`
  ctx.fillText(title, width / 2, qrImg.height + padding + 42)

  ctx.font = 'bold 24px Arial, sans-serif'
  ctx.fillStyle = '#333333'
  const subtitle = mode === 'static'
    ? 'INPUT NOMINAL MANUAL'
    : `Nominal: Rp ${intAmount.toLocaleString('id-ID')}`
  ctx.fillText(subtitle, width / 2, qrImg.height + padding + 76)

  triggerDownload(canvas.toDataURL('image/png'), filename)
}

/**
 * Backwards-compatible helper for dynamic QRIS downloads.
 */
export async function downloadDynamicQrisPng(staticPayload, amount, filename = 'QRIS-Kohi-Sekai.png', options = {}) {
  return downloadQrisPng(staticPayload, {
    ...options,
    mode: 'dynamic',
    amount,
    filename,
  })
}
