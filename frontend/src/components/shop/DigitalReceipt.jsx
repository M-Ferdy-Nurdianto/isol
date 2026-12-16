import React, { useRef, useState, useEffect } from 'react'
import { FaDownload, FaChevronLeft, FaExclamationTriangle, FaWhatsapp } from 'react-icons/fa'
import { toPng } from 'html-to-image'
import CoffeePatternBg from '../ui/CoffeePatternBg'

const DigitalReceipt = ({ data, payment, onBack, onDownload, isPreview = false, hideActions = false }) => {
  const receiptRef = useRef(null)
  const [scale, setScale] = useState(1)
  const [height, setHeight] = useState(0)
  const [maskEnabled, setMaskEnabled] = useState(true)

  useEffect(() => {
    const handleResize = () => {
      if (typeof window !== 'undefined') {
        const padding = 32
        const availableWidth = window.innerWidth - padding
        const baseWidth = 655

        let newScale = 1
        if (availableWidth < baseWidth) {
          newScale = availableWidth / baseWidth
        }
        setScale(newScale)

        if (receiptRef.current) {
          setHeight(receiptRef.current.offsetHeight)
        }
      }
    }

    handleResize()
    const timeout = setTimeout(handleResize, 100)

    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
      clearTimeout(timeout)
    }
  }, [data])

  if (!data) return null

  const accentColor = data.isSpecial ? (data.themeColor || '#7E22CE') : '#A3440C'
  const isMerch = data.isMerch || data.orderNumber?.startsWith('MERCH') || data.orderNumber?.startsWith('KS-MCH')

  const receiptFontStyle = {
    fontFamily: '"IBM Plex Mono", "Courier New", Courier, monospace',
    color: '#221914',
    lineHeight: '1.45',
  }

  const handleDownload = async () => {
    if (receiptRef.current === null) return

    try {
      const node = receiptRef.current
      const buttons = node.querySelector('.receipt-actions')
      if (buttons) buttons.style.display = 'none'

      const dataUrl = await toPng(node, {
        width: 655,
        style: {
          transform: 'none',
          width: '655px',
          height: 'auto',
          borderRadius: '0',
          margin: '0',
          padding: '40px 56px',
          backgroundColor: '#F7F3EB',
        },
        pixelRatio: 2,
        backgroundColor: '#F7F3EB',
      })

      if (buttons) buttons.style.display = 'flex'

      const link = document.createElement('a')
      const safeName = (data.nama || 'User').trim().replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]/g, '')
      link.download = `${safeName}_${data.orderNumber}.png`
      link.href = dataUrl
      link.click()

      if (onDownload) onDownload()
    } catch (err) {
      console.error('Oops, something went wrong!', err)
    }
  }

  const maskPhone = (phone) => {
    if (!phone) return '-'
    const str = String(phone).replace(/\s/g, '')
    if (str.length <= 4) return str
    return '*'.repeat(Math.max(0, str.length - 4)) + str.slice(-4)
  }

  const formatContact = (contact) => {
    if (!contact) return '-'
    const str = String(contact).trim()
    const isPhoneNumber = /^[\d\s\+\-\(\)]+$/.test(str) && str.replace(/\D/g, '').length >= 8

    if (isPhoneNumber) {
      return maskEnabled ? maskPhone(str) : str
    }
    const username = str.startsWith('@') ? str : `@${str}`
    if (!maskEnabled) return username
    if (username.length <= 4) return username
    return username.slice(0, 3) + '*'.repeat(Math.max(2, username.length - 4)) + username.slice(-1)
  }

  const totalQty = data.items.reduce((acc, item) => acc + item.quantity, 0)

  return (
    <div
      className={`ks-zine relative flex flex-col items-center overflow-x-clip px-4 ${
        isPreview ? 'py-4' : 'min-h-screen bg-[var(--bg-canvas)] py-10 text-[var(--text-primary)]'
      }`}
    >
      {!isPreview && <CoffeePatternBg variant="linen-drift" />}

      <div
        className="relative z-10 transition-transform duration-300"
        style={{
          width: '655px',
          transform: `scale(${scale})`,
          transformOrigin: 'top center',
          marginBottom: height > 0 ? `${height * (scale - 1)}px` : '0px',
        }}
      >
        <div
          ref={receiptRef}
          className="digital-receipt-paper flex flex-col overflow-hidden rounded-[2px] border border-[#221914]/20"
          style={{
            ...receiptFontStyle,
            width: '655px',
            minHeight: 'auto',
            padding: '40px 56px',
            backgroundColor: '#F7F3EB',
          }}
        >
          <div className="mb-5 flex flex-col items-center border-b border-dashed border-[#221914]/25 pb-5 text-center">
            <img src="/images/logos/logo.svg" alt="Kohi Sekai" className="mb-2 h-14 object-contain" />
            <h2 className="font-display text-2xl font-extrabold uppercase tracking-[0.12em] text-[#221914]">
              KOHI SEKAI
            </h2>
            <p className="mt-0.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#5B493E]">
              Official Order Receipt
            </p>
          </div>

          <div className="mb-5">
            <div
              className="w-full rounded-[4px] py-3 text-center"
              style={{ backgroundColor: accentColor }}
            >
              <span className="text-lg font-bold tracking-[0.2em] text-[#FAF7F2]">
                {data.orderNumber}
              </span>
            </div>
          </div>

          <div className="mb-5 flex items-center justify-between border-y border-dashed border-[#221914]/25 py-2.5 text-xs font-bold text-[#4E3D33]">
            <span>{data.createdAt}</span>
            <span className="uppercase tracking-wider">Kohi Sekai Admin</span>
          </div>

          <div className="mb-5 space-y-2 border-b border-dashed border-[#221914]/25 pb-5 text-sm text-[#221914]">
            <div className="flex">
              <span className="w-28 shrink-0 text-[#5B493E]">Nama</span>
              <span className="mr-2 text-[#5B493E]">:</span>
              <span className="font-bold">{data.nama}</span>
            </div>
            {!isMerch && data.kontak && (
              <div className="flex">
                <span className="w-28 shrink-0 text-[#5B493E]">Kontak</span>
                <span className="mr-2 text-[#5B493E]">:</span>
                <span>{formatContact(data.kontak)}</span>
              </div>
            )}
            {!isMerch && data.eventName && data.eventName !== '-' && (
              <div className="flex">
                <span className="w-28 shrink-0 text-[#5B493E]">Event</span>
                <span className="mr-2 text-[#5B493E]">:</span>
                <span className="font-bold">{data.eventName}</span>
              </div>
            )}
            {isMerch && data.whatsapp && (
              <div className="flex">
                <span className="w-28 shrink-0 text-[#5B493E]">WhatsApp</span>
                <span className="mr-2 text-[#5B493E]">:</span>
                <span>{maskEnabled ? maskPhone(data.whatsapp) : data.whatsapp}</span>
              </div>
            )}
            {isMerch && data.instagram && (
              <div className="flex">
                <span className="w-28 shrink-0 text-[#5B493E]">Instagram</span>
                <span className="mr-2 text-[#5B493E]">:</span>
                <span>{formatContact(data.instagram)}</span>
              </div>
            )}
            <div className="flex">
              <span className="w-28 shrink-0 text-[#5B493E]">Catatan</span>
              <span className="mr-2 text-[#5B493E]">:</span>
              <span className="min-w-0 flex-1 break-words text-[#4E3D33] [overflow-wrap:anywhere]">
                {data.catatan || '-'}
              </span>
            </div>
          </div>

          <div className="mb-5 space-y-3.5 border-b border-dashed border-[#221914]/25 pb-5">
            {data.items.map((item, idx) => (
              <div key={idx} className="flex flex-col text-left">
                <h4 className="mb-1 text-sm font-bold uppercase leading-tight" style={{ color: accentColor }}>
                  {item.name} {item.size ? `(${item.size})` : ''}
                </h4>
                <div className="flex items-center justify-between tabular-nums">
                  <p className="text-xs font-semibold text-[#5B493E]">
                    {item.quantity} x Rp {item.price?.toLocaleString('id-ID')}
                  </p>
                  <span className="text-sm font-bold" style={{ color: accentColor }}>
                    Rp {(item.price * item.quantity).toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mb-5 space-y-2 border-b border-dashed border-[#221914]/25 pb-5 text-[#221914] tabular-nums">
            <div className="flex justify-between text-xs font-bold text-[#4E3D33]">
              <span>TOTAL QTY</span>
              <span>{totalQty}</span>
            </div>
            <div className="flex justify-between text-xs font-bold text-[#4E3D33]">
              <span>SUB TOTAL</span>
              <span>Rp {data.total.toLocaleString('id-ID')}</span>
            </div>
            <div className="flex items-baseline justify-between border-t border-dashed border-[#221914]/20 pt-3">
              <span className="font-display text-2xl font-extrabold uppercase tracking-wide text-[#221914]">
                TOTAL
              </span>
              <span className="font-display text-3xl font-extrabold" style={{ color: accentColor }}>
                Rp {data.total.toLocaleString('id-ID')}
              </span>
            </div>
          </div>

          <div className="mb-5 space-y-2 border-b border-dashed border-[#221914]/25 pb-5 text-xs font-bold text-[#221914]">
            <div className="flex justify-between">
              <span className="w-40 text-[#5B493E]">Metode Bayar</span>
              <span className="text-right">{payment?.method || 'Transfer'}</span>
            </div>
            <div className="flex justify-between">
              <span className="w-40 text-[#5B493E]">Bank</span>
              <span className="text-right">{payment?.bank || 'BCA'}</span>
            </div>
            <div className="flex justify-between tabular-nums">
              <span className="w-40 text-[#5B493E]">No. Rek</span>
              <span className="text-right">{payment?.rekening || '0902683273'}</span>
            </div>
            <div className="flex justify-between">
              <span className="w-40 text-[#5B493E]">Atas Nama</span>
              <span className="text-right uppercase">{payment?.atasNama || 'NATASYA ANGELINA PUTRI'}</span>
            </div>
          </div>

          <div className="mb-5 space-y-1.5 border-b border-dashed border-[#221914]/25 pb-5 text-center">
            <div className="flex items-center justify-center gap-2 text-[11px] font-bold text-[#8A3A0A]">
              <FaExclamationTriangle className="text-xs" aria-hidden="true" />
              <p>Catatan Pengambilan {isMerch ? 'Merchandise' : 'Solo/Spesial Cheki'}</p>
            </div>
            <p className="px-2 text-[10px] font-bold uppercase leading-relaxed text-[#5B493E]">
              {isMerch ? 'Merchandise' : 'Solo/Spesial Cheki'} bisa diambil di next event jika tidak datang, atau dikirim dengan ongkir ditanggung pembeli (konfirmasi via Admin).
            </p>
          </div>

          <div className="mb-4 flex flex-col items-center space-y-2 text-center">
            <p className="text-sm font-bold" style={{ color: accentColor }}>
              Terima kasih telah mendukung Kohi Sekai
            </p>
            <div className="flex items-center gap-2.5 text-xs font-bold text-[#5B493E]">
              <span>
                IG: <span style={{ color: accentColor }}>@kohisekai</span>
              </span>
              <span aria-hidden="true">·</span>
              <a
                href="https://whatsapp.com/channel/0029VbDVjJzDJ6GwgUQ9cP32"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-[#22613C] transition-colors hover:underline"
              >
                <FaWhatsapp className="text-xs" aria-hidden="true" /> WA Channel
              </a>
            </div>
          </div>

          {!hideActions && (
            <div className={`receipt-actions mt-auto flex w-full flex-col gap-3 px-2 print:hidden ${isPreview ? 'pt-3 pb-1' : 'pt-6 pb-2'}`}>
              <button
                type="button"
                onClick={() => setMaskEnabled(!maskEnabled)}
                className={`flex min-h-[40px] w-full items-center justify-center gap-2 rounded-[4px] border text-[11px] font-bold uppercase tracking-[0.1em] transition-colors ${
                  maskEnabled
                    ? 'border-[#22613C]/40 bg-[#EAE0D0] text-[#22613C]'
                    : 'border-[#221914]/20 bg-[#EFE9DD] text-[#5B493E]'
                }`}
              >
                {maskEnabled ? 'Kontak Disamarkan (Aktif)' : 'Samarkan Kontak'}
              </button>

              <div className="flex w-full gap-3">
                {!isPreview && (
                  <button
                    type="button"
                    onClick={onBack}
                    className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-[4px] border border-[#221914]/25 bg-[#EAE0D0] text-xs font-bold uppercase tracking-wider text-[#221914] transition-colors hover:bg-[#DFD1BD]"
                  >
                    <FaChevronLeft className="text-xs" aria-hidden="true" />
                    <span>Kembali</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleDownload}
                  className={`flex min-h-[44px] items-center justify-center gap-2.5 rounded-[4px] bg-[#221914] text-xs font-bold uppercase tracking-wider text-[#F4EFE6] transition-colors hover:bg-[#3A2E24] ${
                    isPreview ? 'w-full' : 'flex-[2]'
                  }`}
                >
                  <FaDownload className="text-xs" aria-hidden="true" />
                  <span>Download Nota</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default DigitalReceipt
