import React, { useMemo, useRef, useState } from 'react'
import { FaSave, FaTrash, FaWrench, FaQrcode, FaUniversity, FaUpload, FaExclamationTriangle, FaCopy, FaCheck, FaInfoCircle } from 'react-icons/fa'
import { motion, AnimatePresence } from 'framer-motion'
import { showToast } from '../../../lib/toast'
import { decodeQrisFromFile, parseQrisInfo, isValidStaticQris, normalizeStaticQris } from '../../../utils/qris'
import { QrisDynamicCode } from '../../../components/ui/QrisDynamicCode'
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
  paymentQrisPayload, setPaymentQrisPayload,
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
  const [qrisScanning, setQrisScanning] = useState(false)
  const [copied, setCopied] = useState(false)
  const [qrisDecodeError, setQrisDecodeError] = useState('')

  // Primary QRIS source of truth: the raw payload string (drives dynamic QRIS).
  const rawQrisPayload = String(paymentQrisPayload || '').trim()
  const qrisInfo = useMemo(() => parseQrisInfo(rawQrisPayload), [rawQrisPayload])
  const qrisIsValid = useMemo(
    () => (rawQrisPayload ? isValidStaticQris(rawQrisPayload) : false),
    [rawQrisPayload]
  )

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

    // Normalize the pasted QRIS string (static OR dynamic) into a canonical
    // static payload with a fresh CRC so checkout can rebuild the dynamic one.
    let normalizedPayload = ''
    if (rawQrisPayload) {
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

    updateConfig({
      payment_enable_tf: paymentEnableTf ? 'true' : 'false',
      payment_enable_qris: paymentEnableQris ? 'true' : 'false',
      // Code-only mode: clear the stored image URL so checkout never references
      // a stale QR image from Supabase Storage.
      payment_qris_image_url: '',
      payment_qris_merchant_name: paymentQrisMerchantName || '',
      payment_qris_payload: normalizedPayload,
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
      setPaymentQrisPayload(decoded)
      setQrisDecodeError('')
      showToast.success('Kode QRIS berhasil dipindai dari gambar')
    } catch (err) {
      const message = err?.message || 'Gagal memindai kode QRIS dari gambar.'
      setQrisDecodeError(message)
      showToast.error(message)
    } finally { setQrisScanning(false) }
  }

  const handleClearQrisPayload = () => {
    setPaymentQrisPayload('')
    setQrisDecodeError('')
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
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1">Nama Merchant</label>
                <input type="text" value={paymentQrisMerchantName} onChange={e => setPaymentQrisMerchantName(e.target.value)} disabled={!paymentEnableQris} placeholder="Kohi Sekai Official" className={inputCls} />
              </div>
              <div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs text-[var(--text-secondary)] font-medium">Kode QRIS (Raw String)</label>
                    <button
                      type="button"
                      onClick={handleClearQrisPayload}
                      disabled={!paymentQrisPayload}
                      className="text-[11px] font-bold text-[var(--text-secondary)] hover:text-[var(--danger)] transition disabled:opacity-40"
                    >
                      Clear
                    </button>
                  </div>
                  <textarea
                    rows={4}
                    value={paymentQrisPayload}
                    onChange={(e) => { setPaymentQrisPayload(e.target.value); setQrisDecodeError('') }}
                    disabled={!paymentEnableQris}
                    placeholder="Paste kode QRIS di sini (diawali 000201...)"
                    spellCheck={false}
                    className="w-full px-3 py-2 bg-[var(--input-bg)] border border-[var(--border)] rounded-xl focus:border-[var(--primary)] focus:outline-none transition text-[var(--text-primary)] font-mono text-[11px] resize-none leading-relaxed"
                  />

                  <div className="flex items-center justify-between gap-3 mt-2">
                    <button
                      type="button"
                      onClick={() => qrisFileRef.current?.click()}
                      disabled={!paymentEnableQris || qrisScanning}
                      className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[var(--primary)] hover:underline disabled:opacity-40"
                    >
                      <FaUpload className="text-[10px]" /> {qrisScanning ? 'Memindai...' : 'Scan Kode dari Gambar QR'}
                    </button>
                    <span className="text-[10px] font-mono text-[var(--text-secondary)]">{rawQrisPayload.length} karakter</span>
                  </div>
                  {/* Hidden input: decodes locally with jsQR, never uploaded to storage. */}
                  <input ref={qrisFileRef} type="file" accept="image/*" className="hidden" onChange={handleScanQrisFile} />
                  <p className="text-[10px] text-[var(--text-secondary)] mt-1">
                    Tempel kode QRIS statis maupun dinamis (diawali 000201). Kode inilah yang dipakai untuk membuat QRIS dinamis saat checkout.
                  </p>
                </div>

                {qrisDecodeError && (
                  <div className="mt-2 flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-3">
                    <FaExclamationTriangle className="text-red-400 shrink-0 mt-0.5" />
                    <p className="text-[11px] font-bold text-red-400 leading-relaxed">{qrisDecodeError}</p>
                  </div>
                )}

                {rawQrisPayload && (
                  <div className="mt-2 rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 space-y-3">
                    <p className="text-[10px] font-black uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                      <FaInfoCircle className="text-[var(--primary)]" /> Pratinjau Live QRIS
                    </p>

                    <div className="flex items-start gap-3">
                      {qrisIsValid && (
                        <div className="shrink-0">
                          <QrisDynamicCode payload={rawQrisPayload} amount={1000} size={112} />
                        </div>
                      )}
                      <div className="flex-1 min-w-0 space-y-2 text-xs">
                        <div className="flex items-start justify-between gap-3">
                          <span className="text-[var(--text-secondary)] shrink-0">Merchant (Tag 59)</span>
                          <strong className="text-[var(--text-primary)] text-right break-all">{qrisInfo.merchantName || '-'}</strong>
                        </div>
                        <div className="flex items-start justify-between gap-3">
                          <span className="text-[var(--text-secondary)] shrink-0">NMID</span>
                          <strong className="text-[var(--text-primary)] text-right break-all font-mono">{qrisInfo.nmid || '-'}</strong>
                        </div>
                        <p className="text-[10px] text-[var(--text-secondary)] leading-relaxed">
                          Pratinjau dinamis memakai contoh nominal Rp 1.000.
                        </p>
                      </div>
                    </div>

                    {qrisIsValid ? (
                      <div className="flex items-center gap-2 rounded-xl border border-[var(--success)]/40 bg-[var(--success)]/10 p-2.5">
                        <FaCheck className="text-[var(--success)] shrink-0" />
                        <p className="text-[11px] font-bold text-[var(--success)]">Kode QRIS Valid — Siap dipakai dinamis</p>
                      </div>
                    ) : (
                      <div className="flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-2.5">
                        <FaExclamationTriangle className="text-red-400 shrink-0 mt-0.5" />
                        <p className="text-[11px] font-bold text-red-400 leading-relaxed">
                          Kode QRIS tidak valid atau rusak. Pastikan diawali 000201 dan CRC-nya benar.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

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
