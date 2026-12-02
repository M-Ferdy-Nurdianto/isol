import React, { useState, useMemo } from 'react'
import { FaPlus, FaEdit, FaTrash, FaTimes, FaCloudUploadAlt, FaImage, FaBox, FaSave, FaArrowLeft, FaTshirt, FaGem } from 'react-icons/fa'
import ImageUploadDropzone from '../../../components/ui/ImageUploadDropzone'
import { parsePriceInput, formatPriceDisplay } from '../../../lib/priceInput'

const MerchTab = ({
  merch,
  showMerchForm,
  editingMerch,
  merchForm,
  setMerchForm,
  merchHargaRaw,
  handleHargaChange,
  availableSizes,
  setAvailableSizes,
  merchImagePreview,
  merchFileInputRef,
  handleMerchImageChange,
  setMerchImageFile,
  setMerchImagePreview,
  merchSizeChartPreviews,
  setMerchSizeChartPreviews,
  setMerchSizeChartFiles,
  sizeChart1InputRef,
  merchSaving,
  openMerchForm,
  closeMerchForm,
  handleMerchSubmit,
  handleSizeChartChange,
  handleToggleSize,
  onToggleMerchAvailability,
  handleDeleteMerch
}) => {
  const [categoryFilter, setCategoryFilter] = useState('all')

  const filteredMerch = useMemo(() => {
    if (categoryFilter === 'all') return merch
    return merch.filter(item => {
      const kat = item.kategori === 'aksesoris' ? 'aksesoris' : 'apparel'
      return kat === categoryFilter
    })
  }, [merch, categoryFilter])

  return (
    <div className="space-y-6">
      {!showMerchForm ? (
        <>
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div>
              <h2 className="text-xl md:text-2xl font-black text-[var(--text-primary)] tracking-tight uppercase">Manajemen <span className="text-[var(--primary)]">Merchandise</span></h2>
              <p className="text-xs text-[var(--text-secondary)] font-medium mt-1">Katalog & stok merchandise.</p>
            </div>
            <button
              onClick={() => openMerchForm()}
              className="bg-[var(--primary)] text-[var(--text-primary)] px-5 py-2.5 rounded-xl font-bold hover:bg-[var(--primary)]/85 transition-all flex items-center gap-2 text-xs shadow-[0_2px_10px_rgba(232,148,74,0.25)] active:scale-95"
            >
              <FaPlus /> Tambah Merch
            </button>
          </div>

          {/* Tombol Filter Kategori */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: `Semua (${merch.length})` },
              { id: 'apparel', label: `Apparel (${merch.filter(m => m.kategori !== 'aksesoris').length})` },
              { id: 'aksesoris', label: `Aksesoris (${merch.filter(m => m.kategori === 'aksesoris').length})` }
            ].map(tab => {
              const active = categoryFilter === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                    active
                      ? 'bg-[var(--primary)] text-[#1A1512] border-[var(--primary)] shadow-md'
                      : 'bg-[var(--surface)] text-[var(--text-primary)] border-[var(--border)] hover:border-[var(--primary)]/50'
                  }`}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          {/* ── MOBILE: Card List (< md) ── */}
          <div className="md:hidden space-y-3">
            {filteredMerch.length === 0 ? (
              <div className="bg-[var(--surface)] rounded-2xl border border-[var(--border)] py-12 px-4 text-center text-xs text-[var(--text-secondary)]">
                Belum ada merchandise. Klik &quot;Tambah Merch&quot; untuk menambahkan.
              </div>
            ) : (
              filteredMerch.map((item) => (
                <div key={item.id} className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-3.5 shadow-lg">
                  <div className="flex items-start gap-3">
                    <div className="w-16 h-16 rounded-xl bg-[var(--background)] overflow-hidden shrink-0 flex items-center justify-center border border-[var(--border)] p-1">
                      {item.gambar_url ? (
                        <img
                          src={item.gambar_url}
                          alt={item.nama}
                          className="w-full h-full object-contain rounded-lg"
                          onError={(e) => {
                            e.target.onerror = null
                            e.target.src = '/images/merch/jersey.webp'
                          }}
                        />
                      ) : (
                        <FaBox className="text-[var(--primary)] text-xl" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-black text-[var(--text-primary)] text-sm leading-snug line-clamp-2">
                        {item.nama}
                      </p>
                      <div className="flex items-center gap-1.5 flex-wrap mt-1">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold border bg-[var(--background)] text-[var(--text-secondary)] border-[var(--border)]">
                          {item.kategori === 'aksesoris' ? 'Aksesoris' : 'Apparel'}
                        </span>
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border bg-[var(--background)] border-[var(--border)] ${!item.stok ? 'text-[var(--text-secondary)]' : item.stok <= 5 ? 'text-amber-400' : 'text-[var(--text-secondary)]'}`}>
                          {!item.stok ? 'Stok: PO' : `Stok: ${item.stok}`}
                        </span>
                      </div>
                      <p className="text-base font-black text-[var(--primary)] mt-1.5 tabular-nums">
                        Rp {item.harga.toLocaleString('id-ID')}
                      </p>
                    </div>
                  </div>

                  {item.deskripsi && (
                    <p className="text-[11px] text-[var(--text-secondary)] line-clamp-2 mt-2.5 leading-relaxed">
                      {item.deskripsi}
                    </p>
                  )}

                  <div className="mt-3 pt-2.5 border-t border-[var(--border)] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleMerchAvailability(item)}
                      className={`h-9 px-3.5 rounded-xl text-xs font-bold border transition-all active:scale-95 ${item.available
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                          : 'bg-red-500/10 text-red-400 border-red-500/30'
                        }`}
                    >
                      {item.available ? 'Aktif' : 'Nonaktif'}
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openMerchForm(item)}
                        className="h-9 px-3 flex items-center justify-center gap-1.5 rounded-xl bg-[var(--background)] hover:bg-[var(--primary)]/15 text-[var(--text-primary)] hover:text-[var(--primary)] border border-[var(--border)] text-xs font-bold transition-colors active:scale-95"
                      >
                        <FaEdit className="text-xs" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMerch(item.id, item.nama)}
                        className="w-9 h-9 flex items-center justify-center rounded-xl bg-[var(--danger)]/10 hover:bg-[var(--danger)]/20 text-[var(--danger)] border border-[var(--danger)]/25 transition-colors active:scale-95"
                        title="Hapus Merchandise"
                      >
                        <FaTrash className="text-xs" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* ── DESKTOP: Table (≥ md) ── */}
          <div className="hidden md:block bg-[var(--surface)] rounded-2xl border border-[var(--border)] shadow-xl overflow-hidden">
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[var(--background)] text-[var(--text-secondary)] uppercase text-[11px] font-bold tracking-wider border-b border-[var(--border)]">
                  <tr>
                    <th className="px-4 py-3.5">Produk</th>
                    <th className="px-4 py-3.5">Harga</th>
                    <th className="px-4 py-3.5">Stok</th>
                    <th className="px-4 py-3.5 text-center">Tersedia</th>
                    <th className="px-4 py-3.5 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)] text-sm text-[var(--text-secondary)]">
                  {merch.length === 0 ? (
                    <tr><td colSpan="5" className="text-center py-12 text-[var(--text-secondary)]">Belum ada merchandise. Klik &quot;Tambah Merch&quot; untuk menambahkan.</td></tr>
                  ) : (
                    filteredMerch.map((item) => (
                      <tr key={item.id} className="hover:bg-[var(--primary)]/5 transition-colors">
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-[var(--background)] overflow-hidden flex-shrink-0 flex items-center justify-center border border-[var(--border)] p-1">
                              {item.gambar_url ? (
                                <img
                                  src={item.gambar_url}
                                  alt={item.nama}
                                  className="w-full h-full object-contain rounded-lg"
                                  onError={(e) => {
                                    e.target.onerror = null
                                    e.target.src = '/images/merch/jersey.webp'
                                  }}
                                />
                              ) : (
                                <FaBox className="text-[var(--primary)] text-xl" />
                              )}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="font-bold text-[var(--text-primary)] text-sm">{item.nama}</p>
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold border bg-[var(--background)] text-[var(--text-secondary)] border-[var(--border)]">
                                  {item.kategori === 'aksesoris' ? 'Aksesoris' : 'Apparel'}
                                </span>
                              </div>
                              {item.deskripsi && <p className="text-xs text-[var(--text-secondary)] max-w-xs truncate whitespace-pre-line mt-0.5">{item.deskripsi}</p>}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-bold text-[var(--primary)]">Rp {item.harga.toLocaleString('id-ID')}</td>
                        <td className="px-4 py-3.5">
                          <span className={`font-bold text-xs ${!item.stok ? 'text-[var(--text-secondary)]' : item.stok <= 5 ? 'text-amber-400' : 'text-[var(--text-secondary)]'}`}>
                            {!item.stok ? 'PO' : item.stok}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          <button
                            type="button"
                            onClick={() => onToggleMerchAvailability(item)}
                            className={`px-3.5 py-1 rounded-full text-xs font-bold border transition-all ${item.available
                                ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/20'
                                : 'bg-red-500/10 text-red-400 border-red-500/30 hover:bg-red-500/20'
                              }`}
                          >
                            {item.available ? 'Aktif' : 'Nonaktif'}
                          </button>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center justify-center gap-1.5">
                            <button onClick={() => openMerchForm(item)} className="text-[var(--text-secondary)] hover:text-[var(--primary)] p-2 hover:bg-[var(--primary)]/10 rounded-lg transition-colors"><FaEdit className="text-base" /></button>
                            <button onClick={() => handleDeleteMerch(item.id, item.nama)} className="text-red-400 hover:text-red-300 p-2 hover:bg-red-500/10 rounded-lg transition-colors"><FaTrash className="text-base" /></button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        /* Full-page Edit/Create Form matching EventsTab style */
        <div className="space-y-6 animate-fade-in max-w-5xl">
          <div className="flex items-center gap-3">
            <button
              onClick={closeMerchForm}
              className="text-[var(--text-secondary)] hover:text-[var(--primary)] p-2 hover:bg-[var(--primary)]/10 rounded-lg transition-colors"
              title="Kembali"
            >
              <FaArrowLeft />
            </button>
            <div>
              <h2 className="text-xl md:text-2xl font-black text-[var(--text-primary)] tracking-tight">
                {editingMerch ? 'Edit Merchandise' : 'Tambah Merchandise Baru'}
              </h2>
              <p className="text-xs text-[var(--text-secondary)] font-medium">
                {editingMerch ? `Mengubah produk "${editingMerch.nama}"` : 'Isi detail produk, harga, stok, ukuran, dan foto merchandise.'}
              </p>
            </div>
          </div>

          <form onSubmit={handleMerchSubmit} className="bg-[var(--surface)] rounded-2xl border border-[var(--border)] p-6 shadow-xl">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Kolom Kiri */}
              <div className="space-y-4">
                {/* Pilihan Kategori */}
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1.5 font-bold">Kategori Merchandise *</label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setMerchForm({ ...merchForm, kategori: 'baju' })}
                      className={`p-3 rounded-xl border text-left text-xs font-bold transition-all ${(merchForm.kategori || 'baju') === 'baju'
                          ? 'bg-[var(--primary)] text-white border-[var(--primary)] shadow-md'
                          : 'bg-[var(--background)] text-[var(--text-secondary)] border-[var(--border)] hover:border-[var(--primary)]/40 hover:text-[var(--text-primary)]'
                        }`}
                    >
                      <p className="leading-tight font-black">Apparel</p>
                      <p className={`text-[10px] font-normal leading-tight mt-0.5 ${(merchForm.kategori || 'baju') === 'baju' ? 'text-white/80' : 'text-[var(--text-secondary)]'}`}>
                        Kaos, jersey, hoodie
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setMerchForm({ ...merchForm, kategori: 'aksesoris' })}
                      className={`p-3 rounded-xl border text-left text-xs font-bold transition-all ${merchForm.kategori === 'aksesoris'
                          ? 'bg-[var(--primary)] text-white border-[var(--primary)] shadow-md'
                          : 'bg-[var(--background)] text-[var(--text-secondary)] border-[var(--border)] hover:border-[var(--primary)]/40 hover:text-[var(--text-primary)]'
                        }`}
                    >
                      <p className="leading-tight font-black">Aksesoris</p>
                      <p className={`text-[10px] font-normal leading-tight mt-0.5 ${merchForm.kategori === 'aksesoris' ? 'text-white/80' : 'text-[var(--text-secondary)]'}`}>
                        Lanyard, ganci, totebag, lightstick, standee
                      </p>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1.5">Nama produk *</label>
                  <input
                    required
                    value={merchForm.nama}
                    onChange={e => setMerchForm({ ...merchForm, nama: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[var(--background)] border border-[var(--border)] text-[var(--text-primary)] rounded-xl placeholder-[var(--text-secondary)]/50 text-xs focus:outline-none focus:border-[var(--primary)]"
                    placeholder={(merchForm.kategori || 'baju') === 'baju' ? 'Contoh: Official Jersey Kohi Sekai 2026' : 'Contoh: Official Lanyard & Card Case / Ganci Idol'}
                  />
                </div>

                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1.5">Deskripsi</label>
                  <textarea
                    value={merchForm.deskripsi}
                    onChange={e => setMerchForm({ ...merchForm, deskripsi: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[var(--background)] border border-[var(--border)] text-[var(--text-primary)] rounded-xl placeholder-[var(--text-secondary)]/50 text-xs focus:outline-none focus:border-[var(--primary)] resize-none"
                    placeholder="Deskripsi produk (opsional)"
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[var(--text-secondary)] mb-1.5">Harga (Rp) *</label>
                    <input
                      required
                      value={merchHargaRaw}
                      onChange={e => handleHargaChange(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[var(--background)] border border-[var(--border)] text-[var(--text-primary)] rounded-xl placeholder-[var(--text-secondary)]/50 text-xs focus:outline-none focus:border-[var(--primary)]"
                      placeholder="150.000 atau 150k"
                    />
                    <p className="text-[10px] text-[var(--text-secondary)] mt-1">Bisa ketik 150.000, 150k, Rp 150.000, atau 1.5jt</p>
                    {merchForm.harga && merchHargaRaw && !/^\d+$/.test(merchHargaRaw) && (
                      <p className="text-xs text-[var(--primary)] mt-1 font-semibold">= Rp {Number(merchForm.harga).toLocaleString('id-ID')}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
                      Stok <span className="text-[10px] text-[var(--text-secondary)] font-normal">(opsional)</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={merchForm.stok}
                      onChange={e => setMerchForm({ ...merchForm, stok: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[var(--background)] border border-[var(--border)] text-[var(--text-primary)] rounded-xl placeholder-[var(--text-secondary)]/50 text-xs focus:outline-none focus:border-[var(--primary)]"
                      placeholder="Kosongkan jika PO"
                    />
                  </div>
                </div>

                {/* Section Ukuran Tersedia */}
                <div className="pt-3 border-t border-[var(--border)] space-y-3">
                  {merchForm.kategori !== 'aksesoris' && (
                    <label className="block text-xs text-[var(--text-secondary)] font-bold">
                      Ukuran tersedia
                    </label>
                  )}

                  {merchForm.kategori === 'aksesoris' ? (
                    <div className="p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--text-secondary)] flex items-center gap-2.5">
                      <FaGem className="text-[var(--primary)] shrink-0" />
                      <span>Produk aksesoris tidak memerlukan pilihan ukuran pakaian (All Size / Satuan).</span>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-wrap gap-2">
                        {['S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL'].map(sz => {
                          const isActive = availableSizes.split(',').map(s => s.trim()).includes(sz)
                          return (
                            <button
                              key={sz}
                              type="button"
                              onClick={() => handleToggleSize(sz)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${isActive
                                  ? 'bg-[var(--primary)] border-[var(--primary)] text-white shadow-sm'
                                  : 'bg-[var(--background)] border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--primary)]/40 hover:text-[var(--text-primary)]'
                                }`}
                            >
                              {sz}
                            </button>
                          )
                        })}
                      </div>

                      <input
                        value={availableSizes}
                        onChange={e => setAvailableSizes(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[var(--background)] border border-[var(--border)] text-[var(--text-primary)] rounded-xl placeholder-[var(--text-secondary)]/50 text-xs focus:outline-none focus:border-[var(--primary)]"
                        placeholder="Atau ketik sendiri (dipisahkan koma, misal: All Size, Free Size)"
                      />

                      {(() => {
                        const parsedSizes = availableSizes.split(',').map(s => s.trim()).filter(Boolean)
                        if (parsedSizes.length === 0) return null
                        return (
                          <div className="pt-2 space-y-2">
                            <label className="block text-[11px] font-bold text-[var(--text-secondary)]">
                              Biaya Tambahan per Ukuran (Opsional, mis: XL +3k)
                            </label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {parsedSizes.map(sz => {
                                const extraVal = merchForm.size_prices?.[sz] || ''
                                return (
                                  <div key={sz} className="flex items-center gap-2 bg-[var(--background)] border border-[var(--border)] rounded-xl px-3 py-1.5">
                                    <span className="text-xs font-black text-[var(--primary)] w-12 shrink-0 truncate">{sz}</span>
                                    <span className="text-[11px] text-[var(--text-secondary)] font-bold shrink-0">+Rp</span>
                                    <input
                                      type="text"
                                      value={formatPriceDisplay(extraVal)}
                                      onChange={e => {
                                        const parsed = parsePriceInput(e.target.value)
                                        setMerchForm(prev => ({
                                          ...prev,
                                          size_prices: {
                                            ...(prev.size_prices || {}),
                                            [sz]: parsed
                                          }
                                        }))
                                      }}
                                      placeholder="0 atau 3k"
                                      className="w-full bg-transparent text-xs font-bold text-[var(--text-primary)] placeholder-[var(--text-secondary)]/50 focus:outline-none"
                                    />
                                  </div>
                                )
                              })}
                            </div>
                          </div>
                        )
                      })()}
                      <p className="text-[10px] text-[var(--text-secondary)] italic">Pilihan ukuran di atas akan otomatis menambahkan atau menghapus dari kolom ini.</p>
                    </>
                  )}
                </div>
              </div>

              {/* Kolom Kanan: Upload Foto Produk & Foto Size Chart */}
              <div className="space-y-4">
                <div>
                  <ImageUploadDropzone
                    label="Foto produk *"
                    previewUrl={merchImagePreview}
                    onImageChange={(compressedWebpFile, blobUrl) => {
                      setMerchImageFile(compressedWebpFile)
                      setMerchImagePreview(blobUrl)
                    }}
                    onRemove={() => {
                      setMerchImageFile(null)
                      setMerchImagePreview('')
                      if (merchFileInputRef.current) merchFileInputRef.current.value = ''
                    }}
                    hint="Drag & drop foto produk ke sini. Auto-kompres WebP (1:1 thumbnail, klik untuk perbesar)."
                  />
                  <input ref={merchFileInputRef} type="file" accept="image/*" onChange={handleMerchImageChange} className="hidden" />
                </div>

                {merchForm.kategori !== 'aksesoris' && (
                  <div>
                    <ImageUploadDropzone
                      label="Foto size chart (opsional)"
                      previewUrl={merchSizeChartPreviews[0]}
                      onImageChange={(compressedWebpFile, blobUrl) => {
                        setMerchSizeChartFiles([compressedWebpFile])
                        setMerchSizeChartPreviews([blobUrl])
                      }}
                      onRemove={() => {
                        setMerchSizeChartPreviews([''])
                        setMerchSizeChartFiles([null])
                        if (sizeChart1InputRef.current) sizeChart1InputRef.current.value = ''
                      }}
                      hint="Panduan ukuran kaos / jersey. Drag & drop untuk ganti."
                      compact={true}
                    />
                    <input ref={sizeChart1InputRef} type="file" accept="image/*" onChange={(e) => handleSizeChartChange(e, 0)} className="hidden" />
                  </div>
                )}
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex gap-3 mt-6 pt-4 border-t border-[var(--border)] justify-end">
              <button
                type="button"
                onClick={closeMerchForm}
                className="px-5 py-2.5 bg-[var(--border)] text-[var(--text-secondary)] rounded-xl font-bold text-xs hover:bg-[var(--primary)]/15 transition-all"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={merchSaving}
                className="px-6 py-2.5 bg-[var(--primary)] text-[var(--text-primary)] rounded-xl font-bold text-xs hover:bg-[var(--primary)]/85 disabled:opacity-50 flex items-center gap-2 shadow-[0_2px_10px_rgba(232,148,74,0.25)] transition-all"
              >
                {merchSaving ? 'Menyimpan...' : (editingMerch ? <><FaSave /> Update Merchandise</> : <><FaPlus /> Tambah Merchandise</>)}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default MerchTab



