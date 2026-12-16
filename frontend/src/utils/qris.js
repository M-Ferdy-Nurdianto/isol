import jsQR from 'jsqr'
import QRCode from 'qrcode'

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

function stripTag54(payload) {
  let idx = 0
  let result = ''
  while (idx + 4 <= payload.length) {
    const tag = payload.slice(idx, idx + 2)
    const lenStr = payload.slice(idx + 2, idx + 4)
    const len = parseInt(lenStr, 10)
    if (!/^\d{2}$/.test(lenStr) || Number.isNaN(len) || idx + 4 + len > payload.length) {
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
  if (typeof amount === 'number') {
    return Number.isFinite(amount) ? Math.round(amount) : NaN
  }

  let raw = String(amount ?? '').trim()
  if (!raw) return NaN

  raw = raw.replace(/[^0-9.,-]/g, '')
  if (!raw) return NaN

  const negative = raw.startsWith('-')
  raw = raw.replace(/-/g, '')

  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(raw)) {
    raw = raw.replace(/\./g, '').replace(',', '.')
  } else if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(raw)) {
    raw = raw.replace(/,/g, '')
  } else {
    raw = raw.replace(',', '.')
  }

  const n = Number(raw)
  if (!Number.isFinite(n) || negative) return NaN
  return Math.round(n)
}

function toStaticBody(rawPayload) {
  if (typeof rawPayload !== 'string' || !rawPayload.trim()) {
    throw new Error('Payload QRIS tidak tersedia')
  }

  let body = rawPayload.trim()

  if (!body.startsWith('000201')) {
    throw new Error('Format QRIS tidak valid (harus diawali 000201)')
  }

  if (/6304[0-9A-Fa-f]{4}$/.test(body)) {
    body = body.slice(0, -8)
  } else {
    const lastCrcIdx = body.lastIndexOf('6304')
    if (lastCrcIdx !== -1 && lastCrcIdx >= body.length - 8) {
      body = body.slice(0, lastCrcIdx)
    }
  }

  if (body.startsWith('000201010212')) {
    body = '000201010211' + body.slice(12)
  }

  body = stripTag54(body)

  return body
}

export function buildStaticQris(rawPayload) {
  const body = toStaticBody(rawPayload)
  const withCrcTag = body + '6304'
  return withCrcTag + crc16(withCrcTag)
}

export function normalizeStaticQris(rawPayload) {
  return buildStaticQris(rawPayload)
}

export function buildDynamicQris(rawPayload, amount) {
  const body = toStaticBody(rawPayload)

  const intAmount = normalizeAmount(amount)
  if (!Number.isFinite(intAmount) || intAmount < 1) {
    throw new Error('Nominal tagihan harus lebih dari Rp0')
  }

  let dynamic = body.startsWith('000201010211')
    ? '000201010212' + body.slice(12)
    : body

  const amountStr = String(intAmount)
  const tag54 = '54' + String(amountStr.length).padStart(2, '0') + amountStr

  if (dynamic.includes('5802ID')) {
    dynamic = dynamic.replace('5802ID', tag54 + '5802ID')
  } else {
    dynamic += tag54
  }

  const withCrcTag = dynamic + '6304'
  return withCrcTag + crc16(withCrcTag)
}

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

export function parseEmvTags(payload) {
  const tags = {}
  if (!payload || typeof payload !== 'string') return tags
  for (const item of parseTlv(payload)) {
    tags[item.tag] = item.value
  }
  return tags
}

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

  for (let t = 26; t <= 45; t++) {
    const tagKey = String(t).padStart(2, '0')
    const value = tags[tagKey]
    if (!value) continue
    const sub = parseEmvTags(value)
    if (sub['00'] && !info.acquirer) info.acquirer = sub['00'].toUpperCase()
    if (sub['02'] && !info.nmid && /^ID/i.test(sub['02'])) info.nmid = sub['02']
  }

  if (tags['51']) {
    const sub51 = parseEmvTags(tags['51'])
    if (sub51['02']) info.nmid = sub51['02']
    if (!info.acquirer && sub51['00']) info.acquirer = sub51['00'].toUpperCase()
  }

  if (!info.nmid) {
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

export function isValidStaticQris(payload) {
  const clean = String(payload || '').trim()
  if (!/^000201/.test(clean) || clean.length < 40) return false
  const info = parseQrisInfo(clean)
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

  let code = jsQR(imageData.data, dw, dh, { inversionAttempts: 'attemptBoth' })
  if (code && code.data) return code.data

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

function triggerDownload(href, filename) {
  const a = document.createElement('a')
  a.href = href
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
}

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
    margin: 4,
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

  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(0, 0, width, height)

  ctx.drawImage(qrImg, padding, padding)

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

export async function downloadDynamicQrisPng(staticPayload, amount, filename = 'QRIS-Kohi-Sekai.png', options = {}) {
  return downloadQrisPng(staticPayload, {
    ...options,
    mode: 'dynamic',
    amount,
    filename,
  })
}
