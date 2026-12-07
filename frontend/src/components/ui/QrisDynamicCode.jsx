import React, { useEffect, useMemo, useState } from 'react'
import QRCode from 'qrcode'
import { buildDynamicQris, buildStaticQris } from '../../utils/qris'

/**
 * Renders a QRIS QR code.
 * - mode="dynamic" (default): locks `amount` into the QR (010212 + Tag 54).
 * - mode="static": renders the clean static QR (010211, no amount) so the
 *   buyer types the nominal manually.
 * If `payload` is not configured, falls back to `fallbackImageUrl`.
 */
export const QrisDynamicCode = ({
  payload,
  amount,
  fallbackImageUrl,
  mode = 'dynamic',
  className = '',
  size = 240,
}) => {
  const [svgMarkup, setSvgMarkup] = useState('')
  const isStatic = mode === 'static'

  const qrPayload = useMemo(() => {
    if (!payload) return ''
    try {
      if (isStatic) return buildStaticQris(payload)
      if (!amount || Number(amount) <= 0) return ''
      return buildDynamicQris(payload, amount)
    } catch {
      return ''
    }
  }, [payload, amount, isStatic])

  useEffect(() => {
    let active = true
    if (!qrPayload) {
      setSvgMarkup('')
      return
    }
    QRCode.toString(qrPayload, {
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
  }, [qrPayload, size])

  if (svgMarkup) {
    return (
      <div
        className={`bg-white p-4 rounded-xl inline-block shadow-sm ${className}`}
        style={{ lineHeight: 0 }}
        dangerouslySetInnerHTML={{ __html: svgMarkup }}
        aria-label={isStatic ? 'QRIS Statis' : 'QRIS Dinamis'}
      />
    )
  }

  if (fallbackImageUrl) {
    return (
      <img
        src={fallbackImageUrl}
        alt={isStatic ? 'QRIS Statis' : 'QRIS Dinamis'}
        className={`bg-white p-2 rounded-xl object-contain ${className}`}
        style={{ width: size, height: size }}
      />
    )
  }

  return null
}
