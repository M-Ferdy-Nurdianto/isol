import { useEffect, useState } from 'react'
import api from '../../lib/api'
import { getEventDateValue } from '../pastEventsUtils'

export const INDO_MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
]

export const EN_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

export function getEventDateParts(event) {
  if (!event) return null
  let mIdx = INDO_MONTHS.indexOf(event.bulan)
  if (mIdx === -1) {
    const raw = String(event.bulan ?? '').trim().toLowerCase()
    mIdx = INDO_MONTHS.findIndex((m) => m.toLowerCase() === raw)
    if (mIdx === -1) {
      const parsed = parseInt(raw, 10)
      mIdx = !Number.isNaN(parsed) && parsed >= 1 && parsed <= 12 ? parsed - 1 : 0
    }
  }
  const year = Number(event.tahun) || new Date().getFullYear()
  const day = Number(event.tanggal) || 1
  return {
    year,
    monthIndex: mIdx,
    key: `${year}-${String(mIdx + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
  }
}

let cachedShopData = null

export function hasShopCache() {
  return Boolean(cachedShopData)
}

export function useShopData() {
  const [events, setEvents] = useState(() => cachedShopData?.events || [])
  const [members, setMembers] = useState(() => cachedShopData?.members || [])
  const [config, setConfig] = useState(() => cachedShopData?.config || null)
  const [merchandise, setMerchandise] = useState(() => cachedShopData?.merchandise || [])
  const [loading, setLoading] = useState(() => !cachedShopData)
  const [defaultEvent, setDefaultEvent] = useState(() => {
    const list = cachedShopData?.events || []
    const sorted = [...list].filter((e) => e?.is_past !== true).sort((a, b) => getEventDateValue(a) - getEventDateValue(b))
    return sorted[0] || list[0] || null
  })

  useEffect(() => {
    let mounted = true
    const fetchData = async () => {
      try {
        const [eventsRes, membersRes, configRes, merchRes] = await Promise.allSettled([
          api.get('/events', { skipCache: true, params: { _t: Date.now() } }),
          api.get('/members'),
          api.get('/config'),
          api.get('/merchandise'),
        ])
        if (!mounted) return

        const fetchedEvents =
          eventsRes.status === 'fulfilled' && eventsRes.value.data?.success
            ? eventsRes.value.data.data || []
            : []

        let fetchedMembers = []
        let groupObj = null
        if (membersRes.status === 'fulfilled' && membersRes.value.data?.success) {
          const rawMembers = membersRes.value.data.data || []
          groupObj = rawMembers.find((m) => m.member_id === 'group') || null
          fetchedMembers = rawMembers.filter((m) => m.member_id !== 'group')
        }

        const baseConfig =
          configRes.status === 'fulfilled' && configRes.value.data?.success
            ? configRes.value.data.data || {}
            : {}
        const nextConfig = groupObj ? { ...baseConfig, _groupMember: groupObj } : baseConfig

        const fetchedMerch =
          merchRes.status === 'fulfilled' && merchRes.value.data?.success
            ? merchRes.value.data.data || []
            : []

        const sortedUpcoming = [...fetchedEvents]
          .filter((e) => e?.is_past !== true)
          .sort((a, b) => getEventDateValue(a) - getEventDateValue(b))

        const pickedDefault = sortedUpcoming[0] || fetchedEvents[0] || null

        setEvents(fetchedEvents)
        setMembers(fetchedMembers)
        setConfig(nextConfig)
        setMerchandise(fetchedMerch)
        setDefaultEvent(pickedDefault)

        cachedShopData = {
          events: fetchedEvents,
          members: fetchedMembers,
          config: nextConfig,
          merchandise: fetchedMerch,
        }
      } catch (err) {
        console.error('Error fetching shop data:', err)
      } finally {
        if (mounted) setLoading(false)
      }
    }

    fetchData()
    return () => {
      mounted = false
    }
  }, [])

  return {
    events,
    members,
    config,
    merchandise,
    loading,
    defaultEvent,
  }
}
