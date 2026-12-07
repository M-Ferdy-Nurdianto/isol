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
  // Accept numbers or numeric strings; strip currency symbols/formatting if any.
  const raw = String(amount ?? '').trim()
  const digits = raw.replace(/[^0-9]/g, '')
  if (!digits) return NaN
  const n = parseInt(digits, 10)
  return Number.isFinite(n) ? n : NaN
}

/**
 * Build a dynamic QRIS payload with a locked nominal amount.
 * @param {string} staticPayload - Static QRIS string decoded from merchant QR
 * @param {number|string} amount - Order total in IDR (positive integer)
 * @returns {string} Dynamic QRIS string with updated CRC16
 */
export function buildDynamicQris(staticPayload, amount) {
  if (!staticPayload || typeof staticPayload !== 'string') {
    throw new Error('Payload QRIS statis tidak tersedia')
  }
  const clean = staticPayload.trim()
  if (!clean.startsWith('000201')) {
    throw new Error('Format QRIS tidak valid')
  }
  const intAmount = normalizeAmount(amount)
  if (!Number.isFinite(intAmount) || intAmount < 1) {
    throw new Error('Nominal tagihan harus lebih dari Rp0')
  }

  // Remove trailing CRC (6304xxxx) after trimming whitespace.
  // Be tolerant: some payloads may include extra whitespace/newline at end.
  let body = clean
  if (/6304[0-9A-Fa-f]{4}$/.test(body)) {
    body = body.slice(0, -8)
  } else {
    // If payload is malformed but contains CRC tag, try to cut at last CRC tag.
    const lastCrcIdx = body.lastIndexOf('6304')
    if (lastCrcIdx !== -1 && lastCrcIdx >= body.length - 8) {
      body = body.slice(0, lastCrcIdx)
    }
  }

  // Switch point of initiation method from static (11) to dynamic (12)
  // Only replace the EMVCo root tag 01 when it is actually "11".
  if (body.includes('010211')) {
    body = body.replace('010211', '010212')
  }

  // Remove any pre-existing tag 54 to avoid duplicates
  body = stripTag54(body)

  const amountStr = String(intAmount)
  const tag54 = '54' + String(amountStr.length).padStart(2, '0') + amountStr

  // Insert Tag 54 before country code (58) when possible; else before CRC placeholder position.
  if (body.includes('5802ID')) {
    body = body.replace('5802ID', tag54 + '5802ID')
  } else {
    // Fallback: append before adding CRC
    body += tag54
  }

  body += '6304'
  return body + crc16(body)
}

/**
 * Decode a QRIS string from an uploaded image File using jsQR + Canvas.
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
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')
        canvas.width = img.naturalWidth || img.width
        canvas.height = img.naturalHeight || img.height
        ctx.drawImage(img, 0, 0)
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'attemptBoth',
        })
        URL.revokeObjectURL(url)
        if (!code || !code.data) {
          reject(new Error('QR Code tidak terbaca. Pastikan gambar QRIS jelas dan tidak terpotong.'))
          return
        }
        const payload = code.data.trim()
        if (!payload.startsWith('000201')) {
          reject(new Error('Gambar bukan QRIS yang valid (format EMVCo tidak ditemukan).'))
          return
        }
        resolve(payload)
      } catch (err) {
        URL.revokeObjectURL(url)
        reject(new Error('Gagal memproses gambar QRIS.'))
      }
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Gagal memuat file gambar QRIS.'))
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
 * Generate and trigger download of a dynamic QRIS PNG image.
 * Renders a high-res QR with white quiet zone and amount label so scanners can read it reliably.
 */
export async function downloadDynamicQrisPng(staticPayload, amount, filename = 'QRIS-Kohi-Sekai.png') {
  const dynamicPayload = buildDynamicQris(staticPayload, amount)
  const intAmount = normalizeAmount(amount)
  const qrDataUrl = await QRCode.toDataURL(dynamicPayload, {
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
  const amountText = `Nominal: Rp ${intAmount.toLocaleString('id-ID')}`
  ctx.fillStyle = '#111111'
  ctx.textAlign = 'center'
  ctx.font = 'bold 28px Arial, sans-serif'
  ctx.fillText('QRIS DINAMIS KOHI SEKAI', width / 2, qrImg.height + padding + 42)
  ctx.font = 'bold 24px Arial, sans-serif'
  ctx.fillStyle = '#333333'
  ctx.fillText(amountText, width / 2, qrImg.height + padding + 76)

  const outUrl = canvas.toDataURL('image/png')
  const a = document.createElement('a')
  a.href = outUrl
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
}
