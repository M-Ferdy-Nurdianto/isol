import { useState, useEffect } from 'react'
import api from '../../lib/api'
import { filterAndSortPastEvents } from '../pastEventsUtils'

let cachedHomeData = null

const MONTHS = {
  Januari: 0,
  Februari: 1,
  Maret: 2,
  April: 3,
  Mei: 4,
  Juni: 5,
  Juli: 6,
  Agustus: 7,
  September: 8,
  Oktober: 9,
  November: 10,
  Desember: 11,
}

export function useHomeData() {
  const [data, setData] = useState(() => cachedHomeData || {
    events: [],
    pastEvents: [],
    members: [],
    faqs: [],
    news: [],
    music: [],
    merch: [],
    leaderboard: [],
    config: {},
    loading: !cachedHomeData,
    error: false,
  })

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [eventsRes, faqsRes, configRes, membersRes, newsRes, musicRes, merchRes, leaderboardRes] = await Promise.allSettled([
          api.get('/events', { skipCache: true, params: { _t: Date.now() } }),
          api.get('/faqs'),
          api.get('/config', { skipCache: true, params: { _t: Date.now() } }),
          api.get('/members'),
          api.get('/news?includeDrafts=false'),
          api.get('/music'),
          api.get('/merchandise?available=true'),
          api.get('/leaderboard?period=all&member_id=all&cheki_type=all'),
        ])

        let events = []
        let pastEvents = []
        if (eventsRes.status === 'fulfilled' && eventsRes.value.data?.success) {
          const allEvents = eventsRes.value.data.data || []
          const now = new Date()
          now.setHours(0, 0, 0, 0)
          events = allEvents
            .filter(e => {
              if (e.is_past) return false
              const d = new Date(e.tahun, MONTHS[e.bulan] ?? 0, e.tanggal)
              return d >= now
            })
            .sort((a, b) => new Date(a.tahun, MONTHS[a.bulan] ?? 0, a.tanggal) - new Date(b.tahun, MONTHS[b.bulan] ?? 0, b.tanggal))
            .slice(0, 6)
          pastEvents = filterAndSortPastEvents(allEvents)
        }

        let faqs = []
        if (faqsRes.status === 'fulfilled' && faqsRes.value.data?.success) {
          faqs = faqsRes.value.data.data || []
        }

        let members = []
        if (membersRes.status === 'fulfilled' && membersRes.value.data?.success) {
          members = (membersRes.value.data.data || [])
            .filter(m => m.member_id !== 'group')
            .sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0))
        }

        let news = []
        if (newsRes.status === 'fulfilled' && newsRes.value.data?.success) {
          news = newsRes.value.data.data || []
        }

        let music = []
        if (musicRes.status === 'fulfilled' && musicRes.value.data?.success) {
          music = (musicRes.value.data.data || []).filter(item => item && item.link)
        }

        let merch = []
        if (merchRes.status === 'fulfilled' && merchRes.value.data?.success) {
          merch = (merchRes.value.data.data || []).filter(item => item && item.nama)
        }

        let leaderboard = []
        if (leaderboardRes.status === 'fulfilled' && leaderboardRes.value.data?.success) {
          const raw = leaderboardRes.value.data.data || []
          const seen = new Map()
          raw.forEach((entry) => {
            const key = (entry.name || '').trim().toUpperCase()
            if (!key) return
            const existing = seen.get(key)
            if (!existing || Number(entry.chekiCount) > Number(existing.chekiCount)) {
              seen.set(key, entry)
            }
          })
          leaderboard = Array.from(seen.values())
            .sort((a, b) => Number(b.chekiCount) - Number(a.chekiCount))
            .slice(0, 5)
        }

        let configObj = {}
        if (configRes.status === 'fulfilled' && configRes.value.data?.success) {
          const rawCfg = configRes.value.data.data || {}
          Object.keys(rawCfg).forEach(key => {
            try {
              configObj[key] = JSON.parse(rawCfg[key])
            } catch {
              configObj[key] = rawCfg[key]
            }
          })
        }

        if (Array.isArray(configObj.news_items)) {
          news = configObj.news_items
        }

        const freshData = {
          events,
          pastEvents,
          members,
          faqs,
          news,
          music,
          merch,
          leaderboard,
          config: configObj,
          loading: false,
          error: false,
        }
        cachedHomeData = freshData
        setData(freshData)
      } catch (err) {
        console.error('useHomeData fetchAll error:', err)
        setData(prev => ({ ...prev, loading: false, error: true }))
      }
    }

    fetchAll()
  }, [])

  return data
}
