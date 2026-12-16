import React from 'react'
import { FaEye, FaEdit, FaTrash, FaImage, FaSpinner } from 'react-icons/fa'
import CustomSelect from './CustomSelect'

const OrderCard = ({ order, isUpdating, onView, onEditOTS, onDelete, onStatusChange }) => {
  const isSpecial = order.events?.type === 'special' || !!order.events?.theme_color
  const themeColor = isSpecial ? (order.events?.theme_color || '#A855F7') : null

  const borderStyle = themeColor
    ? { borderLeftColor: themeColor, borderLeftWidth: '3px' }
    : {}

  const contactLine = order.instagram && order.instagram.trim() && order.instagram !== '-'
    ? `IG: ${order.instagram}`
    : order.whatsapp && order.whatsapp.trim() && order.whatsapp !== '-'
      ? `WA: ${order.whatsapp}`
      : null

  const paymentMethod = order.payment_proof_url?.startsWith('data:') || order.payment_proof_url?.startsWith('http')
    ? 'Cash'
    : (order.payment_proof_url || 'Cash')
  const paymentLabel = paymentMethod === 'QR' ? 'QRIS' : paymentMethod
  const otsSourceLabel = order.created_by === 'customer' ? 'OTS - User' : 'OTS - Admin'

  const formattedDate = new Date(order.created_at).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })

  return (
    <div
      className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl overflow-hidden shadow-lg"
      style={borderStyle}
    >
      <div className="px-3.5 pt-3.5 pb-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            {isSpecial && (
              <span
                className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md border"
                style={{ color: themeColor, borderColor: themeColor, background: `${themeColor}15` }}
              >
                Special
              </span>
            )}
            {order.is_merch && (
              <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md border border-[var(--primary)]/40 text-[var(--primary-text)] bg-[var(--primary)]/10">
                Merch
              </span>
            )}
          </div>

          <div className="shrink-0 flex items-center gap-1.5">
            {order.is_ots ? (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[var(--background)] text-[var(--text-secondary)] border border-[var(--border)] whitespace-nowrap">
                {otsSourceLabel} • {paymentLabel}
              </span>
            ) : order.payment_proof_url ? (
              <a
                href={order.payment_proof_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[10px] text-[var(--primary-text)] bg-[var(--background)] border border-[var(--border)] px-2 py-0.5 rounded-md font-bold active:scale-95 transition"
              >
                <FaImage className="text-[9px]" /> Bukti
              </a>
            ) : null}
          </div>
        </div>

        <div className="flex items-baseline justify-between gap-3 mt-1.5">
          <div className="text-[15px] font-bold text-[var(--text-primary)] truncate">
            {order.nama_lengkap}
          </div>
          <div className="text-[15px] font-bold text-[var(--primary-text)] shrink-0 tabular-nums">
            Rp {order.total_harga?.toLocaleString('id-ID')}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 mt-1 text-[13px] font-medium text-[var(--text-secondary)]">
          <span className="truncate">{contactLine || formattedDate}</span>
          {contactLine && <span className="shrink-0 tabular-nums">{formattedDate}</span>}
        </div>
      </div>

      <div className="px-3.5 py-3 border-t border-[var(--border)] bg-[var(--surface-sub)]/60">
        <div className="space-y-1.5">
          {order.order_items?.length > 0
            ? order.order_items.map((item, idx) => (
              <div key={idx} className="text-[14px] leading-relaxed flex items-baseline justify-between gap-3">
                <span className="text-[var(--text-primary)] font-medium">
                  {item.item_name}
                </span>
                <span className="font-mono text-[14px] font-bold text-[var(--text-primary)] shrink-0 tabular-nums">
                  ×{item.quantity}
                </span>
              </div>
            ))
            : <span className="text-[var(--text-secondary)] text-[13px]">Tidak ada item</span>
          }
        </div>
        {order.catatan && (
          <div className="mt-2.5 bg-[#FEF0C7] border-[1.5px] border-[#D97706] border-l-[3px] text-[#3B2104] dark:bg-amber-500/20 dark:border-amber-500/50 dark:text-amber-100 rounded-lg px-3 py-1.5">
            <span className="text-[13px] font-semibold leading-snug block">{order.catatan}</span>
          </div>
        )}
      </div>

      <div className="px-3.5 py-2.5 border-t border-[var(--border)] bg-[var(--surface-sub)] flex items-center gap-2">
        <div className="flex-1 min-w-0">
          <CustomSelect
            value={order.status === 'paid' || order.status === 'approved' ? 'checked' : order.status}
            onChange={(e) => onStatusChange(order.id, e.target.value)}
            loading={isUpdating}
            variant="status"
            options={[
              { value: 'pending', label: 'Belum Dicek' },
              { value: 'checked', label: 'Sudah Dicek' },
              { value: 'cupon', label: 'Tiket' },
              { value: 'completed', label: 'Selesai' },
            ]}
          />
        </div>
        {order.is_ots ? (
          <button
            type="button"
            onClick={() => (onEditOTS ? onEditOTS(order) : onView(order))}
            className="min-h-[36px] px-3 flex items-center justify-center gap-1.5 rounded-xl bg-[var(--surface)] hover:bg-[var(--primary)]/15 text-[var(--text-primary)] hover:text-[var(--primary-text)] transition-colors border border-[var(--border)] text-[13px] font-bold active:scale-95 shrink-0"
            title="Edit Order OTS"
          >
            <FaEdit className="text-sm" />
            <span>Edit</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onView(order)}
            className="min-h-[36px] px-3 flex items-center justify-center gap-1.5 rounded-xl bg-[var(--surface)] hover:bg-[var(--primary)]/15 text-[var(--text-primary)] hover:text-[var(--primary-text)] transition-colors border border-[var(--border)] text-[13px] font-bold active:scale-95 shrink-0"
            title="Detail Order"
          >
            <FaEye className="text-sm" />
            <span>Detail</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => onDelete(order.id)}
          className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-xl bg-[var(--danger)]/10 hover:bg-[var(--danger)]/20 text-[#991B1B] dark:text-[var(--danger)] transition-colors border border-[var(--danger)]/30 active:scale-95 shrink-0"
          title="Hapus Order"
        >
          <FaTrash className="text-sm" />
        </button>
      </div>
    </div>
  )
}

const RenderTable = ({ data, title, icon, emptyMessage, action, loading, updatingOrderIds, onView, onEditOTS, onDelete, onStatusChange }) => {
  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl shadow-xl overflow-hidden mb-6">
      <div className="md:hidden px-3.5 py-3 border-b border-[var(--border)] flex items-center justify-between gap-2 bg-[var(--surface-sub)]">
        <div className="flex items-center gap-2 min-w-0">
          <h3 className="text-[15px] font-bold text-[var(--text-primary)] truncate">
            {title}
          </h3>
          <span className="text-[13px] font-bold px-2.5 py-0.5 rounded-full bg-[var(--primary)]/15 text-[var(--primary-text)] border border-[var(--primary)]/30 shrink-0 tabular-nums">
            {data.length}
          </span>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>

      <div className="hidden md:flex p-5 border-b border-[var(--border)] flex-wrap items-center justify-between gap-3 bg-[var(--surface-sub)]">
        <div className="flex items-center gap-2.5 min-w-0">
          <h3 className="text-lg font-bold text-[var(--text-primary)] truncate">
            {title}
          </h3>
          <span className="text-[13px] font-bold px-2.5 py-0.5 rounded-full bg-[var(--primary)]/12 text-[var(--primary-text)] border border-[var(--primary)]/35 shrink-0 tabular-nums">
            {data.length} items
          </span>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>

      {loading && data && data.length > 0 && (
        <div className="h-0.5 w-full bg-[var(--border)] overflow-hidden">
          <div className="h-full bg-[var(--primary)] animate-pulse w-full" />
        </div>
      )}

      <div className="md:hidden">
        {loading && (!data || data.length === 0) ? (
          <div className="flex flex-col items-center justify-center py-14 gap-3">
            <FaSpinner className="animate-spin text-3xl text-[var(--primary-text)]" />
            <p className="text-xs text-[var(--text-secondary)]">Memuat data order...</p>
          </div>
        ) : !data || data.length === 0 ? (
          <div className="py-14 text-center text-[var(--text-secondary)] text-sm px-4">
            {emptyMessage}
          </div>
        ) : (
          <div className="p-3 space-y-3">
            {data.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                isUpdating={updatingOrderIds?.has(order.id)}
                onView={onView}
                onEditOTS={onEditOTS}
                onDelete={onDelete}
                onStatusChange={onStatusChange}
              />
            ))}
          </div>
        )}
      </div>

      <div className="hidden md:block overflow-x-auto custom-scrollbar">
        <table className="w-full min-w-[1040px] text-left border-collapse">
          <thead className="bg-[var(--surface-sub)] text-[var(--text-secondary)] uppercase text-[13px] font-bold tracking-wider border-b border-[var(--border)]">
            <tr>
              <th className="px-4 py-3.5">Tanggal</th>
              <th className="px-4 py-3.5">Nama</th>
              <th className="px-4 py-3.5">Items</th>
              <th className="px-4 py-3.5">Bukti Bayar</th>
              <th className="px-4 py-3.5">Total</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DDD3C5] dark:divide-[var(--border)] text-[14px] text-[var(--text-secondary)]">
            {loading && (!data || data.length === 0) ? (
              <tr>
                <td colSpan="7" className="text-center py-12">
                  <FaSpinner className="animate-spin text-3xl text-[var(--primary-text)] mx-auto mb-2" />
                  <p className="text-xs text-[var(--text-secondary)]">Memuat data order...</p>
                </td>
              </tr>
            ) : !data || data.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center py-12 text-[var(--text-secondary)] text-sm">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((order) => {
                const isSpecial = order.events?.type === 'special' || !!order.events?.theme_color
                const themeColor = isSpecial ? (order.events?.theme_color || '#A855F7') : null

                const paymentMethod = order.payment_proof_url?.startsWith('data:') || order.payment_proof_url?.startsWith('http')
                  ? 'Cash'
                  : (order.payment_proof_url || 'Cash')
                const otsSrcBadge = order.is_ots
                  ? { label: order.created_by === 'customer' ? 'OTS - User' : 'OTS - Admin', cls: 'bg-[var(--background)] text-[var(--text-secondary)] border-[var(--border)]' }
                  : null
                const otsPayBadge = order.is_ots
                  ? { label: paymentMethod === 'QR' ? 'QRIS' : paymentMethod, cls: 'bg-[var(--background)] text-[var(--text-secondary)] border-[var(--border)]' }
                  : null

                return (
                  <tr
                    key={order.id}
                    className="odd:bg-[#FAF8F4] even:bg-[#F3EEE5] hover:bg-[#ECE4D7] dark:odd:bg-transparent dark:even:bg-transparent dark:hover:bg-[var(--primary)]/5 transition-colors duration-150"
                    style={themeColor ? { borderLeft: `4px solid ${themeColor}` } : {}}
                  >
                    <td className="px-4 py-3.5 text-[13px] text-[var(--text-secondary)] font-medium whitespace-nowrap tabular-nums">
                      {new Date(order.created_at).toLocaleDateString('id-ID', {
                        day: '2-digit', month: 'short', year: 'numeric'
                      })}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="text-[15px] font-semibold text-[var(--text-primary)]">{order.nama_lengkap}</div>
                      <div className="text-[13px] text-[var(--text-secondary)] font-medium mt-0.5">
                        {order.instagram && order.instagram.trim() && order.instagram !== '-'
                          ? `IG: ${order.instagram}`
                          : order.whatsapp && order.whatsapp.trim() && order.whatsapp !== '-'
                            ? `WA: ${order.whatsapp}`
                            : ''}
                      </div>
                      {(otsSrcBadge || isSpecial || order.is_merch) && (
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          {otsSrcBadge && (
                            <span className={`text-[12.5px] font-semibold px-2.5 py-0.5 rounded-lg border ${otsSrcBadge.cls}`}>
                              {otsSrcBadge.label}
                            </span>
                          )}
                          {isSpecial && (
                            <span className="text-[12px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border" style={{ color: themeColor, borderColor: themeColor }}>
                              Special
                            </span>
                          )}
                          {order.is_merch && (
                            <span className="text-[12px] font-bold uppercase tracking-wider text-[var(--primary-text)] px-2 py-0.5 rounded-md border border-[var(--primary)]/40">
                              Merch
                            </span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="space-y-1.5">
                        {order.order_items?.map((item, idx) => (
                          <div key={idx} className="text-[14px] leading-relaxed text-[var(--text-primary)]">
                            <span className="font-medium">{item.item_name}</span>
                            <span className="text-[var(--text-primary)] font-bold ml-1.5 tabular-nums">x{item.quantity}</span>
                          </div>
                        )) || <span className="text-[var(--text-secondary)] text-[13px]">No items</span>}
                        {order.catatan && (
                          <div className="mt-2 inline-block text-[13px] font-semibold text-[#3B2104] bg-[#FEF0C7] border-[1.5px] border-[#D97706] border-l-[3px] dark:bg-amber-500/20 dark:border-amber-500/50 dark:text-amber-100 rounded-md px-3 py-1.5 max-w-xs sm:max-w-sm whitespace-normal break-words [overflow-wrap:anywhere] leading-snug">
                            {order.catatan}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      {!order.is_ots && order.payment_proof_url ? (
                        <a
                          href={order.payment_proof_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[13px] text-[var(--primary-text)] hover:underline bg-[var(--surface-sub)] px-3 py-1.5 rounded-lg border border-[var(--border)] font-semibold transition-colors whitespace-nowrap"
                          title="Lihat Bukti Pembayaran"
                        >
                          <FaImage /> Payment
                        </a>
                      ) : order.is_ots ? (
                        <div className="flex flex-col gap-1 items-start">
                          {otsPayBadge && (
                            <span className={`text-[13px] font-semibold px-2.5 py-1 rounded-lg border ${otsPayBadge.cls}`}>
                              {otsPayBadge.label}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-[var(--text-secondary)] text-[13px]">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-[var(--primary-text)] text-[15px] whitespace-nowrap tabular-nums">
                      Rp {order.total_harga?.toLocaleString('id-ID')}
                    </td>
                    <td className="px-4 py-3.5">
                      <CustomSelect
                        value={order.status === 'paid' || order.status === 'approved' ? 'checked' : order.status}
                        onChange={(e) => onStatusChange(order.id, e.target.value)}
                        loading={updatingOrderIds?.has(order.id)}
                        variant="status"
                        options={[
                          { value: 'pending', label: 'Belum Dicek' },
                          { value: 'checked', label: 'Sudah Dicek' },
                          { value: 'cupon', label: 'Tiket' },
                          { value: 'completed', label: 'Selesai' },
                        ]}
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-center gap-1.5">
                        {order.is_ots ? (
                          <button
                            onClick={() => (onEditOTS ? onEditOTS(order) : onView(order))}
                            className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center text-[#3A2D24] dark:text-[var(--text-secondary)] hover:text-[#9A4310] dark:hover:text-[var(--primary-text)] p-2 rounded-lg hover:bg-[var(--primary)]/12 transition-colors"
                            title="Edit Order OTS"
                          >
                            <FaEdit className="text-base" />
                          </button>
                        ) : (
                          <button
                            onClick={() => onView(order)}
                            className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center text-[#3A2D24] dark:text-[var(--text-secondary)] hover:text-[#9A4310] dark:hover:text-[var(--primary-text)] p-2 rounded-lg hover:bg-[var(--primary)]/12 transition-colors"
                            title="Detail Order"
                          >
                            <FaEye className="text-base" />
                          </button>
                        )}
                        <button
                          onClick={() => onDelete(order.id)}
                          className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center text-[#991B1B] dark:text-[var(--danger)] p-2 rounded-lg hover:bg-[var(--danger)]/15 transition-colors"
                          title="Hapus Order"
                        >
                          <FaTrash className="text-base" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default RenderTable
