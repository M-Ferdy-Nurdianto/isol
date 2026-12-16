import React, { useEffect, useMemo, useState } from 'react'
import QRCode from 'qrcode'
import { buildDynamicQris, buildStaticQris } from '../../utils/qris'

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
        className={`inline-block rounded-[4px] border border-[var(--border-subtle)] bg-[#FFFFFF] p-3 ${className}`}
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
        className={`rounded-[4px] border border-[var(--border-subtle)] bg-[#FFFFFF] p-2 object-contain ${className}`}
        style={{ width: size, height: size }}
      />
    )
  }

  return null
}
