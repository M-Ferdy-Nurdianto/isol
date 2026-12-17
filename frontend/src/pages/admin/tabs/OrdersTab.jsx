import React, { useState, useRef, useMemo, useEffect, Suspense, lazy } from 'react'
import { FaPlus, FaTimes, FaFileExcel, FaUsers } from 'react-icons/fa'
import { formatMemberName } from '../../../lib/memberUtils'
import RenderTable from '../components/RenderTable'
import CustomSelect from '../components/CustomSelect'
import { getDefaultEventFilterId, getNearestUpcomingEvent, sortEventsForAdminFilter } from '../eventFilterUtils'

const ExportModal = lazy(() => import('../../../components/ExportModal'))
const OTSOrderInlineForm = lazy(() => import('../components/OTSOrderInlineForm'))

const OrdersTab = ({
  orders,
  events,
  loading,
  orderSubTab,
  setOrderSubTab,
  statusFilter,
  setStatusFilter,
  eventFilter,
  setEventFilter,
  dateFilter,
  setDateFilter,
  dateFrom,
  setDateFrom,
  dateTo,
  setDateTo,
  searchQuery,
  setSearchQuery,
  onViewOrder,
  onEditOTS,
  onDeleteOrder,
  onStatusChange,
  updatingOrderIds,
  onShowOTSModal,
  onExportExcel,
  onExportPdf,
  members = [],
  merch = [],
  hargaOtsPerMember = 25000,
  hargaOtsNonMember = 25000,
  hargaOtsGrup = 30000,
  hargaOtsGrupNonMember = 30000,
  hargaChekiGrupOts = 0,
  hargaChekiGrupOtsNonMember = 0,
  regularChekiEnabled = true,
  wideChekiEnabled = false,
  chekiGrupEnabled = false,
  paymentEnableCash = true,
  paymentEnableQris = true,
  paymentEnableTf = false,
  onRefreshOrders,
  onOtsCartActiveChange
}) => {
  const [attendanceFilter, setAttendanceFilter] = useState('all')
  const [remainingCountMode, setRemainingCountMode] = useState('cheki')

  const isSpecialOrder = (order) => {
    const event = events.find(e => e.id === order.event_id)
    return event && (event.is_special || event.type === 'special')
  }

  const orderHasTidakHadir = (order) =>
    (order.order_items || []).some((it) => /1-shot|tidak datang/i.test(it.item_name || ''))

  const orderHasHadir = (order) =>
    (order.order_items || []).some((it) => !/1-shot|tidak datang/i.test(it.item_name || ''))

  const matchesAttendance = (order) => {
    if (attendanceFilter === 'tidak_hadir') return orderHasTidakHadir(order)
    if (attendanceFilter === 'hadir') return orderHasHadir(order)
    return true
  }

  const specialOrders = orders.filter(o => isSpecialOrder(o) && matchesAttendance(o))
  const otsOrders = orders.filter(o => o.is_ots && matchesAttendance(o))
  const poHadirOrders = orders.filter(o => !o.is_ots && !orderHasTidakHadir(o) && matchesAttendance(o))
  const poTidakHadirOrders = orders.filter(o => !o.is_ots && orderHasTidakHadir(o) && matchesAttendance(o))

  const filteredDropdownEvents = useMemo(() => {
    const base = orderSubTab === 'special'
      ? events.filter(ev => ev.is_special || ev.type === 'special')
      : events
    return sortEventsForAdminFilter(base)
  }, [events, orderSubTab])

  const defaultNearestEvent = useMemo(
    () => getNearestUpcomingEvent(filteredDropdownEvents),
    [filteredDropdownEvents]
  )
  const defaultEventFilterId = useMemo(
    () => getDefaultEventFilterId(filteredDropdownEvents),
    [filteredDropdownEvents]
  )

  useEffect(() => {
    if ((!eventFilter || eventFilter === '') && filteredDropdownEvents.length > 0) {
      setEventFilter(defaultEventFilterId)
    }
  }, [eventFilter, filteredDropdownEvents.length, defaultEventFilterId, setEventFilter])

  React.useEffect(() => {
    if (orderSubTab === 'special' && eventFilter !== 'all') {
      const isSpecialSelected = events.some(
        ev => String(ev.id) === String(eventFilter) && (ev.is_special || ev.type === 'special')
      )
      if (!isSpecialSelected) {
        setEventFilter(defaultEventFilterId)
      }
    }
  }, [orderSubTab, eventFilter, events, defaultEventFilterId, setEventFilter])

  const hasActiveFilter = statusFilter !== 'all' || (eventFilter !== defaultEventFilterId && eventFilter !== '') || dateFilter !== 'all' || attendanceFilter !== 'all' || !!searchQuery

  const handleResetFilters = () => {
    setStatusFilter('all')
    setEventFilter(defaultEventFilterId)
    setDateFilter('all')
    setAttendanceFilter('all')
    if (setDateFrom) setDateFrom('')
    if (setDateTo) setDateTo('')
    setSearchQuery('')
  }

  const memberQueueStats = useMemo(() => {
    const activeMembers = (members || [])
      .filter(m => m.hadir !== false && m.member_id !== 'group' && m.member_id !== 'kohisekai' && m.member_id !== 'refreshbreeze')
      .sort((a, b) => (a.order_index ?? 99) - (b.order_index ?? 99))

    const scopeOrders =
      orderSubTab === 'special'
        ? specialOrders
        : orderSubTab === 'ots'
          ? otsOrders
          : orderSubTab === 'po'
            ? [...poHadirOrders, ...poTidakHadirOrders]
            : orders.filter(matchesAttendance)

    const pendingQueueOrders = scopeOrders.filter(o => ['checked', 'paid', 'approved'].includes(o.status))

    const stats = activeMembers.map(member => {
      const mId = String(member.id)
      const mName = formatMemberName(member.nama_panggung || '').toLowerCase()
      let chekiCount = 0
      const peopleSet = new Set()

      pendingQueueOrders.forEach(order => {
        let orderHasMember = false
          ; (order.order_items || []).forEach(item => {
            const itemMemberId = item.member_id ? String(item.member_id) : ''
            const itemName = (item.item_name || '').toLowerCase()
            const isMatch = itemMemberId ? itemMemberId === mId : (mName && itemName.includes(mName))
            if (isMatch) {
              chekiCount += Number(item.quantity) || 1
              orderHasMember = true
            }
          })
        if (orderHasMember) {
          const personKey = order.user_id || (order.nama_lengkap || '').trim().toLowerCase() || order.id
          peopleSet.add(personKey)
        }
      })

      return {
        id: member.id,
        name: formatMemberName(member.nama_panggung),
        chekiCount,
        peopleCount: peopleSet.size
      }
    })

    return stats
  }, [members, orders, orderSubTab, specialOrders, otsOrders, poHadirOrders, poTidakHadirOrders, attendanceFilter])

  const [showExportModal, setShowExportModal] = useState(false)
  const [showInlineOTS, setShowInlineOTS] = useState(false)
  const otsTopRef = useRef(null)

  const handleToggleOTS = () => {
    setShowInlineOTS(prev => {
      const next = !prev
      if (!next && onOtsCartActiveChange) {
        onOtsCartActiveChange(false)
      }
      if (next) {
        setTimeout(() => {
          if (otsTopRef.current) {
            otsTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }
          const adminMain = document.querySelector('main')
          if (adminMain) adminMain.scrollTo({ top: 0, behavior: 'smooth' })
        }, 50)
      }
      return next
    })
  }

  const handleTriggerExport = async (exportData) => {
    const { format, scope, value } = exportData
    if (format === 'excel') {
      await onExportExcel({ scope, value })
    } else {
      await onExportPdf({ scope, value })
    }
  }

  return (
    <div className="space-y-6">
      <div ref={otsTopRef} />
      {showInlineOTS && (
        <Suspense fallback={<div className="py-6 text-center text-xs text-[var(--text-secondary)]">Memuat form OTS...</div>}>
        <OTSOrderInlineForm
          members={members}
          merch={merch}
          events={events}
          defaultEventId={
            eventFilter && eventFilter !== 'all'
              ? eventFilter
              : (defaultNearestEvent ? String(defaultNearestEvent.id) : '')
          }
          isFollowingAllFilter={!eventFilter || eventFilter === 'all'}
          mode="admin"
          onClose={() => {
            setShowInlineOTS(false)
            if (onOtsCartActiveChange) onOtsCartActiveChange(false)
          }}
          onSuccess={(newOrder) => {
            if (onOtsCartActiveChange) onOtsCartActiveChange(false)
            if (newOrder?.event_id && eventFilter !== 'all' && String(eventFilter) !== String(newOrder.event_id)) {
              setEventFilter(String(newOrder.event_id))
            } else if (onRefreshOrders) {
              onRefreshOrders()
            }
            if (statusFilter !== 'all' && statusFilter !== 'checked') {
              setStatusFilter('all')
            }
          }}
          onCartChange={(count) => {
            if (onOtsCartActiveChange) onOtsCartActiveChange(count > 0)
          }}
          hargaOtsPerMember={hargaOtsPerMember}
          hargaOtsNonMember={hargaOtsNonMember}
          hargaOtsGrup={hargaOtsGrup}
          hargaOtsGrupNonMember={hargaOtsGrupNonMember}
          hargaChekiGrupOts={hargaChekiGrupOts}
          hargaChekiGrupOtsNonMember={hargaChekiGrupOtsNonMember}
          regularChekiEnabled={regularChekiEnabled}
          wideChekiEnabled={wideChekiEnabled}
          chekiGrupEnabled={chekiGrupEnabled}
          paymentEnableCash={paymentEnableCash}
          paymentEnableQris={paymentEnableQris}
          paymentEnableTf={paymentEnableTf}
        />
        </Suspense>
      )}
      <div className="bg-[var(--surface)] border border-[var(--border)] p-1.5 md:p-2 rounded-2xl shadow-xl overflow-hidden">
        <div className="hidden md:grid grid-cols-4 gap-2">
          {[
            { id: 'all', label: 'All' },
            { id: 'ots', label: 'OTS' },
            { id: 'po', label: 'PO' },
            { id: 'special', label: 'Special' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setOrderSubTab(tab.id)}
              className={`w-full py-2.5 px-4 rounded-xl font-bold text-sm transition-colors duration-150 ${orderSubTab === tab.id
                ? 'bg-[var(--primary)] text-white shadow-md font-extrabold'
                : 'text-[var(--text-secondary)] hover:bg-[var(--surface-sub)] hover:text-[var(--text-primary)]'
                }`}
            >
              <span className="flex items-center justify-center">
                {tab.label}
              </span>
            </button>
          ))}
        </div>

        <div className="md:hidden grid grid-cols-4 gap-1">
          {[
            { id: 'all', label: 'All' },
            { id: 'ots', label: 'OTS' },
            { id: 'po', label: 'PO' },
            { id: 'special', label: 'Special' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setOrderSubTab(tab.id)}
              className={`w-full py-2 px-1.5 rounded-xl font-bold text-[13px] transition-colors duration-150 truncate ${orderSubTab === tab.id
                ? 'bg-[var(--primary)] text-white shadow-sm font-extrabold'
                : 'text-[var(--text-secondary)] hover:bg-[var(--surface-sub)] hover:text-[var(--text-primary)]'
                }`}
            >
              <span className="flex items-center justify-center truncate">
                {tab.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-[var(--surface)] border border-[var(--border)] p-4 rounded-2xl flex flex-col md:flex-row gap-3.5 items-start md:items-center text-[13px] text-[var(--text-secondary)]">
        <span className="font-bold uppercase tracking-wider text-[var(--primary-text)] shrink-0">Panduan Status:</span>
        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md text-[13px] font-bold bg-[#FFEDD5] text-[#7C2D12] border border-[#EA580C]/40 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/40">Belum Dicek</span>
            <span className="font-medium text-[var(--text-secondary)]">Order baru masuk</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md text-[13px] font-bold bg-[#E0F2FE] text-[#0C4A6E] border border-[#0284C7]/40 dark:bg-cyan-500/15 dark:text-[#00e5e5] dark:border-[#00e5e5]/40">Sudah Dicek</span>
            <span className="font-medium text-[var(--text-secondary)]">Lunas, siap diproses</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md text-[13px] font-bold bg-[#EDE9FE] text-[#4C1D95] border border-[#7C3AED]/40 dark:bg-purple-500/15 dark:text-purple-300 dark:border-purple-500/40">Tiket</span>
            <span className="font-medium text-[var(--text-secondary)]">Tiket sudah diambil</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md text-[13px] font-bold bg-[#DCFCE7] text-[#14532D] border border-[#16A34A]/40 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/40">Selesai</span>
            <span className="font-medium text-[var(--text-secondary)]">Pesanan selesai</span>
          </div>
        </div>
      </div>

      <div className="bg-[var(--surface)] p-5 rounded-2xl border border-[var(--border)] shadow-xl space-y-4">
        <div className="flex flex-wrap items-center gap-2 pb-3 border-b border-[var(--border)]">
          <span className="text-[13px] font-bold uppercase tracking-wider text-[var(--primary-text)] mr-1">Event:</span>
          {filteredDropdownEvents.map(ev => {
            const isActive = String(eventFilter) === String(ev.id)
            return (
              <button
                key={ev.id}
                type="button"
                onClick={() => setEventFilter(ev.id)}
                className={`px-3.5 py-2 rounded-xl text-[13px] font-bold transition-all border ${isActive
                  ? 'bg-[var(--primary)] text-white border-[var(--primary)] shadow-md'
                  : 'bg-[var(--surface-sub)] text-[var(--text-primary)] border-[var(--pill-border)] hover:border-[var(--primary)]/50'
                  }`}
              >
                {ev.nama} · {ev.bulan} {ev.tahun}
              </button>
            )
          })}
          <button
            type="button"
            onClick={() => setEventFilter('all')}
            className={`px-3.5 py-2 rounded-xl text-[13px] font-bold transition-all border ${eventFilter === 'all'
              ? 'bg-[var(--primary)] text-white border-[var(--primary)] shadow-md'
              : 'bg-[var(--surface-sub)] text-[var(--text-secondary)] border-[var(--pill-border)] hover:text-[var(--text-primary)]'
              }`}
          >
            {orderSubTab === 'special' ? 'Semua Event Spesial' : 'Semua Event'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            type="text"
            placeholder="Cari nama atau order number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full min-h-[44px] px-3.5 py-2.5 bg-[var(--input-bg)] border border-[var(--input-border)] text-[var(--input-text)] rounded-xl placeholder-[var(--input-placeholder)] text-sm focus:outline-none focus:border-[var(--input-focus)] focus:ring-1 focus:ring-[var(--input-focus)]/40 transition-all"
          />

          <CustomSelect
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'all', label: 'Semua Status' },
              { value: 'pending', label: 'Belum Dicek' },
              { value: 'checked', label: 'Sudah Dicek' },
              { value: 'cupon', label: 'Tiket' },
              { value: 'completed', label: 'Selesai' }
            ]}
          />

          <CustomSelect
            value={attendanceFilter}
            onChange={(e) => setAttendanceFilter(e.target.value)}
            options={[
              { value: 'all', label: 'Semua Kehadiran' },
              { value: 'hadir', label: 'Hadir (2-Shot)' },
              { value: 'tidak_hadir', label: 'Tidak Hadir (1-Shot)' }
            ]}
          />

          <CustomSelect
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            options={[
              { value: 'all', label: 'Semua Waktu' },
              { value: 'week', label: 'Minggu Ini' },
              { value: 'month', label: 'Bulan Ini' },
              { value: 'custom', label: 'Custom Range' }
            ]}
          />
        </div>

        {dateFilter === 'custom' && (
          <div className="grid grid-cols-2 gap-3 pt-1">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="px-4 py-2.5 bg-[var(--background)] border border-[var(--border)] text-[var(--text-primary)] text-sm rounded-xl focus:border-[var(--primary)]"
            />
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="px-4 py-2.5 bg-[var(--background)] border border-[var(--border)] text-[var(--text-primary)] text-sm rounded-xl focus:border-[var(--primary)]"
            />
          </div>
        )}

        <div className="flex gap-3 justify-between items-center border-t border-[var(--border)] pt-4 flex-wrap">
          {hasActiveFilter ? (
            <div className="flex items-center gap-2">
              <span className="text-[13px] font-medium text-[var(--text-secondary)]">Filter aktif:</span>
              <button
                type="button"
                onClick={handleResetFilters}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--danger)]/15 hover:bg-[var(--danger)]/25 text-[#991B1B] dark:text-[var(--danger)] border border-[var(--danger)]/35 rounded-lg text-[13px] font-bold transition-all"
              >
                <FaTimes className="text-xs" /> Reset Semua Filter
              </button>
            </div>
          ) : (
            <div />
          )}

          <div className="flex gap-3 items-center">
            <button
              onClick={() => setShowExportModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-[var(--surface-sub)] hover:bg-[var(--primary)]/15 text-[var(--text-primary)] rounded-xl transition-all text-[13px] font-bold border border-[var(--pill-border)] active:scale-95"
            >
              <FaFileExcel /> Export Data
            </button>
          </div>
        </div>
      </div>

      {memberQueueStats.length > 0 && (
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 shadow-xl space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-[15px] font-bold text-[var(--text-primary)] flex items-center gap-2">
                <FaUsers className="text-[var(--primary-text)]" />
                <span>
                  {remainingCountMode === 'cheki' ? 'Belum Selesai (Per Cheki)' : 'Belum Selesai (Per Orang)'}
                </span>
              </h4>
              <p className="text-[13px] font-medium text-[var(--text-secondary)] mt-0.5">
                Status: Sudah Dicek
              </p>
            </div>

            <div className="inline-flex p-1 rounded-xl bg-[var(--surface-track)] border border-[var(--border)] self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setRemainingCountMode('cheki')}
                className={`px-3.5 py-1.5 rounded-lg text-[13px] font-bold transition-colors ${remainingCountMode === 'cheki'
                  ? 'bg-[var(--primary)] text-white'
                  : 'text-[#3A2D24] dark:text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
              >
                Sisa Cheki
              </button>
              <button
                type="button"
                onClick={() => setRemainingCountMode('orang')}
                className={`px-3.5 py-1.5 rounded-lg text-[13px] font-bold transition-colors ${remainingCountMode === 'orang'
                  ? 'bg-[var(--primary)] text-white'
                  : 'text-[#3A2D24] dark:text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
              >
                Sisa Orang
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {memberQueueStats.map(stat => {
              const countValue = remainingCountMode === 'cheki' ? stat.chekiCount : stat.peopleCount
              const unitLabel = remainingCountMode === 'cheki' ? 'cheki' : 'orang'
              return (
                <div
                  key={stat.id}
                  className="flex items-center justify-between px-4 py-3 rounded-xl bg-[var(--surface-sub)] border border-[var(--border-sub)]"
                >
                  <span className="text-sm font-bold text-[var(--text-primary)] truncate mr-2">
                    {stat.name}
                  </span>
                  <span className={`text-sm font-bold tabular-nums shrink-0 ${countValue > 0 ? 'text-[var(--primary-text)]' : 'text-[var(--text-secondary)]'}`}>
                    {countValue > 0 ? `${countValue} ${unitLabel} lagi` : `0 ${unitLabel}`}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {orderSubTab === 'special' && (
        <RenderTable
          data={specialOrders}
          title="Special Event Orders"
          emptyMessage="Tidak ada order special event"
          loading={loading}
          updatingOrderIds={updatingOrderIds}
          onView={onViewOrder}
          onEditOTS={onEditOTS}
          onDelete={onDeleteOrder}
          onStatusChange={onStatusChange}
        />
      )}

      {(orderSubTab === 'all' || orderSubTab === 'ots') && (
        <RenderTable
          data={otsOrders}
          title="Order OTS (On The Spot)"
          emptyMessage="Tidak ada data OTS"
          loading={loading}
          updatingOrderIds={updatingOrderIds}
          onView={onViewOrder}
          onEditOTS={onEditOTS}
          onDelete={onDeleteOrder}
          onStatusChange={onStatusChange}
          action={
            <button
              onClick={handleToggleOTS}
              className={`px-4 py-2 rounded-xl font-bold transition-all flex items-center gap-2 text-xs shadow-[0_2px_10px_rgba(232,148,74,0.25)] active:scale-95 ${showInlineOTS
                ? 'bg-[var(--secondary)] hover:bg-[var(--border)] text-[var(--text-primary)]'
                : 'bg-[var(--primary)] hover:bg-[var(--primary)]/85 text-white'
                }`}
            >
              {showInlineOTS ? <><FaTimes /> Tutup Form OTS</> : <><FaPlus /> Order OTS</>}
            </button>
          }
        />
      )}

      {(orderSubTab === 'all' || orderSubTab === 'po') && (
        <>
          {attendanceFilter !== 'tidak_hadir' && (
            <RenderTable
              data={poHadirOrders}
              title="Pre-Order (Hadir / 2-Shot)"
              emptyMessage="Tidak ada data Pre-Order Hadir"
              loading={loading}
              updatingOrderIds={updatingOrderIds}
              onView={onViewOrder}
              onDelete={onDeleteOrder}
              onStatusChange={onStatusChange}
            />
          )}
          {attendanceFilter !== 'hadir' && (
            <RenderTable
              data={poTidakHadirOrders}
              title="Pre-Order (Tidak Hadir / 1-Shot)"
              emptyMessage="Tidak ada data Pre-Order Tidak Hadir"
              loading={loading}
              updatingOrderIds={updatingOrderIds}
              onView={onViewOrder}
              onDelete={onDeleteOrder}
              onStatusChange={onStatusChange}
            />
          )}
        </>
      )}

      {showExportModal && (
        <Suspense fallback={null}>
        <ExportModal
          isOpen={showExportModal}
          onClose={() => setShowExportModal(false)}
          onExport={handleTriggerExport}
          events={events}
        />
        </Suspense>
      )}

    </div>
  )
}

export default OrdersTab

