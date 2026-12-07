import React, { useEffect, useMemo, useState } from 'react'
import QRCode from 'qrcode'
import { buildDynamicQris } from '../../utils/qris'

/**
 * Renders a dynamic QRIS QR code locked to `amount`.
 * If `payload` is not yet configured (legacy upload), falls back to `fallbackImageUrl`.
 */
export const QrisDynamicCode = ({
  payload,
  amount,
  fallbackImageUrl,
  className = '',
  size = 240,
}) => {
  const [svgMarkup, setSvgMarkup] = useState('')

  const dynamicPayload = useMemo(() => {
    if (!payload || !amount || Number(amount) <= 0) return ''
    try {
      return buildDynamicQris(payload, amount)
    } catch {
      return ''
    }
  }, [payload, amount])

  useEffect(() => {
    let active = true
    if (!dynamicPayload) {
      setSvgMarkup('')
      return
    }
    QRCode.toString(dynamicPayload, {
      type: 'svg',
      // Quiet zone is important for scanner reliability on dark UIs.
      margin: 4,
      width: size,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    })
      .then((svg) => {
        if (active) setSvgMarkup(svg)
      })
      .catch(() => {
        if (active) setSvgMarkup('')
      })
    return () => {
      active = false
    }
  }, [dynamicPayload, size])

  if (svgMarkup) {
    return (
      <div
        className={`bg-white p-4 rounded-xl inline-block shadow-sm ${className}`}
        style={{ lineHeight: 0 }}
        dangerouslySetInnerHTML={{ __html: svgMarkup }}
        aria-label="QRIS Dinamis"
      />
    )
  }

  if (fallbackImageUrl) {
    return (
      <img
        src={fallbackImageUrl}
        alt="QRIS"
        className={`bg-white p-2 rounded-xl object-contain ${className}`}
        style={{ width: size, height: size }}
      />
    )
  }

  return null
}
