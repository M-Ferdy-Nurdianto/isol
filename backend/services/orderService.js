import { supabase } from '../config/supabase.js'

export const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const INDO_MONTH_MAP = {
  januari: 0,
  februari: 1,
  maret: 2,
  april: 3,
  mei: 4,
  juni: 5,
  juli: 6,
  agustus: 7,
  september: 8,
  oktober: 9,
  november: 10,
  desember: 11,
}

export function parseEventDayDate(eventData) {
  if (!eventData) return null
  const rawMonth = String(eventData.bulan ?? '').trim().toLowerCase()
  let monthIdx = INDO_MONTH_MAP[rawMonth]
  if (monthIdx === undefined) {
    const parsedNum = Number.parseInt(rawMonth, 10)
    monthIdx = Number.isFinite(parsedNum) && parsedNum >= 1 && parsedNum <= 12 ? parsedNum - 1 : 0
  }
  const year = Number(eventData.tahun) || new Date().getFullYear()
  const day = Number(eventData.tanggal) || 1
  return new Date(year, monthIdx, day)
}

export async function loadChekiConfigMap(keys) {
  const { data } = await supabase.from('config').select('key, value').in('key', keys)
  return new Map((data || []).map((c) => [c.key, c.value]))
}

export async function buildValidatedOrderItems({
  items,
  pricing,
  allowMerch = true,
  detectWideFromName = false,
  preserveUnknownType = false,
}) {
  let total_harga = 0
  const cleanedItems = []

  const chekiSpecMap = {
    grup: {
      enabled: pricing.chekiGrupEnabled,
      disabledError: 'Cheki Grup (Semua Member) saat ini tidak tersedia.',
      price: pricing.grupPrice,
      defaultName: () => 'Cheki Grup (Semua Member)',
      requiresMemberUuid: false,
    },
    wide: {
      enabled: pricing.wideChekiEnabled,
      disabledError: 'Wide Cheki saat ini tidak tersedia.',
      price: pricing.widePrice,
      defaultName: (id) => `Wide Cheki ${id}`,
      invalidMemberError: 'Member tidak valid untuk Wide Cheki.',
      requiresMemberUuid: true,
    },
    regular: {
      enabled: pricing.regularChekiEnabled,
      disabledError: 'Regular Cheki saat ini tidak tersedia.',
      price: pricing.regularPrice,
      defaultName: (id) => `Regular Cheki ${id}`,
      invalidMemberError: 'Member tidak valid untuk Regular Cheki.',
      requiresMemberUuid: true,
    },
  }

  for (const itm of items) {
    const legacyIsGroup = itm.member_id === 'group' || itm.member_id === 'grup'
    let type = itm.cheki_type || (legacyIsGroup ? 'grup' : 'regular')
    if (detectWideFromName && !itm.cheki_type && !legacyIsGroup && typeof itm.name === 'string' && /\bwide\b/i.test(itm.name)) {
      type = 'wide'
    }

    const qty = Math.max(1, parseInt(itm.quantity, 10) || 1)
    let pricePerUnit = 0
    let itemName = ''
    let memberIdDb = null
    let normalizedType = type

    const isMerchItem =
      allowMerch &&
      (type === 'merch' || itm.cheki_type === 'merch' || itm.item_type === 'merch' || Boolean(itm.merchandise_id))

    if (isMerchItem) {
      normalizedType = 'merch'
      pricePerUnit = Math.max(0, parseInt(itm.price, 10) || 0)
      itemName = itm.name || 'Official Merchandise'

      if (itm.merchandise_id && UUID_REGEX.test(itm.merchandise_id)) {
        const { data: merchData } = await supabase
          .from('merchandise')
          .select('id, nama, harga, stok')
          .eq('id', itm.merchandise_id)
          .maybeSingle()

        if (merchData) {
          pricePerUnit = Number(merchData.harga) || pricePerUnit
          if (!itm.name) itemName = merchData.nama
          if (merchData.stok > 0) {
            const newStok = Math.max(0, merchData.stok - qty)
            await supabase
              .from('merchandise')
              .update({ stok: newStok })
              .eq('id', merchData.id)
          }
        }
      }

      if (itm.size && !itemName.toLowerCase().includes(String(itm.size).toLowerCase())) {
        itemName = `${itemName} (${itm.size})`
      }
    } else {
      const chekiKey = type === 'grup' || legacyIsGroup ? 'grup' : type === 'wide' ? 'wide' : 'regular'
      const spec = chekiSpecMap[chekiKey]
      if (!spec.enabled) {
        return { error: spec.disabledError, status: 400 }
      }
      if (spec.requiresMemberUuid) {
        if (!UUID_REGEX.test(itm.member_id)) {
          return { error: spec.invalidMemberError, status: 400 }
        }
        memberIdDb = itm.member_id
      }
      pricePerUnit = spec.price
      itemName = itm.name || spec.defaultName(itm.member_id)
      normalizedType = preserveUnknownType ? (type === 'grup' || type === 'wide' || type === 'regular' ? type : 'regular') : chekiKey
    }

    total_harga += pricePerUnit * qty
    cleanedItems.push({
      member_id: memberIdDb,
      cheki_type: normalizedType,
      item_name: itemName,
      price: pricePerUnit,
      quantity: qty,
    })
  }

  return { total_harga, cleanedItems }
}
