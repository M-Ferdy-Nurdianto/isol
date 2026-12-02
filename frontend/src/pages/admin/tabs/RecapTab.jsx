import React, { useEffect, useMemo } from 'react'
import CustomSelect from '../components/CustomSelect'
import { getAssetPath } from '../../../lib/pathUtils'

const MONTH_MAP = {
  januari: 0, februari: 1, maret: 2, april: 3, mei: 4, juni: 5,
  juli: 6, agustus: 7, september: 8, oktober: 9, november: 10, desember: 11,
  jan: 0, feb: 1, mar: 2, apr: 3, jun: 5, jul: 6, agu: 7, ags: 7, sep: 8, okt: 9, nov: 10, des: 11
}

const parseEventDate = (ev) => {
  if (!ev) return null
  if (ev.tanggal) {
    const d = new Date(ev.tanggal)
    if (!Number.isNaN(d.getTime())) return d
  }
  const year = parseInt(ev.tahun, 10)
  const monthKey = String(ev.bulan || '').trim().toLowerCase()
  const month = MONTH_MAP[monthKey]
  if (!Number.isNaN(year) && month !== undefined) {
    return new Date(year, month, 1)
  }
  return null
}

const sortEventsByNearest = (events = []) => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const todayMs = today.getTime()

  const upcoming = []
  const past = []
  const undated = []

  events.forEach(ev => {
    const d = parseEventDate(ev)
    if (!d) {
      undated.push({ ev, ms: 0 })
    } else if (d.getTime() >= todayMs) {
      upcoming.push({ ev, ms: d.getTime() })
    } else {
      past.push({ ev, ms: d.getTime() })
    }
  })

  upcoming.sort((a, b) => a.ms - b.ms)
  past.sort((a, b) => b.ms - a.ms)

  return [...upcoming, ...past, ...undated].map(x => x.ev)
}

const stripEmoji = (text) => String(text || '').replace(/[^a-zA-Z0-9\s()\-]/gu, '').trim()

const detectChekiType = (rawName = '') => {
  const lower = rawName.toLowerCase()
  const isWide = lower.includes('wide')
  const is2Shot = lower.includes('2shot') || lower.includes('2-shot') || lower.includes('2 shot')
  const isRegular = lower.includes('regular') || lower.includes('reguler')

  if (isWide && is2Shot) return 'Wide 2Shot'
  if (isWide) return 'Wide'
  if (is2Shot) return '2Shot'
  if (isRegular) return 'Regular'
  if (lower.includes('ots') || lower.includes('1shot') || lower.includes('cheki')) return 'Regular'
  return 'Lainnya'
}

const TYPE_ORDER = ['Regular', 'Wide', '2Shot', 'Wide 2Shot', 'Lainnya']

const RecapTab = ({ orders = [], events = [], members = [], recapEventFilter, setRecapEventFilter }) => {
  const sortedEvents = useMemo(() => sortEventsByNearest(events), [events])

  // Default ke event terdekat jika belum ada filter terpilih
  useEffect(() => {
    if (!recapEventFilter && sortedEvents.length > 0) {
      setRecapEventFilter(sortedEvents[0].id)
    }
  }, [recapEventFilter, sortedEvents, setRecapEventFilter])

  const activeFilter = recapEventFilter || (sortedEvents[0]?.id ?? 'all')

  const filteredRecapOrders = (activeFilter === 'all'
    ? orders
    : orders.filter(o => o.event_id === activeFilter))
    .filter(o => o.status === 'checked' || o.status === 'completed')

  const totalRevenue = filteredRecapOrders.reduce((sum, order) => sum + (order.total_harga || 0), 0)

  const totalPolaroidRecap = filteredRecapOrders
    .filter(o => o.status === 'completed')
    .reduce((sum, order) => {
      return sum + (order.order_items?.reduce((pSum, item) => {
        const isCheki = item.item_name.toLowerCase().includes('cheki') || item.item_name.toLowerCase().includes('polaroid')
        return pSum + (isCheki ? (item.quantity || 0) : 0)
      }, 0) || 0)
    }, 0)

  const otsCount = filteredRecapOrders.filter(o => o.is_ots).length
  const poCount = filteredRecapOrders.filter(o => !o.is_ots).length
  const unchecked = filteredRecapOrders.filter(o => o.status === 'pending').length
  const completed = filteredRecapOrders.filter(o => o.status === 'completed').length

  // Daftar nama member resmi (urut terpanjang dulu supaya matching akurat)
  const knownMembers = useMemo(() => {
    return [...members]
      .filter(m => m?.nama || m?.name)
      .sort((a, b) => (b.nama || b.name).length - (a.nama || a.name).length)
  }, [members])

  const memberCards = useMemo(() => {
    const map = {}

    // Seed semua member aktif agar yang penjualan 0 tetap tampil
    knownMembers.forEach(m => {
      const name = m.nama || m.name
      map[name] = {
        name,
        imageUrl: m.image_url || m.shop_image_url || null,
        totalQty: 0,
        poQty: 0,
        otsQty: 0,
        revenue: 0,
        types: {}
      }
    })

    const resolveMemberName = (rawName) => {
      const clean = stripEmoji(rawName)
      const lower = clean.toLowerCase()

      if (lower.includes('all member') || lower.includes('semua member') || lower.includes('cheki grup') || lower.includes('group')) {
        return 'Cheki Grup (Semua Member)'
      }

      const matched = knownMembers.find(m => lower.includes((m.nama || m.name).toLowerCase()))
      if (matched) return matched.nama || matched.name

      return clean
        .replace(/\b(regular|reguler|wide|2shot|2-shot|ots|cheki)\b/gi, '')
        .replace(/\((pre-order|regular|reguler|wide|1shot|2shot)\)/gi, '')
        .replace(/\s+/g, ' ')
        .trim() || 'Lainnya'
    }

    filteredRecapOrders.forEach(order => {
      order.order_items?.forEach(item => {
        const qty = item.quantity || 0
        const rev = (item.price || 0) * qty
        const memberName = resolveMemberName(item.item_name)
        const chekiType = detectChekiType(item.item_name)

        if (!map[memberName]) {
          map[memberName] = {
            name: memberName,
            imageUrl: null,
            totalQty: 0,
            poQty: 0,
            otsQty: 0,
            revenue: 0,
            types: {}
          }
        }

        const entry = map[memberName]
        entry.totalQty += qty
        entry.revenue += rev
        if (order.is_ots) entry.otsQty += qty
        else entry.poQty += qty

        if (!entry.types[chekiType]) {
          entry.types[chekiType] = { type: chekiType, poQty: 0, otsQty: 0, revenue: 0 }
        }
        if (order.is_ots) entry.types[chekiType].otsQty += qty
        else entry.types[chekiType].poQty += qty
        entry.types[chekiType].revenue += rev
      })
    })

    return Object.values(map)
      .map(m => ({
        ...m,
        typeList: Object.values(m.types).sort((a, b) => {
          const ia = TYPE_ORDER.indexOf(a.type)
          const ib = TYPE_ORDER.indexOf(b.type)
          return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib)
        })
      }))
      .sort((a, b) => b.totalQty - a.totalQty || b.revenue - a.revenue)
  }, [filteredRecapOrders, knownMembers])

  const statusItems = [
    { label: 'Total Order', value: filteredRecapOrders.length },
    { label: 'Pre-Order', value: poCount },
    { label: 'OTS', value: otsCount },
    { label: 'Belum Dicek', value: unchecked },
    { label: 'Selesai', value: completed },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-[var(--text-primary)] tracking-tight">
            Rekapitulasi <span className="text-[var(--primary)]">Penjualan</span>
          </h2>
          <p className="text-xs text-[var(--text-secondary)] font-medium mt-1">Ringkasan omset & performa penjualan.</p>
        </div>

        <CustomSelect
          value={activeFilter}
          onChange={(e) => setRecapEventFilter(e.target.value)}
          options={[
            ...sortedEvents.map(ev => ({ value: ev.id, label: `${ev.nama} - ${ev.bulan} ${ev.tahun}` })),
            { value: 'all', label: 'Semua Event' }
          ]}
        />
      </div>

      {/* Baris utama */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-[var(--surface)] border border-[var(--primary)]/30 p-6 rounded-2xl flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-[var(--primary)]/80 mb-1">Total Pemasukan</div>
            <div className="text-3xl md:text-4xl font-black text-[var(--text-primary)] tracking-tight">
              Rp {totalRevenue.toLocaleString('id-ID')}
            </div>
          </div>
          <div className="hidden sm:flex w-12 h-12 rounded-xl bg-[var(--primary)]/20 items-center justify-center shrink-0">
            <svg className="w-6 h-6 text-[var(--primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V6m0 10v2m9-8a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>

        <div className="bg-[var(--surface)] border border-[var(--border)] p-6 rounded-2xl flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-[var(--text-secondary)] mb-1">Total Cheki Tercetak</div>
            <div className="text-3xl font-black text-[var(--text-primary)] tracking-tight">
              {totalPolaroidRecap} <span className="text-base font-semibold text-[var(--text-secondary)]">pcs</span>
            </div>
          </div>
          <div className="hidden sm:flex w-12 h-12 rounded-xl bg-[var(--primary)]/10 items-center justify-center shrink-0">
            <svg className="w-6 h-6 text-[var(--primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <circle cx="12" cy="13" r="3.5" strokeWidth={1.8} />
            </svg>
          </div>
        </div>
      </div>

      {/* Strip status order */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl px-2 py-1 flex flex-wrap divide-x divide-[var(--border)]">
        {statusItems.map((item, i) => (
          <div key={i} className="flex-1 min-w-[110px] px-4 py-3 text-center sm:text-left">
            <div className="text-[11px] text-[var(--text-secondary)] font-medium">{item.label}</div>
            <div className="text-lg font-bold text-[var(--text-primary)]">{item.value}</div>
          </div>
        ))}
      </div>

      {/* Rekap per Member */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">Rekap per Member</h3>
          <span className="text-xs text-[var(--text-secondary)]">{memberCards.length} member</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {memberCards.map((m, idx) => {
            const isTop = idx === 0 && m.totalQty > 0
            const isEmpty = m.totalQty === 0

            return (
              <div
                key={m.name}
                className={`bg-[var(--surface)] border rounded-2xl p-5 flex flex-col gap-4 transition-opacity ${
                  isTop ? 'border-[var(--primary)]/50' : 'border-[var(--border)]'
                } ${isEmpty ? 'opacity-50' : ''}`}
              >
                {/* Card Header */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {m.imageUrl ? (
                      <img
                        src={getAssetPath(m.imageUrl)}
                        alt={m.name}
                        className="w-10 h-10 rounded-full object-cover border border-[var(--border)] shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-[var(--background)] border border-[var(--border)] flex items-center justify-center text-xs font-black text-[var(--primary)] shrink-0">
                        {m.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-black text-[var(--text-primary)] truncate">{m.name}</h4>
                        {isTop && (
                          <span className="px-1.5 py-0.5 rounded bg-[var(--primary)] text-[#1A1512] text-[10px] font-black shrink-0">
                            #1
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[var(--text-secondary)]">
                        {m.totalQty} cheki terjual
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-sm font-black text-[var(--primary)]">
                      Rp {m.revenue.toLocaleString('id-ID')}
                    </div>
                  </div>
                </div>

                {/* PO vs OTS */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-[var(--background)] border border-cyan-500/20 rounded-xl px-3 py-2 flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-cyan-400">PO</span>
                    <span className="text-sm font-black text-[var(--text-primary)]">{m.poQty}</span>
                  </div>
                  <div className="bg-[var(--background)] border border-amber-500/20 rounded-xl px-3 py-2 flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-amber-400">OTS</span>
                    <span className="text-sm font-black text-[var(--text-primary)]">{m.otsQty}</span>
                  </div>
                </div>

                {/* Rincian per tipe cheki */}
                {m.typeList.length > 0 ? (
                  <div className="border-t border-[var(--border)] pt-3 space-y-2">
                    <div className="grid grid-cols-12 text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] pb-1">
                      <span className="col-span-4">Tipe</span>
                      <span className="col-span-2 text-right text-cyan-400">PO</span>
                      <span className="col-span-2 text-right text-amber-400">OTS</span>
                      <span className="col-span-4 text-right">Pemasukan</span>
                    </div>
                    {m.typeList.map(t => (
                      <div key={t.type} className="grid grid-cols-12 items-center text-xs py-0.5">
                        <span className="col-span-4 font-semibold text-[var(--text-primary)] truncate">{t.type}</span>
                        <span className="col-span-2 text-right font-bold text-cyan-400">{t.poQty}</span>
                        <span className="col-span-2 text-right font-bold text-amber-400">{t.otsQty}</span>
                        <span className="col-span-4 text-right font-semibold text-[var(--text-secondary)]">
                          Rp {t.revenue.toLocaleString('id-ID')}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="border-t border-[var(--border)] pt-3 text-xs text-[var(--text-secondary)]">
                    Belum ada penjualan di event ini.
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default RecapTab
