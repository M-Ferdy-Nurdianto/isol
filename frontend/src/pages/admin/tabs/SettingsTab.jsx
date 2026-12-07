import React, { useMemo, useRef, useState } from 'react'
import { FaSave, FaTrash, FaWrench, FaQrcode, FaUniversity, FaUpload, FaExclamationTriangle, FaCopy, FaCheck, FaInfoCircle, FaTimes, FaEdit, FaArrowLeft } from 'react-icons/fa'
import { motion, AnimatePresence } from 'framer-motion'
import { showToast } from '../../../lib/toast'
import { decodeQrisFromFile, parseQrisInfo, isValidStaticQris, normalizeStaticQris, checkDynamicQrisSupport } from '../../../utils/qris'
import { QrisDynamicCode } from '../../../components/ui/QrisDynamicCode'
import ImageUploadDropzone from '../../../components/ui/ImageUploadDropzone'
import ImageCropperModal from '../modals/ImageCropperModal'
import api from '../../../lib/api'
import { parsePriceInput, formatPriceDisplay } from '../../../lib/priceInput'

const fmt = formatPriceDisplay
const num = (v) => parseInt(String(v || 0).replace(/\D/g, '') || '0', 10)

// â”€â”€ Shared toggle button â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const Toggle = ({ checked, onChange, disabled }) => (
  <button
    type="button"
    disabled={disabled}
    onClick={onChange}
    className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-all duration-300 focus:outline-none disabled:opacity-40 ${checked ? 'bg-[var(--primary)] shadow-[0_0_10px_rgba(232,148,74,0.35)]' : 'bg-[var(--border)]'
      }`}
  >
    <span className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-lg transition duration-300 ${checked ? 'translate-x-7' : 'translate-x-0'}`} />
  </button>
)

const SettingsTab = ({
  hargaPerMember, setHargaPerMember,
  hargaGrup, setHargaGrup,
  hargaOtsPerMember, setHargaOtsPerMember,
  hargaOtsNonMember, setHargaOtsNonMember,
  hargaOtsGrup, setHargaOtsGrup,
  hargaOtsGrupNonMember, setHargaOtsGrupNonMember,
  paymentBank, setPaymentBank,
  paymentRekening, setPaymentRekening,
  paymentAtasNama, setPaymentAtasNama,
  paymentMethod, setPaymentMethod,
  wideChekiEnabled, setWideChekiEnabled,
  regularChekiEnabled = true, setRegularChekiEnabled,
  paymentEnableTf, setPaymentEnableTf,
  paymentEnableQris, setPaymentEnableQris,
  paymentQrisMerchantName, setPaymentQrisMerchantName,
  paymentQrisImageUrl, setPaymentQrisImageUrl,
  paymentQrisPayload, setPaymentQrisPayload,
  paymentQrisMode = 'dynamic', setPaymentQrisMode,
  maintenanceMode, setMaintenanceMode,
  maintenanceMessage, setMaintenanceMessage,
  maintenanceEstimatedEnd, setMaintenanceEstimatedEnd,
  configLoading, updateConfig,
  onShowBulkDeleteModal, onPurgeOldPayments,
  onShowWipeModal,
  chekiGrupEnabled, setChekiGrupEnabled,
  hargaChekiGrupPo, setHargaChekiGrupPo,
  hargaChekiGrupOts, setHargaChekiGrupOts,
  hargaChekiGrupOtsNonMember, setHargaChekiGrupOtsNonMember,
}) => {
  const qrisFileRef = useRef(null)
  const qrisUploadRef = useRef(null)
  const [qrisScanning, setQrisScanning] = useState(false)
  const [qrisUploading, setQrisUploading] = useState(false)
  const [qrisCropSrc, setQrisCropSrc] = useState('')
  const [qrisPreview, setQrisPreview] = useState(paymentQrisImageUrl || '')
  const [copied, setCopied] = useState(false)
  const [copiedQris, setCopiedQris] = useState(false)
  const [qrisDecodeError, setQrisDecodeError] = useState('')
  const [showQrisModal, setShowQrisModal] = useState(false)
  const [qrisDragActive, setQrisDragActive] = useState(false)
  const pendingQrisPayloadRef = useRef('')
  const previousQrisPayloadRef = useRef(paymentQrisPayload || '')
  const previousQrisModeRef = useRef(paymentQrisMode || 'dynamic')
  const previousQrisMerchantRef = useRef(paymentQrisMerchantName || '')
  const cropCompletedRef = useRef(false)

  // Primary QRIS source of truth: the raw payload string (drives dynamic QRIS).
  const rawQrisPayload = String(paymentQrisPayload || '').trim()
  const qrisInfo = useMemo(() => parseQrisInfo(rawQrisPayload), [rawQrisPayload])
  const qrisIsValid = useMemo(
    () => (rawQrisPayload ? isValidStaticQris(rawQrisPayload) : false),
    [rawQrisPayload]
  )
  // Auto-detect whether this payload can safely be converted to a dynamic QR.
  const qrisSupport = useMemo(
    () => (rawQrisPayload ? checkDynamicQrisSupport(rawQrisPayload) : null),
    [rawQrisPayload]
  )
  const qrisMode = paymentQrisMode === 'static' ? 'static' : 'dynamic'
  const hasQrisContent = Boolean(rawQrisPayload || paymentQrisImageUrl)
  const badgeMode = qrisMode === 'dynamic' && qrisIsValid && qrisSupport?.supported ? 'dynamic' : 'static'

  const handleNumInput = (setter) => (e) => setter(parsePriceInput(e.target.value))

  // â”€â”€ Save handlers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const saveHarga = () => {
    updateConfig({
      harga_cheki_per_member: String(num(hargaPerMember)),
      harga_cheki_grup: String(num(hargaGrup)),
      harga_ots_per_member: String(num(hargaOtsPerMember)),
      harga_ots_non_member: String(num(hargaOtsNonMember)),
      harga_ots_grup: String(num(hargaOtsGrup)),
      harga_ots_grup_non_member: String(num(hargaOtsGrupNonMember)),
      wide_cheki_enabled: wideChekiEnabled ? 'true' : 'false',
      regular_cheki_enabled: regularChekiEnabled ? 'true' : 'false',
      cheki_grup_enabled: chekiGrupEnabled ? 'true' : 'false',
      harga_cheki_grup_po: String(num(hargaChekiGrupPo)),
      harga_cheki_grup_ots: String(num(hargaChekiGrupOts)),
      harga_cheki_grup_ots_non_member: String(num(hargaChekiGrupOtsNonMember)),
    })
  }

  const savePayment = () => {
    if (!paymentEnableTf && !paymentEnableQris) {
      showToast.error('Minimal satu metode pembayaran harus aktif!')
      return
    }

    // Normalize the pasted/decoded QRIS string (static OR dynamic) into a canonical
    // static payload with a fresh CRC so checkout can rebuild the dynamic one.
    // When QRIS is disabled, keep the existing payload untouched.
    let normalizedPayload = String(paymentQrisPayload || '').trim()
    if (paymentEnableQris && rawQrisPayload) {
      try {
        normalizedPayload = normalizeStaticQris(rawQrisPayload)
      } catch {
        normalizedPayload = ''
      }
      if (!normalizedPayload || !isValidStaticQris(normalizedPayload)) {
        showToast.error('Kode QRIS tidak valid. Periksa kembali string QRIS (harus diawali 000201).')
        return
      }
    }

    const modeToSave = paymentQrisMode === 'static' ? 'static' : 'dynamic'

    if (paymentEnableQris) {
      if (modeToSave === 'dynamic' && !normalizedPayload) {
        showToast.error('Mode QRIS Dinamis membutuhkan kode QRIS valid. Upload gambar QRIS atau paste kodenya.')
        return
      }
      if (modeToSave === 'dynamic' && normalizedPayload) {
        // Never save a dynamic mode for an acquirer that rejects client-side amounts.
        const support = checkDynamicQrisSupport(normalizedPayload)
        if (!support.supported) {
          showToast.error(support.reason)
          return
        }
      }
      if (modeToSave === 'static' && !normalizedPayload && !paymentQrisImageUrl) {
        showToast.error('Mode QRIS Statis membutuhkan gambar QRIS. Upload gambar QRIS terlebih dahulu.')
        return
      }
    }

    updateConfig({
      payment_enable_tf: paymentEnableTf ? 'true' : 'false',
      payment_enable_qris: paymentEnableQris ? 'true' : 'false',
      payment_qris_image_url: paymentQrisImageUrl || '',
      payment_qris_merchant_name: paymentQrisMerchantName || '',
      payment_qris_payload: normalizedPayload,
      payment_qris_mode: modeToSave,
      payment_bank: paymentBank || '',
      payment_rekening: paymentRekening || '',
      payment_atas_nama: paymentAtasNama || '',
      payment_method: paymentMethod || 'Manual TF',
    })
  }

  const handleToggleMaintenance = async () => {
    const next = !maintenanceMode
    setMaintenanceMode(next)
    await updateConfig({ maintenance_mode: next ? 'true' : 'false', maintenance_message: maintenanceMessage || '', maintenance_estimated_end: maintenanceEstimatedEnd || '' }, true)
  }

  const handleBlurMaintenance = async () => {
    await updateConfig({ maintenance_message: maintenanceMessage || '', maintenance_estimated_end: maintenanceEstimatedEnd || '' }, true)
  }

  // Apply a freshly decoded/pasted QRIS string: auto-detect acquirer support and
  // switch mode accordingly (supported -> Dinamis, unsupported -> Statis).
  const applyDetectedPayload = (decoded, { autoSwitch = true } = {}) => {
    const clean = String(decoded || '').trim()
    if (!clean) return null
    const support = checkDynamicQrisSupport(clean)
    setPaymentQrisPayload(clean)
    setQrisDecodeError('')
    if (support.info?.merchantName) {
      // Always overwrite the merchant name with the freshly scanned Tag 59.
      setPaymentQrisMerchantName(support.info.merchantName)
    }
    if (autoSwitch) {
      setPaymentQrisMode(support.supported ? 'dynamic' : 'static')
    }
    return support
  }

  // Image selected via drag & drop / file picker. Decode from the ORIGINAL file
  // before any crop/compression, auto-detect the acquirer, then open the cropper.
  const handleQrisImageChange = async (_compressedWebpFile, blobUrl, originalFile) => {
    previousQrisPayloadRef.current = paymentQrisPayload || ''
    previousQrisModeRef.current = paymentQrisMode || 'dynamic'
    previousQrisMerchantRef.current = paymentQrisMerchantName || ''
    cropCompletedRef.current = false
    pendingQrisPayloadRef.current = ''
    setPaymentQrisPayload('')
    setQrisDecodeError('')

    const sourceForDecode = originalFile || _compressedWebpFile
    let decoded = ''

    if (sourceForDecode) {
      try {
        decoded = String(await decodeQrisFromFile(sourceForDecode) || '').trim()
      } catch (err) {
        setQrisDecodeError('Gagal membaca kode QRIS dari gambar ini, silakan upload gambar QR yang lebih jelas atau paste kode mentahnya di bawah.')
        showToast.error(err?.message || 'Gagal membaca kode QRIS dari gambar ini.')
      }
    } else {
      setQrisDecodeError('File gambar QRIS tidak valid. Silakan upload ulang.')
    }

    if (decoded) {
      pendingQrisPayloadRef.current = decoded
      const support = applyDetectedPayload(decoded)
      if (support && !support.supported) {
        showToast.warning(support.reason)
      } else if (support?.supported) {
        showToast.success('QRIS valid - mode Dinamis aktif.')
      }
    } else {
      // Undecodable image can still be used as a static QRIS fallback.
      setPaymentQrisMode('static')
    }

    setQrisCropSrc(blobUrl)
  }

  // Crop finished: upload the cropped 1:1 image (always available as static fallback)
  // and store the payload that was decoded from the new image.
  const handleQrisCropComplete = async (croppedBlob) => {
    const croppedFile = new File([croppedBlob], 'qris.webp', { type: 'image/webp' })
    const croppedUrl = URL.createObjectURL(croppedFile)
    setQrisCropSrc('')
    cropCompletedRef.current = true

    try {
      setQrisUploading(true)

      let decodedPayload = String(pendingQrisPayloadRef.current || '').trim()
      if (!decodedPayload) {
        try {
          decodedPayload = String(await decodeQrisFromFile(croppedFile) || '').trim()
        } catch {
          decodedPayload = ''
        }
      }

      let storedPayload = ''
      if (decodedPayload) {
        try {
          storedPayload = normalizeStaticQris(decodedPayload)
        } catch {
          storedPayload = ''
        }
        if (storedPayload && !isValidStaticQris(storedPayload)) storedPayload = ''
      }

      const fd = new FormData()
      fd.append('file', croppedFile)
      const res = await api.post('/upload/qris-image', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      const url = res.data?.data?.url
      if (!url) throw new Error('URL gambar QRIS tidak diterima dari server')

      setQrisPreview(croppedUrl)
      setPaymentQrisImageUrl(url)

      if (storedPayload) {
        const support = checkDynamicQrisSupport(storedPayload)
        setPaymentQrisPayload(storedPayload)
        pendingQrisPayloadRef.current = storedPayload
        setPaymentQrisMode(support.supported ? 'dynamic' : 'static')
        if (support.info?.merchantName) {
          // Always overwrite the merchant name with the freshly decoded Tag 59.
          setPaymentQrisMerchantName(support.info.merchantName)
        }
        setQrisDecodeError('')
        if (support.supported) {
          showToast.success('QRIS berhasil diupload - mode Dinamis aktif.')
        } else {
          showToast.warning(support.reason)
        }
      } else {
        // CRITICAL: never pair a new image with an old payload.
        setPaymentQrisPayload('')
        pendingQrisPayloadRef.current = ''
        setPaymentQrisMode('static')
        setQrisDecodeError('Gagal membaca kode QRIS dari gambar ini, silakan upload gambar QR yang lebih jelas atau paste kode mentahnya di bawah.')
        showToast.error('Gagal membaca kode QRIS. Gambar terupload, silakan paste kode mentah QRIS secara manual.')
      }
    } catch (err) {
      URL.revokeObjectURL(croppedUrl)
      showToast.error(err.response?.data?.error || err.message || 'Gagal upload QRIS')
      // Upload failed: restore the previously saved pair.
      setPaymentQrisPayload(previousQrisPayloadRef.current || '')
      setPaymentQrisMode(previousQrisModeRef.current || 'dynamic')
      setPaymentQrisMerchantName(previousQrisMerchantRef.current || '')
      setQrisPreview(paymentQrisImageUrl || '')
    } finally {
      setQrisUploading(false)
    }
  }

  const handleRemoveQrisImage = () => {
    setQrisPreview('')
    setPaymentQrisImageUrl('')
    setPaymentQrisPayload('')
    pendingQrisPayloadRef.current = ''
    setQrisDecodeError('')
    setPaymentQrisMode('static')
  }

  // Manual mode switch. Dinamis is only allowed when the payload supports it.
  const handleSelectQrisMode = (mode) => {
    if (mode === 'dynamic') {
      const support = rawQrisPayload ? checkDynamicQrisSupport(rawQrisPayload) : null
      if (!rawQrisPayload || !qrisIsValid || !support?.supported) {
        showToast.error(support?.reason || 'Kode QRIS belum ada/tidak valid. Upload QRIS atau paste kodenya dulu.')
        return
      }
    }
    setPaymentQrisMode(mode === 'static' ? 'static' : 'dynamic')
  }

  // Decode a QRIS string locally from an uploaded image (never uploaded/stored).
  const handleScanQrisFile = async (e) => {
    const file = e.target.files?.[0]
    // Allow scanning the same file again later.
    e.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) { showToast.error('File harus berupa gambar'); return }
    try {
      setQrisScanning(true)
      const decoded = String(await decodeQrisFromFile(file) || '').trim()
      if (!decoded) throw new Error('Kode QRIS tidak terbaca dari gambar.')
      const support = applyDetectedPayload(decoded)
      if (support?.supported) {
        showToast.success('Kode QRIS berhasil dipindai - mode Dinamis aktif')
      } else {
        showToast.warning(support?.reason || 'Kode QRIS dipindai, mode Statis diaktifkan.')
      }
    } catch (err) {
      const message = err?.message || 'Gagal memindai kode QRIS dari gambar.'
      setQrisDecodeError(message)
      showToast.error(message)
    } finally { setQrisScanning(false) }
  }

  const handleClearQrisPayload = () => {
    setPaymentQrisPayload('')
    setQrisDecodeError('')
    setPaymentQrisMode('static')
  }

  // File picked via the compact "Ganti / Scan QR" button. Decode from the
  // original file, auto-detect the acquirer, then open the 1:1 cropper.
  const handleQrisUploadPick = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      showToast.error('File harus berupa gambar')
      return
    }
    const blobUrl = URL.createObjectURL(file)
    handleQrisImageChange(file, blobUrl, file)
  }

  // Drag & drop directly onto the compact QRIS summary box.
  const handleQrisDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setQrisDragActive(false)
    if (!paymentEnableQris || qrisUploading) return
    const file = e.dataTransfer?.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      showToast.error('File harus berupa gambar')
      return
    }
    const blobUrl = URL.createObjectURL(file)
    handleQrisImageChange(file, blobUrl, file)
  }

  const handleCopyQrisPayload = async () => {
    if (!rawQrisPayload) return
    try {
      await navigator.clipboard.writeText(rawQrisPayload)
      setCopiedQris(true)
      setTimeout(() => setCopiedQris(false), 2000)
    } catch {
      showToast.error('Gagal menyalin kode QRIS')
    }
  }

  const handleCopyRekening = () => {
    navigator.clipboard.writeText(paymentRekening.replace(/[^0-9]/g, ''))
    setCopied(true); setTimeout(() => setCopied(false), 2000)
  }

  // â”€â”€ Style helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const inputCls = "w-full px-4 py-2.5 bg-[var(--input-bg)] border border-[var(--border)] rounded-xl focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20 transition-colors text-[var(--text-primary)] font-bold text-sm placeholder:text-[var(--text-secondary)]/50 placeholder:font-normal"
  const rp = "absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] font-bold text-xs pointer-events-none"

  const SaveBtn = ({ onClick, label = 'Simpan', small }) => (
    <button type="button" onClick={onClick} disabled={configLoading}
      className={`bg-[var(--primary)] text-white font-bold uppercase tracking-wider rounded-xl transition-all disabled:opacity-50 flex items-center gap-2 active:scale-95 hover:bg-[var(--primary)]/85 ${small ? 'py-2 px-4 text-xs' : 'w-full py-3.5 text-xs justify-center'
        }`}>
      <FaSave className="text-sm shrink-0" />
      {configLoading ? 'Menyimpan...' : label}
    </button>
  )

  const dimIf = (condition) => condition ? 'opacity-40 pointer-events-none select-none' : ''

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-xl md:text-2xl font-black text-[var(--text-primary)] tracking-tight uppercase">
          Pengaturan <span className="text-[var(--primary)]">Sistem & Harga</span>
        </h2>
        <p className="text-xs text-[var(--text-secondary)] font-medium mt-1">Harga tiket, metode pembayaran, dan konfigurasi sistem.</p>
      </div>

      {/* â•â•â• 1. HARGA TIKET â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
      <div className="bg-[var(--surface)] rounded-2xl shadow-xl p-6 border border-[var(--border)] space-y-6">
        <div className="pb-3 border-b border-[var(--border)]">
          <h3 className="text-base font-bold text-[var(--text-primary)]">Harga Tiket <span className="text-[var(--primary)]">Cheki</span></h3>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">Aktifkan/nonaktifkan setiap tipe cheki secara independen. Admin juga bisa menambah opsi harga kustom.</p>
        </div>

        {/* â”€ Regular Cheki â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <div className="space-y-4">
          {/* Toggle header */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-[var(--background)] border border-[var(--border)]">
            <p className="text-sm font-bold text-[var(--text-primary)]">Regular Cheki</p>
            <Toggle checked={regularChekiEnabled} onChange={() => setRegularChekiEnabled(p => !p)} />
          </div>

          <div className={`grid grid-cols-1 md:grid-cols-3 gap-5 ${dimIf(!regularChekiEnabled)}`}>
            <div className="space-y-1.5">
              <label className="block text-xs text-[var(--text-secondary)] font-medium">Member PO - Regular</label>
              <div className="relative"><span className={rp}>Rp</span>
                <input type="text" value={fmt(hargaPerMember)} onChange={handleNumInput(setHargaPerMember)} disabled={!regularChekiEnabled} className={`${inputCls} pl-11`} placeholder="40.000" />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs text-[var(--text-secondary)] font-medium">Member OTS - Regular</label>
              <div className="relative"><span className={rp}>Rp</span>
                <input type="text" value={fmt(hargaOtsPerMember)} onChange={handleNumInput(setHargaOtsPerMember)} disabled={!regularChekiEnabled} className={`${inputCls} pl-11`} placeholder="40.000" />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs text-[var(--text-secondary)] font-medium">Non-Member OTS - Regular</label>
              <div className="relative"><span className={rp}>Rp</span>
                <input type="text" value={fmt(hargaOtsNonMember)} onChange={handleNumInput(setHargaOtsNonMember)} disabled={!regularChekiEnabled} className={`${inputCls} pl-11`} placeholder="40.000" />
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-[var(--border)]" />

        {/* â”€ Wide Cheki â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-xl bg-[var(--background)] border border-[var(--border)]">
            <p className="text-sm font-bold text-[var(--text-primary)]">Wide Cheki</p>
            <Toggle checked={wideChekiEnabled} onChange={() => setWideChekiEnabled(p => !p)} />
          </div>

          <div className={`grid grid-cols-1 md:grid-cols-3 gap-5 ${dimIf(!wideChekiEnabled)}`}>
            <div className="space-y-1.5">
              <label className="block text-xs text-[var(--text-secondary)] font-medium">Member PO - Wide</label>
              <div className="relative"><span className={rp}>Rp</span>
                <input type="text" value={fmt(hargaGrup)} onChange={handleNumInput(setHargaGrup)} disabled={!wideChekiEnabled} className={`${inputCls} pl-11`} placeholder="70.000" />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs text-[var(--text-secondary)] font-medium">Member OTS - Wide</label>
              <div className="relative"><span className={rp}>Rp</span>
                <input type="text" value={fmt(hargaOtsGrup)} onChange={handleNumInput(setHargaOtsGrup)} disabled={!wideChekiEnabled} className={`${inputCls} pl-11`} placeholder="80.000" />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs text-[var(--text-secondary)] font-medium">Non-Member OTS - Wide</label>
              <div className="relative"><span className={rp}>Rp</span>
                <input type="text" value={fmt(hargaOtsGrupNonMember)} onChange={handleNumInput(setHargaOtsGrupNonMember)} disabled={!wideChekiEnabled} className={`${inputCls} pl-11`} placeholder="80.000" />
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-[var(--border)]" />

        {/* â”€ Cheki Grup (Foto Semua Member) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-xl bg-[var(--background)] border border-[var(--border)]">
            <p className="text-sm font-bold text-[var(--text-primary)]">Cheki Grup (Foto Bersama Semua Member)</p>
            <Toggle checked={chekiGrupEnabled} onChange={() => setChekiGrupEnabled(p => !p)} />
          </div>

          <div className={`grid grid-cols-1 md:grid-cols-3 gap-5 ${dimIf(!chekiGrupEnabled)}`}>
            <div className="space-y-1.5">
              <label className="block text-xs text-[var(--text-secondary)] font-medium">Member PO - Grup</label>
              <div className="relative"><span className={rp}>Rp</span>
                <input type="text" value={fmt(hargaChekiGrupPo)} onChange={handleNumInput(setHargaChekiGrupPo)} disabled={!chekiGrupEnabled} className={`${inputCls} pl-11`} placeholder="150.000" />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs text-[var(--text-secondary)] font-medium">Member OTS - Grup</label>
              <div className="relative"><span className={rp}>Rp</span>
                <input type="text" value={fmt(hargaChekiGrupOts)} onChange={handleNumInput(setHargaChekiGrupOts)} disabled={!chekiGrupEnabled} className={`${inputCls} pl-11`} placeholder="170.000" />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs text-[var(--text-secondary)] font-medium">Non-Member OTS - Grup</label>
              <div className="relative"><span className={rp}>Rp</span>
                <input type="text" value={fmt(hargaChekiGrupOtsNonMember)} onChange={handleNumInput(setHargaChekiGrupOtsNonMember)} disabled={!chekiGrupEnabled} className={`${inputCls} pl-11`} placeholder="170.000" />
              </div>
            </div>
          </div>
        </div>

        <SaveBtn onClick={saveHarga} label="Simpan Pengaturan Harga" />
      </div>

      {/* â•â•â• 2. METODE PEMBAYARAN â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
      <div className="bg-[var(--surface)] rounded-2xl shadow-xl p-6 border border-[var(--border)] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
          <h3 className="text-base font-bold text-[var(--text-primary)]">Metode Pembayaran <span className="text-[var(--primary)]">& Rekening</span></h3>
          <SaveBtn onClick={savePayment} label="Simpan Pembayaran" small />
        </div>

        {!paymentEnableTf && !paymentEnableQris && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[var(--danger)]/10 border border-[var(--danger)]/30">
            <FaExclamationTriangle className="text-[var(--danger)] mt-0.5 shrink-0" />
            <p className="text-xs text-[var(--danger)] font-semibold">Minimal satu metode harus aktif sebelum menyimpan.</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Transfer */}
          <div className={`rounded-xl border p-5 space-y-4 ${paymentEnableTf ? 'border-[var(--primary)]/40 bg-[var(--background)]' : 'border-[var(--border)] bg-[var(--background)] opacity-60'}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                <FaUniversity className="text-[var(--primary)]" /> Transfer Bank
              </div>
              <Toggle checked={paymentEnableTf} onChange={() => setPaymentEnableTf(p => !p)} />
            </div>
            <div className="space-y-3">
              {[
                { label: 'Nama Bank / E-Wallet', val: paymentBank, set: setPaymentBank, ph: 'BCA, Mandiri, Seabank...' },
                { label: 'Nomor Rekening', val: paymentRekening, set: setPaymentRekening, ph: '0902683273', mono: true },
                { label: 'Atas Nama', val: paymentAtasNama, set: setPaymentAtasNama, ph: 'Nama Pemilik Rekening' },
                { label: 'Label Metode', val: paymentMethod, set: setPaymentMethod, ph: 'Manual TF, QRIS...' },
              ].map(({ label, val, set, ph, mono }) => (
                <div key={label}>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">{label}</label>
                  <div className="relative">
                    <input type="text" value={val} onChange={e => set(e.target.value)} placeholder={ph} disabled={!paymentEnableTf}
                      className={`${inputCls} ${mono ? 'font-mono' : ''} ${val === paymentRekening ? 'pr-10' : ''}`} />
                    {val === paymentRekening && (
                      <button type="button" onClick={handleCopyRekening}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--primary)] transition">
                        {copied ? <FaCheck className="text-[var(--success)]" /> : <FaCopy />}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* QRIS */}
          <div className={`rounded-xl border p-5 space-y-4 ${paymentEnableQris ? 'border-[var(--primary)]/40 bg-[var(--background)]' : 'border-[var(--border)] bg-[var(--background)] opacity-60'}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                <FaQrcode className="text-[var(--primary)]" /> QRIS
              </div>
              <Toggle checked={paymentEnableQris} onChange={() => setPaymentEnableQris(p => !p)} />
            </div>

            {/* Mode switcher: Statis (manual nominal) vs Dinamis (locked nominal) */}
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] p-1">
              <button
                type="button"
                onClick={() => handleSelectQrisMode('static')}
                disabled={!paymentEnableQris}
                className={`rounded-lg px-2 py-2 text-[11px] font-black uppercase tracking-wider transition disabled:opacity-50 ${qrisMode === 'static' ? 'bg-[var(--primary)] text-white shadow-sm' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
              >
                QRIS Statis
              </button>
              <button
                type="button"
                onClick={() => handleSelectQrisMode('dynamic')}
                disabled={!paymentEnableQris}
                className={`rounded-lg px-2 py-2 text-[11px] font-black uppercase tracking-wider transition disabled:opacity-50 ${qrisMode === 'dynamic' ? 'bg-[var(--primary)] text-white shadow-sm' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
              >
                QRIS Dinamis
              </button>
            </div>

            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">Nama Merchant</label>
              <input type="text" value={paymentQrisMerchantName} onChange={e => setPaymentQrisMerchantName(e.target.value)} disabled={!paymentEnableQris} placeholder="Kohi Sekai Official" className={inputCls} />
            </div>

            {/* Compact summary box: also accepts drag & drop of a QRIS image */}
            <div
              onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); if (paymentEnableQris) setQrisDragActive(true) }}
              onDragEnter={(e) => { e.preventDefault(); e.stopPropagation(); if (paymentEnableQris) setQrisDragActive(true) }}
              onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); setQrisDragActive(false) }}
              onDrop={handleQrisDrop}
              className={`rounded-xl border p-3 space-y-2.5 transition ${qrisDragActive ? 'border-[var(--primary)] bg-[var(--primary)]/10 ring-2 ring-[var(--primary)]/30' : 'border-[var(--border)] bg-[var(--surface)]'}`}
            >
              <div className="flex items-start gap-3">
                <div className="shrink-0 w-20 h-20 rounded-lg bg-white border border-[var(--border)] flex items-center justify-center overflow-hidden">
                  {qrisIsValid && rawQrisPayload ? (
                    <QrisDynamicCode
                      payload={rawQrisPayload}
                      mode={badgeMode}
                      amount={1000}
                      size={48}
                    />
                  ) : paymentQrisImageUrl ? (
                    <img src={paymentQrisImageUrl} alt="QRIS" className="w-full h-full object-contain" />
                  ) : (
                    <FaQrcode size={30} className="text-[var(--text-secondary)]" />
                  )}
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <p className="text-xs font-bold text-[var(--text-primary)] truncate">
                    {qrisInfo.merchantName || paymentQrisMerchantName || 'Belum ada QRIS'}
                  </p>
                  <p className="text-[10px] font-mono text-[var(--text-secondary)] truncate">
                    {qrisInfo.nmid ? `NMID ${qrisInfo.nmid}` : 'NMID belum terbaca'}
                  </p>
                  {hasQrisContent ? (
                    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-black uppercase tracking-wider ${badgeMode === 'dynamic' ? 'border-[var(--success)]/40 bg-[var(--success)]/10 text-[var(--success)]' : 'border-amber-500/40 bg-amber-500/10 text-amber-300'}`}>
                      <FaCheck size={8} /> {badgeMode === 'dynamic' ? 'QRIS Dinamis Aktif' : 'QRIS Statis Aktif'}
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--background)] px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-[var(--text-secondary)]">
                      QRIS Belum Diatur
                    </span>
                  )}
                  {qrisSupport && !qrisSupport.supported && qrisIsValid && (
                    <p className="text-[10px] text-amber-300 leading-snug">
                      Auto-switch ke Statis — {qrisInfo.acquirer || 'acquirer'} menolak nominal dinamis.
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => qrisUploadRef.current?.click()}
                  disabled={!paymentEnableQris || qrisUploading}
                  className="min-h-[36px] px-2 rounded-lg bg-[var(--background)] border border-[var(--border)] text-[11px] font-bold text-[var(--text-primary)] hover:border-[var(--primary)]/50 transition flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <FaUpload size={10} /> <span>{qrisUploading ? 'Mengunggah...' : 'Ganti / Scan QR'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowQrisModal(true)}
                  disabled={!paymentEnableQris}
                  className="min-h-[36px] px-2 rounded-lg bg-[var(--primary)]/10 border border-[var(--primary)]/40 text-[11px] font-bold text-[var(--primary)] hover:bg-[var(--primary)]/20 transition flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <FaEdit size={10} /> <span>Detail & Kode QRIS</span>
                </button>
              </div>
              <p className="text-[10px] text-[var(--text-secondary)] text-center leading-snug">
                {qrisDragActive ? 'Lepas gambar QRIS di sini...' : 'Tarik & lepas gambar QRIS ke kotak ini, atau gunakan tombol di atas.'}
              </p>
              <input ref={qrisUploadRef} type="file" accept="image/*" className="hidden" onChange={handleQrisUploadPick} disabled={!paymentEnableQris} />
            </div>
          </div>
        </div>
      </div>

      <ImageCropperModal
        isOpen={Boolean(qrisCropSrc)}
        onClose={() => {
          setQrisCropSrc('')
          if (!cropCompletedRef.current) {
            // Crop cancelled: restore the previously saved payload + mode + merchant.
            setPaymentQrisPayload(previousQrisPayloadRef.current || '')
            setPaymentQrisMode(previousQrisModeRef.current || 'dynamic')
            setPaymentQrisMerchantName(previousQrisMerchantRef.current || '')
            setQrisDecodeError('')
            setQrisPreview(paymentQrisImageUrl || '')
          }
        }}
        imageSrc={qrisCropSrc}
        aspect={1}
        onCropComplete={handleQrisCropComplete}
      />

      {/* QRIS Detail & Editor: Fullscreen Overlay (Desktop) & Bottom-Sheet (Mobile) */}
      {showQrisModal && (() => {
        const qrisEditorUploadAndRaw = (
          <div className="space-y-5">
            {/* Upload / drag & drop */}
            <div className="bg-[var(--surface)] md:bg-[var(--surface)] rounded-2xl border border-[var(--border)] p-5 space-y-3">
              <label className="block text-xs font-black uppercase tracking-wider text-[var(--text-primary)]">Gambar QRIS</label>
              <ImageUploadDropzone
                label="Upload / Drag & Drop QRIS"
                previewUrl={qrisPreview || paymentQrisImageUrl}
                onImageChange={handleQrisImageChange}
                onRemove={handleRemoveQrisImage}
                disabled={!paymentEnableQris || qrisUploading}
                hint="Drag & drop atau klik. Kode QRIS dibaca otomatis dari file asli sebelum crop 1:1."
                compact={true}
              />
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => qrisFileRef.current?.click()}
                  disabled={!paymentEnableQris || qrisScanning}
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[var(--primary)] hover:underline disabled:opacity-40"
                >
                  <FaUpload className="text-[10px]" /> {qrisScanning ? 'Memindai...' : 'Scan Kode dari Gambar QR (tanpa upload)'}
                </button>
                {qrisUploading && <span className="text-[10px] font-bold text-[var(--text-secondary)]">Mengunggah...</span>}
              </div>
              <input ref={qrisFileRef} type="file" accept="image/*" className="hidden" onChange={handleScanQrisFile} />
              <p className="text-[10px] text-[var(--text-secondary)]">
                Gambar yang diupload selalu disimpan sebagai fallback QRIS Statis. Mode Dinamis memakai kode mentah di bawah.
              </p>
            </div>

            {/* Raw string */}
            <div className="bg-[var(--surface)] rounded-2xl border border-[var(--border)] p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-black uppercase tracking-wider text-[var(--text-primary)]">Kode QRIS (Raw String)</label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleCopyQrisPayload}
                    disabled={!rawQrisPayload}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--text-secondary)] hover:text-[var(--primary)] transition disabled:opacity-40"
                  >
                    <FaCopy size={10} /> {copiedQris ? 'Tersalin' : 'Copy'}
                  </button>
                  <button
                    type="button"
                    onClick={handleClearQrisPayload}
                    disabled={!paymentQrisPayload}
                    className="text-[11px] font-bold text-[var(--text-secondary)] hover:text-[var(--danger)] transition disabled:opacity-40"
                  >
                    Clear
                  </button>
                </div>
              </div>
              <textarea
                rows={5}
                value={paymentQrisPayload}
                onChange={(e) => {
                  const val = e.target.value
                  setPaymentQrisPayload(val)
                  setQrisDecodeError('')
                  const clean = val.trim()
                  if (clean.startsWith('000201') && isValidStaticQris(clean)) {
                    const info = parseQrisInfo(clean)
                    if (info.merchantName) setPaymentQrisMerchantName(info.merchantName)
                    const support = checkDynamicQrisSupport(clean)
                    if (!support.supported && paymentQrisMode === 'dynamic') {
                      setPaymentQrisMode('static')
                    }
                  }
                }}
                disabled={!paymentEnableQris}
                placeholder="Paste kode QRIS di sini (diawali 000201...)"
                spellCheck={false}
                className="w-full px-3 py-2.5 bg-[var(--input-bg)] border border-[var(--border)] rounded-xl focus:border-[var(--primary)] focus:outline-none transition text-[var(--text-primary)] font-mono text-[11px] resize-none leading-relaxed"
              />
              <div className="flex items-center justify-between gap-3">
                <span className="text-[10px] text-[var(--text-secondary)]">
                  Tempel QRIS statis maupun dinamis. Mode Dinamis membangun ulang kode dengan nominal terkunci.
                </span>
                <span className="text-[10px] font-mono text-[var(--text-secondary)] shrink-0">{rawQrisPayload.length} karakter</span>
              </div>
            </div>

            {qrisDecodeError && (
              <div className="flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-3">
                <FaExclamationTriangle className="text-red-400 shrink-0 mt-0.5" />
                <p className="text-[11px] font-bold text-red-400 leading-relaxed">{qrisDecodeError}</p>
              </div>
            )}

            {qrisSupport && !qrisSupport.supported && qrisIsValid && (
              <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 space-y-2">
                <p className="text-[11px] font-black text-amber-300 uppercase tracking-wider">QRIS otomatis dialihkan ke mode Statis</p>
                <p className="text-[11px] text-amber-200/90 leading-relaxed">{qrisSupport.reason}</p>
                {qrisMode !== 'static' && (
                  <button
                    type="button"
                    onClick={() => handleSelectQrisMode('static')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/20 border border-amber-500/40 px-3 py-1.5 text-[11px] font-bold text-amber-200 hover:bg-amber-500/30 transition"
                  >
                    Alihkan ke QRIS Statis
                  </button>
                )}
              </div>
            )}

            {qrisSupport && qrisSupport.supported && (
              qrisMode === 'dynamic' ? (
                <div className="flex items-center gap-2 rounded-xl border border-[var(--success)]/40 bg-[var(--success)]/10 p-3">
                  <FaCheck className="text-[var(--success)] shrink-0" />
                  <p className="text-[11px] font-bold text-[var(--success)]">Kode QRIS Valid - Siap dipakai dinamis</p>
                </div>
              ) : (
                <div className="rounded-xl border border-[var(--primary)]/40 bg-[var(--primary)]/10 p-3 space-y-2">
                  <p className="text-[11px] text-[var(--text-primary)] leading-relaxed">
                    QRIS ini mendukung mode Dinamis dengan nominal terkunci. Saat ini mode Statis dipilih.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSelectQrisMode('dynamic')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--primary)]/20 border border-[var(--primary)]/40 px-3 py-1.5 text-[11px] font-bold text-[var(--primary)] hover:bg-[var(--primary)]/30 transition"
                  >
                    Aktifkan QRIS Dinamis
                  </button>
                </div>
              )
            )}
          </div>
        )

        const qrisEditorPreview = (
          <div className="bg-[var(--surface)] rounded-2xl border border-[var(--border)] p-5 space-y-4 h-fit">
            <p className="text-xs font-black uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-2">
              <FaInfoCircle className="text-[var(--primary)]" /> Pratinjau Live QRIS
            </p>
            {rawQrisPayload ? (
              <div className="space-y-4">
                <div className="flex justify-center bg-[var(--background)] rounded-xl p-5 border border-[var(--border)]">
                  {qrisIsValid ? (
                    <QrisDynamicCode
                      payload={rawQrisPayload}
                      mode={badgeMode}
                      amount={1000}
                      size={220}
                    />
                  ) : (
                    <div className="w-[220px] h-[220px] flex items-center justify-center text-[var(--text-secondary)]">
                      <FaQrcode size={56} />
                    </div>
                  )}
                </div>
                <div className="space-y-2.5 text-xs bg-[var(--background)] rounded-xl p-4 border border-[var(--border)]">
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-[var(--text-secondary)] shrink-0">Merchant (Tag 59)</span>
                    <strong className="text-[var(--text-primary)] text-right break-all">{qrisInfo.merchantName || '-'}</strong>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-[var(--text-secondary)] shrink-0">NMID</span>
                    <strong className="text-[var(--text-primary)] text-right break-all font-mono">{qrisInfo.nmid || '-'}</strong>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-[var(--text-secondary)] shrink-0">Penerbit (Acquirer)</span>
                    <strong className="text-[var(--text-primary)] text-right break-all font-mono text-[11px]">{qrisInfo.acquirer || '-'}</strong>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-[var(--text-secondary)] shrink-0">Kota (Tag 60)</span>
                    <strong className="text-[var(--text-primary)] text-right break-all">{qrisInfo.merchantCity || '-'}</strong>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-[var(--text-secondary)] shrink-0">Tipe / CRC</span>
                    <strong className="text-right">
                      <span className={qrisInfo.isDynamic ? 'text-emerald-400' : 'text-amber-300'}>
                        {qrisInfo.isDynamic ? 'Dinamis' : 'Statis'}
                      </span>
                      <span className="text-[var(--text-secondary)]"> / </span>
                      <span className={qrisInfo.crcValid ? 'text-emerald-400' : 'text-red-400'}>
                        {qrisInfo.crc ? (qrisInfo.crcValid ? 'CRC valid' : 'CRC salah') : 'CRC tidak ada'}
                      </span>
                    </strong>
                  </div>
                </div>
                {badgeMode === 'dynamic' && qrisIsValid && (
                  <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                    Pratinjau dinamis memakai contoh nominal Rp 1.000. Di halaman checkout, nominal otomatis mengikuti total order.
                  </p>
                )}
                {badgeMode === 'static' && (
                  <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                    Mode Statis: checkout membuat QR bersih dari kode ini dan pembeli mengisi nominal secara manual.
                  </p>
                )}
              </div>
            ) : (
              <div className="py-16 flex flex-col items-center justify-center text-center text-[var(--text-secondary)] border border-dashed border-[var(--border)] rounded-xl">
                <FaQrcode size={48} className="mb-3 opacity-40" />
                <p className="text-xs font-bold">Belum ada kode QRIS</p>
                <p className="text-[11px] mt-1">Upload gambar QRIS atau tempel kode mentahnya di sebelah kiri.</p>
              </div>
            )}
          </div>
        )

        return (
          <>
            {/* Desktop: Fullscreen Overlay (tanpa pindah route) */}
            <div className="fixed inset-0 z-50 bg-[var(--background)] hidden md:flex flex-col overflow-hidden animate-fade-in">
              <div className="bg-[var(--surface)] border-b border-[var(--border)] px-8 py-4 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setShowQrisModal(false)}
                    className="w-9 h-9 rounded-xl bg-[var(--background)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center transition"
                    title="Kembali"
                  >
                    <FaArrowLeft size={14} />
                  </button>
                  <div>
                    <h3 className="text-base font-black uppercase tracking-wider text-[var(--text-primary)]">Detail & Kode QRIS</h3>
                    <p className="text-xs text-[var(--text-secondary)]">Upload, pindai, atau tempel kode QRIS. Klik SIMPAN PEMBAYARAN setelah menutup untuk menyimpan ke server.</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowQrisModal(false)}
                  className="w-9 h-9 rounded-xl bg-[var(--background)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center transition"
                  title="Tutup"
                >
                  <FaTimes size={14} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar">
                <div className="max-w-6xl mx-auto w-full p-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {qrisEditorUploadAndRaw}
                  {qrisEditorPreview}
                </div>
              </div>

              <div className="bg-[var(--surface)] border-t border-[var(--border)] px-8 py-4 flex items-center justify-between shrink-0">
                <p className="text-xs text-[var(--text-secondary)]">
                  Setelah selesai, jangan lupa klik <strong className="text-[var(--text-primary)]">SIMPAN PEMBAYARAN</strong> di halaman Settings.
                </p>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowQrisModal(false)}
                    className="px-6 py-2.5 rounded-xl bg-[var(--primary)] text-white text-xs font-black uppercase tracking-wider hover:bg-[var(--primary)]/85 transition active:scale-95"
                  >
                    Terapkan & Tutup
                  </button>
                </div>
              </div>
            </div>

            {/* Mobile: Bottom-Sheet Drawer */}
            <div className="fixed inset-0 z-50 bg-black/90 md:hidden flex items-end" onClick={() => setShowQrisModal(false)}>
              <div
                className="fixed inset-x-0 bottom-0 rounded-t-3xl max-h-[92vh] flex flex-col bg-[var(--surface)] border-t border-[var(--border)] shadow-2xl z-50 animate-slide-up"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex justify-center pt-3 pb-1 shrink-0">
                  <span className="w-10 h-1 rounded-full bg-[var(--border)]" />
                </div>
                <div className="flex items-center justify-between px-5 py-3 border-b border-[var(--border)] shrink-0">
                  <div>
                    <h3 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)]">Detail & Kode QRIS</h3>
                    <p className="text-[10px] text-[var(--text-secondary)]">Simpan ke server lewat tombol SIMPAN PEMBAYARAN.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowQrisModal(false)}
                    className="w-8 h-8 rounded-lg bg-[var(--background)] border border-[var(--border)] text-[var(--text-secondary)] flex items-center justify-center"
                  >
                    <FaTimes size={12} />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {qrisEditorUploadAndRaw}
                  {qrisEditorPreview}
                </div>
                <div className="sticky bottom-0 bg-[var(--surface)] border-t border-[var(--border)] p-4 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowQrisModal(false)}
                    className="w-full py-3 rounded-xl bg-[var(--primary)] text-white text-xs font-black uppercase tracking-wider active:scale-95"
                  >
                    Terapkan & Tutup
                  </button>
                </div>
              </div>
            </div>
          </>
        )
      })()}

      {/* â•â•â• 3. MODE PEMELIHARAAN â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
      <div className="bg-[var(--surface)] rounded-2xl shadow-xl p-6 border border-[var(--border)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-[var(--text-primary)]">Mode Pemeliharaan Website</h3>
            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wider uppercase ${maintenanceMode ? 'bg-[var(--primary)]/15 text-[var(--primary)] border border-[var(--primary)]/30' : 'bg-[var(--border)] text-[var(--text-secondary)] border border-[var(--border)]'}`}>
              {maintenanceMode ? 'Aktif' : 'Live'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className={`text-xs font-bold uppercase tracking-wider ${maintenanceMode ? 'text-[var(--primary)]' : 'text-[var(--text-secondary)]'}`}>{maintenanceMode ? 'MT Aktif' : 'MT Nonaktif'}</span>
            <Toggle checked={maintenanceMode} onChange={handleToggleMaintenance} disabled={configLoading} />
          </div>
        </div>
        <AnimatePresence>
          {maintenanceMode && (
            <motion.div initial={{ opacity: 0, height: 0, marginTop: 0 }} animate={{ opacity: 1, height: 'auto', marginTop: 20 }} exit={{ opacity: 0, height: 0, marginTop: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden border-t border-[var(--border)] pt-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1.5">Pesan Pengumuman</label>
                  <textarea rows={3} value={maintenanceMessage} onChange={e => setMaintenanceMessage(e.target.value)} onBlur={handleBlurMaintenance} placeholder="Website sedang dalam pemeliharaan..."
                    className="w-full px-4 py-2.5 bg-[var(--input-bg)] border border-[var(--border)] rounded-xl focus:border-[var(--primary)] focus:outline-none transition text-[var(--text-primary)] text-xs resize-none placeholder:text-[var(--text-secondary)]/50" />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1.5">Estimasi Selesai (Opsional)</label>
                  <input type="datetime-local" value={maintenanceEstimatedEnd} onChange={e => setMaintenanceEstimatedEnd(e.target.value)} onBlur={handleBlurMaintenance}
                    className="w-full px-4 py-2.5 bg-[var(--input-bg)] border border-[var(--border)] rounded-xl focus:border-[var(--primary)] focus:outline-none transition text-[var(--text-primary)] text-xs [color-scheme:dark]" />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* â•â•â• 4. MANAJEMEN DATA â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
      <div className="bg-[var(--surface)] rounded-2xl shadow-xl p-6 border border-[var(--border)] space-y-5">
        <div className="pb-4 border-b border-[var(--border)]">
          <h3 className="text-base font-bold text-[var(--text-primary)] uppercase tracking-tight">Manajemen Data & <span className="text-[var(--danger)]">Storage</span></h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-[var(--background)] rounded-xl p-5 border border-[var(--border)] flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2"><span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span><h4 className="text-sm font-bold text-[var(--text-primary)]">Auto-Purge Bukti Bayar (&gt; 1 Bulan)</h4></div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">Hapus foto bukti transfer lama dari Supabase Storage untuk menghemat kuota.</p>
            </div>
            <button type="button" onClick={onPurgeOldPayments} className="w-full bg-[var(--warning)]/15 hover:bg-[var(--warning)]/25 border border-[var(--warning)]/40 text-[var(--warning)] py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition flex items-center justify-center gap-2 active:scale-95">
              <FaWrench /> Bersihkan &gt; 1 Bulan
            </button>
          </div>
          <div className="bg-[var(--background)] rounded-xl p-5 border border-[var(--danger)]/30 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2"><span className="w-2.5 h-2.5 rounded-full bg-[var(--danger)]"></span><h4 className="text-sm font-bold text-[var(--text-primary)]">Hapus Data Pembelian</h4></div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">Hapus transaksi + bukti bayar (full reset atau per event).</p>
            </div>
            <button type="button" onClick={onShowBulkDeleteModal} className="w-full bg-[var(--danger)]/15 hover:bg-[var(--danger)]/25 border border-[var(--danger)]/40 text-[var(--danger)] py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition flex items-center justify-center gap-2 active:scale-95">
              <FaTrash /> Buka Opsi Hapus Data
            </button>
          </div>

          {/* Wipe Dummy Data Card (Wipe DB) */}
          <div className="bg-[var(--background)] rounded-xl p-5 border border-red-500/40 flex flex-col justify-between gap-4 md:col-span-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[var(--danger)]"></span>
                  <h4 className="text-sm font-bold text-[var(--text-primary)]">
                    Reset Data Dummy (Wipe Database)
                  </h4>
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed max-w-2xl">
                  Bersihkan seluruh transaksi (pesanan cheki & merch), riwayat struk, dan seluruh akun fans testing.
                  Lineup Member, Merchandise, Konfigurasi Web, dan Akun Admin tetap aman dan tidak akan terhapus.
                </p>
              </div>
              <button
                type="button"
                onClick={onShowWipeModal}
                className="shrink-0 bg-[var(--danger)]/15 hover:bg-[var(--danger)]/25 border border-[var(--danger)]/40 text-[var(--danger)] px-5 py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition flex items-center justify-center gap-2 active:scale-95"
              >
                <FaExclamationTriangle /> Reset Data Dummy
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SettingsTab
