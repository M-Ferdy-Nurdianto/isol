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
      crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1
    }
    crc &= 0xffff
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
    const len = parseInt(payload.slice(idx + 2, idx + 4), 10)
    if (Number.isNaN(len) || idx + 4 + len > payload.length) {
      return payload
    }
    const chunk = payload.slice(idx, idx + 4 + len)
    if (tag !== '54') {
      result += chunk
    }
    idx += 4 + len
  }
  return result
}

/**
 * Build a dynamic QRIS payload with a locked nominal amount.
 * @param {string} staticPayload - Static QRIS string decoded from merchant QR
 * @param {number} amount - Order total in IDR (positive integer)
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
  const intAmount = Math.round(Number(amount))
  if (!Number.isFinite(intAmount) || intAmount < 1) {
    throw new Error('Nominal tagihan harus lebih dari Rp0')
  }

  // Remove trailing CRC (6304xxxx)
  let body = clean.slice(0, -8)
  // Switch point of initiation method from static (11) to dynamic (12)
  body = body.replace('010211', '010212')
  // Remove any pre-existing tag 54
  body = stripTag54(body)

  const amountStr = String(intAmount)
  const tag54 = '54' + String(amountStr.length).padStart(2, '0') + amountStr

  if (body.includes('5802ID')) {
    body = body.replace('5802ID', tag54 + '5802ID')
  } else {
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

/**
 * Generate and trigger download of a dynamic QRIS PNG image.
 */
export async function downloadDynamicQrisPng(staticPayload, amount, filename = 'QRIS-Kohi-Sekai.png') {
  const dynamicPayload = buildDynamicQris(staticPayload, amount)
  const dataUrl = await QRCode.toDataURL(dynamicPayload, {
    width: 600,
    margin: 2,
    color: { dark: '#000000', light: '#FFFFFF' },
    errorCorrectionLevel: 'M',
  })
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
}
