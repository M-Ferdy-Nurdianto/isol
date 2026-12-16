import { useState, useEffect, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import {
  FaCalendarAlt,
  FaChevronLeft,
  FaChevronRight,
  FaMapMarkerAlt,
  FaClock,
  FaCamera,
  FaTicketAlt,
  FaUsers,
  FaStar,
  FaArrowRight,
  FaCheckCircle,
  FaUserCheck,
  FaInfoCircle,
  FaBox,
  FaWhatsapp,
  FaTimes,
  FaShoppingBag,
  FaMinus,
  FaPlus,
  FaCopy,
  FaUpload,
  FaQrcode,
  FaArrowLeft,
  FaCheck,
  FaTruck,
  FaStore,
  FaRulerCombined
} from 'react-icons/fa'
import { kohiToast } from '../../components/ui/KohiToast'

import DesktopFooter from '../../components/home-v2/DesktopFooter'
import FooterWithConfig from '../../components/home-v2/FooterWithConfig'
import Price from '../../components/ui/Price'
import FanOrderHistoryModal from '../../components/auth/FanOrderHistoryModal'
import SizeChartModal from '../../components/ui/SizeChartModal'
import EventGalleryModal from '../../components/common/EventGalleryModal'
import { LinenArchBackdrop } from '../../components/home/SectionBackdrops'
import {
  filterAndSortPastEvents,
  formatShortEventDate,
  getEventDateValue,
  getEventGalleryPhotos,
} from '../../shared/pastEventsUtils'
import { getMemberVisual } from '../../shared/memberFlavors'
import { useFanAuth } from '../../context/FanAuthContext'
import { useMerchCart } from '../../context/MerchCartContext'
import { useHideBottomNav } from '../../context/UIContext'
import api from '../../lib/api'
import { getAssetPath } from '../../lib/pathUtils'
import ImageUploadDropzone from '../../components/ui/ImageUploadDropzone'

const INDO_MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
]

const EN_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]

const CALENDAR_DAYS = [
  { id: 'Min', en: 'Sun' },
  { id: 'Sen', en: 'Mon' },
  { id: 'Sel', en: 'Tue' },
  { id: 'Rab', en: 'Wed' },
  { id: 'Kam', en: 'Thu' },
  { id: 'Jum', en: 'Fri' },
  { id: 'Sab', en: 'Sat' },
]

function getEventDateParts(event) {
  if (!event) return null
  let mIdx = INDO_MONTHS.indexOf(event.bulan)
  if (mIdx === -1) {
    const parsed = parseInt(event.bulan, 10)
    mIdx = !isNaN(parsed) && parsed >= 1 && parsed <= 12 ? parsed - 1 : 0
  }
  const year = Number(event.tahun) || new Date().getFullYear()
  const day = Number(event.tanggal) || 1
  return {
    year,
    monthIndex: mIdx,
    key: `${year}-${String(mIdx + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
  }
}

const EVENT_CARD_THEMES = {
  selected: {
    card: 'border-[#18120E]/25 bg-[#E58A3C]',
    badge: 'bg-[#18120E] text-[#E8944A]',
    badgeText: 'Dipilih · Tickets Open',
    specialBadge: 'bg-[#18120E] text-[#F5E6D3]',
    specialIcon: 'text-[#E8944A]',
    title: 'text-[#18120E]',
    desc: 'text-[#2B1F18]',
    btn: 'bg-[#18120E] text-[#FDFBF8] hover:bg-[#2A201A] hover:text-[#FDFBF8] focus-visible:text-[#FDFBF8] active:bg-[#2A201A] active:text-[#FDFBF8]',
    divider: 'border-[#18120E]/20',
    infoBox: 'border-[#18120E]/[0.22] bg-[#18120E]/[0.12]',
    iconBox: 'bg-[#18120E] text-[#E8944A]',
    infoLabel: 'text-[#2B1F18]',
    infoValue: 'text-[#18120E]',
  },
  upcoming: {
    card: 'border-[var(--border-card)] bg-[var(--bg-surface)] hover:border-[var(--accent-action)]',
    badge: 'border border-[var(--border-card)] bg-[var(--bg-surface-alt)] text-[var(--accent-text)]',
    badgeText: 'Tickets Open',
    specialBadge: 'border border-[var(--border-card)] bg-[var(--bg-surface-alt)] text-[var(--text-primary)]',
    specialIcon: 'text-[var(--accent-text)]',
    title: 'text-[var(--text-primary)]',
    desc: 'text-[var(--text-secondary)]',
    btn: 'bg-[var(--accent-action)] text-[var(--on-primary)] hover:opacity-90 hover:text-[var(--on-primary)] focus-visible:text-[var(--on-primary)] active:text-[var(--on-primary)]',
    divider: 'border-[var(--border-subtle)]',
    infoBox: 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]',
    iconBox: 'border border-[var(--border-card)] bg-[var(--bg-surface)] text-[var(--accent-text)]',
    infoLabel: 'text-[var(--text-muted)]',
    infoValue: 'text-[var(--text-primary)]',
  },
}

function UpcomingEventCard({ event, isSelected, onSelect, onBook }) {
  const theme = isSelected ? EVENT_CARD_THEMES.selected : EVENT_CARD_THEMES.upcoming
  const timeText = event.cheki_time || event.event_time || '15:00 - 18:00 WIB'
  const infoItems = [
    { icon: FaCalendarAlt, label: 'Tanggal', value: formatShortEventDate(event) },
    { icon: FaClock, label: 'Waktu', value: timeText },
    { icon: FaMapMarkerAlt, label: 'Lokasi', value: event.lokasi || 'Venue TBA', isLocation: true },
  ]

  return (
    <article
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      onClick={() => onSelect(event)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect(event)
        }
      }}
      style={isSelected ? { outlineColor: '#18120E' } : undefined}
      className={`flex cursor-pointer flex-col justify-between overflow-hidden rounded-[6px] border p-5 transition-colors sm:p-6 ${theme.card}`}
    >
      <div className="flex flex-col justify-between gap-4 pb-4 md:flex-row md:items-center md:gap-6">
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-[2px] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.1em] ${theme.badge}`}>
              {theme.badgeText}
            </span>
            {event.is_special ? (
              <span className={`inline-flex items-center gap-1.5 rounded-[2px] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.1em] ${theme.specialBadge}`}>
                <FaStar size={10} className={theme.specialIcon} aria-hidden="true" /> Special Stage
              </span>
            ) : null}
          </div>

          <h3
            className={`ks-zine-display max-w-3xl ${theme.title}`}
            style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.4rem)', lineHeight: 0.96 }}
          >
            {event.nama}
          </h3>

          <p className={`line-clamp-2 max-w-2xl text-xs font-medium leading-relaxed sm:text-sm ${theme.desc}`}>
            {event.deskripsi ||
              event.description ||
              'Panggung pertunjukan dan sesi interaktif 2-Shot Cheki bersama member Kohi Sekai.'}
          </p>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onBook(event)
          }}
          style={isSelected ? { outlineColor: '#18120E' } : undefined}
          className={`inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2.5 rounded-[4px] px-6 text-xs font-bold uppercase tracking-[0.08em] transition-colors md:w-auto md:min-w-[200px] ${theme.btn}`}
        >
          <span className="bg-transparent text-current">Pesan Tiket</span>
          <FaArrowRight size={12} className="shrink-0 text-current" aria-hidden="true" />
        </button>
      </div>

      <div className={`grid grid-cols-1 items-stretch gap-2.5 border-t pt-4 sm:grid-cols-3 sm:gap-3 md:grid-cols-[1fr_1fr_1.45fr] ${theme.divider}`}>
        {infoItems.map(({ icon: Icon, label, value, isLocation }) => (
          <div
            key={label}
            className={`flex h-full min-w-0 items-center gap-3 rounded-[4px] border px-3 py-2.5 ${theme.infoBox}`}
          >
            <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] ${theme.iconBox}`}>
              <Icon className="text-xs sm:text-sm" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <p className={`text-[10px] font-bold uppercase tracking-[0.1em] ${theme.infoLabel}`}>
                {label}
              </p>
              <p
                className={`mt-0.5 break-words text-xs font-bold tabular-nums sm:text-sm ${theme.infoValue} ${
                  isLocation ? 'line-clamp-2 leading-snug' : ''
                }`}
              >
                {value}
              </p>
            </div>
          </div>
        ))}
      </div>
    </article>
  )
}

const DEFAULT_OFFICIAL_MERCH = [
  {
    id: 'merch-jersey-01',
    nama: 'Official Jersey Kohi Sekai 2026 - Coffee Edition',
    deskripsi: 'Jersey dry-fit eksklusif edisi 2026 dengan nomor punggung dan corak khas Kohi Sekai. Bahan adem, ringan, dan nyaman dipakai saat live show.',
    harga: 210000,
    stok: 35,
    available: true,
    sizes: ['S', 'M', 'L', 'XL', 'XXL', '3XL'],
    kategori: 'baju',
    gambar_url: '/images/merch/jersey.webp'
  },
  {
    id: 'merch-tshirt-01',
    nama: 'Kohi Sekai Official T-Shirt - Coffee Sekai Vol. 1',
    deskripsi: 'Kaos katun combed 24s premium bertema Kohi Sekai dengan sablon plastisol halus tahan lama. Nyaman dipakai nonton live maupun daily outfit.',
    harga: 175000,
    stok: 40,
    available: true,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    kategori: 'baju',
    gambar_url: '/images/merch/tshirt.webp'
  },
  {
    id: 'merch-lanyard-01',
    nama: 'Official Member Lanyard & PVC Card Case',
    deskripsi: 'Tali lanyard tebal 2cm dengan stopper kokoh, pengait kuat, dan holder kartu transparan berlogo Kohi Sekai. Cocok untuk tiket dan ID card konser.',
    harga: 45000,
    stok: 60,
    available: true,
    sizes: ['Standard'],
    kategori: 'aksesoris',
    gambar_url: '/images/merch/lanyard.webp'
  },
  {
    id: 'merch-ganci-01',
    nama: 'Gantungan Kunci Akrilik 2-Sisi (Ganci Idol)',
    deskripsi: 'Gantungan kunci akrilik tebal 4mm dua sisi dengan klip gantungan bintang. Desain chibi imut dan logo resmi Kohi Sekai.',
    harga: 30000,
    stok: 80,
    available: true,
    sizes: ['Standard'],
    kategori: 'aksesoris',
    gambar_url: '/images/merch/ganci.webp'
  },
  {
    id: 'merch-totebag-01',
    nama: 'Official Canvas Totebag - Coffee Edition',
    deskripsi: 'Totebag bahan canvas premium tebal dilengkapi resleting utama dan saku dalam. Muat lightstick, binder photocard, dan merchandise favoritmu.',
    harga: 85000,
    stok: 45,
    available: true,
    sizes: ['All Size'],
    kategori: 'aksesoris',
    gambar_url: '/images/merch/totebag.webp'
  },
  {
    id: 'merch-lightstick-01',
    nama: 'Official Lightstick - Neon Glow Stick 15 Colors',
    deskripsi: 'Lightstick resmi Kohi Sekai dengan 15 pilihan warna cerah dan tali lanyard eksklusif. Siap temani momen seru chant idol di setiap event!',
    harga: 150000,
    stok: 35,
    available: true,
    sizes: ['Standard'],
    kategori: 'aksesoris',
    gambar_url: '/images/merch/lightstick.webp'
  },
  {
    id: 'merch-photocard-01',
    nama: 'Exclusive Photocard Pack Vol. 1 (5 Cards)',
    deskripsi: 'Set photocard holographic eksklusif isi 5 kartu menampilkan seluruh member idol Kohi Sekai lengkap dengan printed signature khusus.',
    harga: 50000,
    stok: 70,
    available: true,
    sizes: ['1 Pack (5 Cards)'],
    kategori: 'aksesoris',
    gambar_url: '/images/merch/photocard.webp'
  },
  {
    id: 'merch-acrylic-01',
    nama: 'Kohi Sekai Idol Acrylic Standee',
    deskripsi: 'Standee akrilik premium tebal 3mm tinggi 12cm dengan cetakan UV jernih dan base stand berlogo Kohi Sekai.',
    harga: 65000,
    stok: 50,
    available: true,
    sizes: ['Standard'],
    kategori: 'aksesoris',
    gambar_url: '/images/merch/standee.webp'
  }
]

let cachedShopData = null

const KSShopPage = () => {
  const navigate = useNavigate()
  const { fanUser, isLoggedIn, openAuthModal } = useFanAuth()
  const { addToCart, openCart, totalItems, totalPrice } = useMerchCart()

  const [events, setEvents] = useState(() => cachedShopData?.events || [])
  const [members, setMembers] = useState(() => cachedShopData?.members || [])
  const [config, setConfig] = useState(() => cachedShopData?.config || null)
  const [merchandise, setMerchandise] = useState(() => cachedShopData?.merchandise || [])
  const [selectedMerch, setSelectedMerch] = useState(null)
  const [selectedSize, setSelectedSize] = useState('')
  const [loading, setLoading] = useState(() => !cachedShopData)
  const [activeShopTab, setActiveShopTab] = useState('cheki')
  const [merchCategoryFilter, setMerchCategoryFilter] = useState('all')
  const [showSizeChart, setShowSizeChart] = useState(false)

  const [merchQty, setMerchQty] = useState(1)

  useHideBottomNav(Boolean(selectedMerch))

  const today = useMemo(() => new Date(), [])
  const [currentYear, setCurrentYear] = useState(today.getFullYear())
  const [currentMonthIndex, setCurrentMonthIndex] = useState(today.getMonth())
  const [selectedDateKey, setSelectedDateKey] = useState(null)
  const [selectedEventId, setSelectedEventId] = useState(null)

  const handleSwitchTab = (tab) => {
    setActiveShopTab(tab)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const handleScrollToCalendar = () => {
    kohiToast.info('Silakan pilih tanggal & event pada kalender di bawah untuk memesan tiket cheki.')
    const el = document.getElementById('monthly-calendar') || document.getElementById('event-detail')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  const handleBookCurrentEvent = (type = 'member', member = null, targetEvent = currentEvent) => {
    if (!targetEvent) {
      handleScrollToCalendar()
      return
    }

    const executeCheckout = () => {
      let priceId = null
      let priceVal = null

      if (type === 'group' && groupChekiPriceObj) {
        priceId = groupChekiPriceObj.id
        priceVal = groupChekiPriceObj.price
      } else if (type === 'member' && member) {
        const memPrice = getMemberChekiPrice(member)
        if (memPrice) {
          priceId = memPrice.id
          priceVal = memPrice.price
        }
      }

      const params = {
        type,
        ...(member ? { memberId: member.id || member.member_id, memberName: member.nama_panggung } : {}),
        ...(priceId ? { priceId } : {}),
        ...(priceVal ? { price: priceVal } : {})
      }

      const query = new URLSearchParams(params).toString()
      navigate(`/checkout?eventId=${targetEvent.id}&${query}`)
    }

    if (!isLoggedIn) {
      openAuthModal(() => {
        executeCheckout()
      })
    } else {
      executeCheckout()
    }
  }

useEffect(() => {
    const fetchData = async () => {
      try {
        const [eventsRes, membersRes, configRes, merchRes] = await Promise.allSettled([
          api.get('/events', { skipCache: true, params: { _t: Date.now() } }),
          api.get('/members'),
          api.get('/config'),
          api.get('/merchandise'),
        ])

        let fetchedEvents = []
        if (eventsRes.status === 'fulfilled' && eventsRes.value.data?.success) {
          fetchedEvents = eventsRes.value.data.data || []
        }

        let fetchedMembers = []
        let groupObj = null
        if (membersRes.status === 'fulfilled' && membersRes.value.data?.success) {
          const rawMembers = membersRes.value.data.data || []
          groupObj = rawMembers.find(m => m.member_id === 'group')
          fetchedMembers = rawMembers.filter(m => m.member_id !== 'group')
        }

        if (configRes.status === 'fulfilled' && configRes.value.data?.success) {
          setConfig(configRes.value.data.data)
        }

        let fetchedMerch = []
        if (merchRes.status === 'fulfilled' && merchRes.value.data?.success) {
          fetchedMerch = merchRes.value.data.data || []
        }
        setMerchandise(fetchedMerch)

        setEvents(fetchedEvents)
        setMembers(fetchedMembers)
        if (groupObj) setConfig(prev => ({ ...prev, _groupMember: groupObj }))

        const sortedUpcoming = [...fetchedEvents]
          .filter(e => e.is_past !== true)
          .sort((a, b) => getEventDateValue(a) - getEventDateValue(b))

        const defaultEvent = sortedUpcoming[0] || fetchedEvents[0]
        if (defaultEvent) {
          const parts = getEventDateParts(defaultEvent)
          if (parts) {
            setCurrentYear(parts.year)
            setCurrentMonthIndex(parts.monthIndex)
            setSelectedDateKey(parts.key)
          }
          setSelectedEventId(defaultEvent.id)
        }
        cachedShopData = {
          events: fetchedEvents,
          members: fetchedMembers,
          config: configRes.status === 'fulfilled' && configRes.value.data?.success ? configRes.value.data.data : null,
          merchandise: fetchedMerch,
        }
        if (selectedEventId && !fetchedEvents.some(e => String(e.id) === String(selectedEventId))) {
          setSelectedEventId(null)
          setSelectedDateKey(null)
        }
      } catch (err) {
        console.error('Error fetching shop data:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const [galleryEvent, setGalleryEvent] = useState(null)

  const pastEvents = useMemo(() => filterAndSortPastEvents(events), [events])

  const upcomingEvents = useMemo(() => {
    return [...events]
      .filter((ev) => ev?.is_past !== true)
      .sort((a, b) => getEventDateValue(a) - getEventDateValue(b))
  }, [events])

  const shopSettings = useMemo(() => {
    if (!config?.shop_settings) return {}
    if (typeof config.shop_settings === 'object') return config.shop_settings
    try {
      return JSON.parse(config.shop_settings) || {}
    } catch {
      return {}
    }
  }, [config?.shop_settings])

  const eventsByDateKey = useMemo(() => {
    const map = {}
    events.forEach(e => {
      const parts = getEventDateParts(e)
      if (!parts) return
      if (!map[parts.key]) map[parts.key] = []
      map[parts.key].push(e)
    })
    return map
  }, [events])

  const calendarDays = useMemo(() => {
    const firstDay = new Date(currentYear, currentMonthIndex, 1).getDay()
    const daysInMonth = new Date(currentYear, currentMonthIndex + 1, 0).getDate()

    const days = []
    const prevMonthDays = new Date(currentYear, currentMonthIndex, 0).getDate()
    for (let i = firstDay - 1; i >= 0; i--) {
      days.push({
        date: prevMonthDays - i,
        month: currentMonthIndex - 1,
        year: currentMonthIndex === 0 ? currentYear - 1 : currentYear,
        isCurrentMonth: false,
      })
    }

    for (let d = 1; d <= daysInMonth; d++) {
      days.push({
        date: d,
        month: currentMonthIndex,
        year: currentYear,
        isCurrentMonth: true,
      })
    }

    const totalCells = Math.ceil(days.length / 7) * 7
    const remaining = totalCells - days.length
    for (let n = 1; n <= remaining; n++) {
      days.push({
        date: n,
        month: currentMonthIndex + 1,
        year: currentMonthIndex === 11 ? currentYear + 1 : currentYear,
        isCurrentMonth: false,
      })
    }

    return days
  }, [currentYear, currentMonthIndex])

  const currentEvent = useMemo(() => {
    if (selectedEventId) {
      const found = events.find(e => String(e.id) === String(selectedEventId))
      if (found) return found
    }
    if (selectedDateKey && eventsByDateKey[selectedDateKey]?.length > 0) {
      return eventsByDateKey[selectedDateKey][0]
    }
    return upcomingEvents[0] || events[0] || null
  }, [selectedEventId, selectedDateKey, events, eventsByDateKey, upcomingEvents])

  const currentMonthEventsCount = useMemo(() => {
    return events.filter(e => INDO_MONTHS.indexOf(e.bulan) === currentMonthIndex && e.tahun === currentYear).length
  }, [events, currentMonthIndex, currentYear])

  const currentMonthEventsTextEn = useMemo(() => {
    if (currentMonthEventsCount === 0) return 'No events scheduled this month'
    return `${currentMonthEventsCount} ${currentMonthEventsCount === 1 ? 'event' : 'events'} scheduled this month`
  }, [currentMonthEventsCount])

  const handlePrevMonth = () => {
    if (currentMonthIndex === 0) {
      setCurrentMonthIndex(11)
      setCurrentYear(prev => prev - 1)
    } else {
      setCurrentMonthIndex(prev => prev - 1)
    }
  }

  const handleNextMonth = () => {
    if (currentMonthIndex === 11) {
      setCurrentMonthIndex(0)
      setCurrentYear(prev => prev + 1)
    } else {
      setCurrentMonthIndex(prev => prev + 1)
    }
  }

  const handleJumpToToday = () => {
    const now = new Date()
    setCurrentYear(now.getFullYear())
    setCurrentMonthIndex(now.getMonth())
    const key = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    setSelectedDateKey(key)
    if (eventsByDateKey[key]?.length > 0) {
      setSelectedEventId(eventsByDateKey[key][0].id)
    }
  }

  const handleSelectDay = (day) => {
    if (!day.isCurrentMonth) {
      setCurrentMonthIndex(day.month)
      setCurrentYear(day.year)
    }
    const key = `${day.year}-${String(day.month + 1).padStart(2, '0')}-${String(day.date).padStart(2, '0')}`
    setSelectedDateKey(key)
    const evs = eventsByDateKey[key] || []
    if (evs.length > 0) {
      setSelectedEventId(evs[0].id)
    }
  }

  const handleSelectEventCard = (ev) => {
    if (!ev) return
    setSelectedEventId(ev.id)
    const parts = getEventDateParts(ev)
    if (parts) {
      setSelectedDateKey(parts.key)
      setCurrentYear(parts.year)
      setCurrentMonthIndex(parts.monthIndex)
    }
  }

  const groupChekiPriceObj = useMemo(() => {
    if (currentEvent?.cheki_prices?.length > 0) {
      return currentEvent.cheki_prices.find(cp => !cp.member_id || cp.jenis_sesi?.toLowerCase().includes('group'))
    }
    return null
  }, [currentEvent])

  const regularChekiEnabled = useMemo(() => {
    if (!config) return true
    return config.regular_cheki_enabled !== 'false' && config.regular_cheki_enabled !== false
  }, [config])

  const wideChekiEnabled = useMemo(() => {
    if (!config) return false
    return config.wide_cheki_enabled === 'true' || config.wide_cheki_enabled === true
  }, [config])

  const chekiGrupEnabled = useMemo(() => {
    if (!config) return false
    if (config?._groupMember && (config._groupMember.hadir === false || config._groupMember.hadir === 'false')) return false
    return config.cheki_grup_enabled === 'true' || config.cheki_grup_enabled === true
  }, [config])

  const defaultHargaMember = Number(config?.harga_cheki_per_member) || 40000
  const hargaMember = (currentEvent?.is_special || currentEvent?.type === 'special') && Number(currentEvent?.harga_cheki_po) > 0
    ? Number(currentEvent.harga_cheki_po)
    : defaultHargaMember
  const hargaWidePo = Number(config?.harga_cheki_grup) || 70000
  const hargaChekiGrupPo = Number(config?.harga_cheki_grup_po) || 150000
  void groupChekiPriceObj
  const hargaGrup = hargaWidePo

  const isGroupActive = chekiGrupEnabled
  const isRegularActive = regularChekiEnabled || wideChekiEnabled

  const getMemberChekiPrice = (member) => {
    if (currentEvent?.cheki_prices?.length > 0 && member) {
      const match = currentEvent.cheki_prices.find(cp =>
        String(cp.member_id) === String(member.id) ||
        String(cp.member_id) === String(member.member_id) ||
        cp.jenis_sesi?.toLowerCase().includes(member.nama_panggung?.toLowerCase())
      )
      if (match) return match
    }
    return null
  }

  const hargaMemberFallback = hargaMember

  const currentLineup = useMemo(() => {
    if (!currentEvent) return members
    if (currentEvent.event_lineup && currentEvent.event_lineup.length > 0) {
      const lineupMemberIds = currentEvent.event_lineup.map(l => String(l.member_id))
      return members.filter(m => lineupMemberIds.includes(String(m.id)) || lineupMemberIds.includes(String(m.member_id)))
    }
    return members
  }, [currentEvent, members])

  const handleDirectCheckout = (type, member = null) => {
    if (!currentEvent) return

    const executeCheckout = (user) => {
      let priceId = null
      let priceVal = null

      if (type === 'group' && groupChekiPriceObj) {
        priceId = groupChekiPriceObj.id
        priceVal = groupChekiPriceObj.price
      } else if (type === 'member' && member) {
        const memPrice = getMemberChekiPrice(member)
        if (memPrice) {
          priceId = memPrice.id
          priceVal = memPrice.price
        }
      }

      const params = {
        type,
        ...(member ? { memberId: member.id || member.member_id, memberName: member.nama_panggung } : {}),
        ...(priceId ? { priceId } : {}),
        ...(priceVal ? { price: priceVal } : {})
      }

      const query = new URLSearchParams(params).toString()
      navigate(`/checkout?eventId=${currentEvent.id}&${query}`)
    }

    if (!isLoggedIn) {
      openAuthModal((user) => {
        executeCheckout(user)
      })
    } else {
      executeCheckout(fanUser)
    }
  }

  const displayMerch = useMemo(() => {
    if (merchCategoryFilter === 'all') return merchandise
    return merchandise.filter(item => (item.kategori || 'baju') === merchCategoryFilter)
  }, [merchandise, merchCategoryFilter])

  const handleOpenMerch = (item) => {
    setSelectedMerch(item)
    setSelectedSize(item.sizes && item.sizes.length > 0 ? item.sizes[0] : '')
    setMerchQty(1)
  }

  const handleAddToCartFromModal = (e) => {
    if (!selectedMerch) return
    if (selectedMerch.sizes && selectedMerch.sizes.length > 0 && !selectedSize) {
      kohiToast.warning('Silakan pilih ukuran terlebih dahulu.')
      return
    }

    const rect = e?.currentTarget?.getBoundingClientRect()
    const startPos = rect ? {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2
    } : null

    addToCart(selectedMerch, selectedSize, merchQty, startPos)
    setSelectedMerch(null)
  }

  const handleBuyNowFromModal = () => {
    if (!selectedMerch) return
    if (selectedMerch.sizes && selectedMerch.sizes.length > 0 && !selectedSize) {
      kohiToast.warning('Silakan pilih ukuran terlebih dahulu.')
      return
    }

    const extraSizePrice = selectedSize && selectedMerch.size_prices ? (Number(selectedMerch.size_prices[selectedSize]) || 0) : 0
    const itemToBuy = {
      ...selectedMerch,
      harga: Number(selectedMerch.harga || 0) + extraSizePrice,
      size: selectedSize || null,
      quantity: merchQty
    }

    setSelectedMerch(null)
    navigate('/checkout/merch', { state: { directBuyItem: itemToBuy } })
  }

  if (loading && !cachedShopData) {
    return (
      <div className="ks-zine relative min-h-screen overflow-x-clip" role="status" aria-live="polite" aria-label="Memuat halaman Shop">
        <LinenArchBackdrop />
        <main className="relative z-10 pb-28 pt-8 sm:pb-24 sm:pt-12">
          <div className="ks-shell">
            <div className="mb-8 flex flex-col gap-6 border-b border-[var(--border-subtle)] pb-8 lg:mb-10 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl space-y-3">
                <div className="h-3.5 w-36 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                <div className="h-14 w-72 max-w-full rounded-[4px] bg-[var(--bg-surface)] motion-safe:animate-pulse sm:h-16 sm:w-80" />
                <div className="h-4 w-96 max-w-full rounded-[2px] bg-[var(--bg-surface)] motion-safe:animate-pulse" />
              </div>
              <div className="h-[52px] w-full max-w-[340px] rounded-[6px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-1">
                <div className="grid h-full grid-cols-2 gap-1">
                  <div className="rounded-[4px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                  <div className="rounded-[4px] bg-[var(--bg-canvas)] motion-safe:animate-pulse" />
                </div>
              </div>
            </div>

            <div className="mb-12 rounded-2xl border border-[var(--border-card)] bg-[var(--bg-surface)] p-4 sm:rounded-[2.5rem] sm:p-8 md:p-10">
              <div className="mb-6 flex items-center justify-between border-b border-[var(--border-subtle)] pb-5">
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-xl bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                  <div className="space-y-2">
                    <div className="h-5 w-40 rounded-[4px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                    <div className="h-3 w-28 rounded-[2px] bg-[var(--bg-canvas)] motion-safe:animate-pulse" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <div className="h-10 w-10 rounded-[6px] bg-[var(--bg-canvas)] motion-safe:animate-pulse" />
                  <div className="h-10 w-10 rounded-[6px] bg-[var(--bg-canvas)] motion-safe:animate-pulse" />
                </div>
              </div>
              <div className="grid grid-cols-7 gap-2 sm:gap-3">
                {Array.from({ length: 28 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-12 rounded-[6px] bg-[var(--bg-canvas)] motion-safe:animate-pulse sm:h-16"
                  />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:gap-6">
              {[
                'var(--member-latte)',
                'var(--member-macchiato)',
                'var(--member-affogato)',
              ].map((bar, idx) => (
                <div
                  key={idx}
                  className="flex flex-col overflow-hidden rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)]"
                >
                  <div className="h-1 w-full shrink-0" style={{ backgroundColor: bar }} />
                  <div className="aspect-[3/4] w-full border-b border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                  <div className="flex-1 space-y-2 p-4 sm:p-5">
                    <div className="h-3 w-24 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                    <div className="h-7 w-28 rounded-[2px] bg-[var(--bg-surface-alt)] motion-safe:animate-pulse" />
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] px-4 py-3.5 sm:px-5">
                    <div className="space-y-1.5">
                      <div className="h-2.5 w-16 rounded-[2px] bg-[var(--bg-surface)] motion-safe:animate-pulse" />
                      <div className="h-4 w-20 rounded-[2px] bg-[var(--bg-surface)] motion-safe:animate-pulse" />
                    </div>
                    <div className="h-10 w-28 rounded-[4px] bg-[var(--bg-surface)] motion-safe:animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="ks-zine relative min-h-screen overflow-x-clip">
      <LinenArchBackdrop />

      <main className="relative z-10 pb-28 pt-8 sm:pb-24 sm:pt-12">
        <div className="ks-shell">

          <div className="mb-8 flex flex-col gap-6 border-b border-[var(--border-subtle)] pb-8 lg:mb-10 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="ks-hero-h1">
                KOHI{' '}
                <span className="text-[var(--accent-text)]">
                  {activeShopTab === 'cheki' ? 'TICKETS' : 'MERCH'}
                </span>
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {activeShopTab === 'cheki'
                  ? String(shopSettings.cheki_desc || '').trim() ||
                    'Pilih tanggal event pada kalender di bawah, tentukan member favoritmu, lalu pesan tiket 2-Shot Cheki langsung ke halaman checkout.'
                  : String(shopSettings.merch_desc || '').trim() ||
                    'Koleksi merchandise resmi Kohi Sekai untuk menemani keseharian dan momen live show bersama.'}
              </p>

              <div className="hidden sm:flex mt-4 items-center gap-3">
                {isLoggedIn ? (
                  <div className="inline-flex min-h-[38px] items-center gap-2 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs">
                    <span className="text-[var(--text-secondary)]">Terhubung sebagai</span>
                    <span className="font-bold text-[var(--text-primary)]">{fanUser?.nama}</span>
                    <span className="rounded-[4px] bg-[var(--bg-surface-alt)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--accent-text)]">
                      Fan Active
                    </span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => openAuthModal()}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] px-4 text-xs font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-action)] hover:text-[var(--accent-text)]"
                  >
                    <FaUserCheck className="text-[var(--accent-text)]" aria-hidden="true" />
                    <span>Masuk Fan ID untuk Auto-Fill Checkout</span>
                  </button>
                )}
              </div>
            </div>

            <div className="shrink-0">
              <div
                className="inline-flex min-h-[52px] items-center gap-1 rounded-[6px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-1"
                role="tablist"
                aria-label="Kategori Shop"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeShopTab === 'cheki'}
                  onClick={() => handleSwitchTab('cheki')}
                  className={`flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-[4px] px-4 text-xs font-bold uppercase tracking-[0.08em] transition-colors sm:px-5 ${
                    activeShopTab === 'cheki'
                      ? 'bg-[var(--accent-action)] text-[var(--on-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-canvas)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <FaTicketAlt size={12} className="shrink-0" aria-hidden="true" />
                  <span className="sm:hidden">Tickets</span>
                  <span className="hidden sm:inline">Cheki &amp; Tickets</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeShopTab === 'merch'}
                  onClick={() => handleSwitchTab('merch')}
                  className={`flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-[4px] px-4 text-xs font-bold uppercase tracking-[0.08em] transition-colors sm:px-5 ${
                    activeShopTab === 'merch'
                      ? 'bg-[var(--accent-action)] text-[var(--on-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-canvas)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <FaBox size={12} className="shrink-0" aria-hidden="true" />
                  <span>Official Merch</span>
                  <span
                    className={`rounded-[4px] px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                      activeShopTab === 'merch'
                        ? 'bg-[#14100D]/20 text-[var(--on-primary)]'
                        : 'border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--accent-text)]'
                    }`}
                  >
                    {displayMerch.length}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {activeShopTab === 'cheki' && (
            <>
              <section id="monthly-calendar" className="mb-12 sm:mb-20">
                <div className="relative overflow-hidden rounded-[6px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-3.5 sm:p-8 md:p-10">
                  <div className="mb-4 flex flex-col items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4 sm:mb-8 sm:flex-row sm:gap-4 sm:pb-6">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--accent-text)] sm:h-12 sm:w-12">
                        <FaCalendarAlt size={18} />
                      </div>
                      <div>
                        <h2 className="ks-zine-display text-2xl leading-none text-[var(--text-primary)] sm:text-3xl">
                          <span className="sm:hidden">{INDO_MONTHS[currentMonthIndex]} {currentYear}</span>
                          <span className="hidden sm:inline">{EN_MONTHS[currentMonthIndex]} {currentYear}</span>
                        </h2>
                        <p className="mt-1 text-[11px] text-[var(--text-secondary)] sm:text-xs">
                          <span className="sm:hidden">
                            {currentMonthEventsCount} event dijadwalkan bulan ini
                          </span>
                          <span className="hidden sm:inline">
                            {currentMonthEventsTextEn}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleJumpToToday}
                        className="rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-bold text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-action)] hover:text-[var(--accent-text)] sm:px-3.5 sm:py-2"
                      >
                        <span className="sm:hidden">Hari Ini</span>
                        <span className="hidden sm:inline">Today</span>
                      </button>
                      <button
                        type="button"
                        onClick={handlePrevMonth}
                        className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-action)] hover:text-[var(--accent-text)] sm:h-10 sm:w-10"
                        aria-label="Previous Month"
                        title="Previous Month"
                      >
                        <FaChevronLeft size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={handleNextMonth}
                        className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-action)] hover:text-[var(--accent-text)] sm:h-10 sm:w-10"
                        aria-label="Next Month"
                        title="Next Month"
                      >
                        <FaChevronRight size={12} />
                      </button>
                    </div>
                  </div>

                  <div className="mb-2 grid grid-cols-7 gap-1 text-center sm:gap-2">
                    {CALENDAR_DAYS.map((day, idx) => {
                      const dayColor = idx === 0 ? 'text-[var(--accent-text)]' : 'text-[var(--text-muted)]'
                      return (
                        <div
                          key={day.id}
                          className={`py-1 font-mono text-[10px] font-bold uppercase tracking-wider sm:py-2 sm:text-xs ${dayColor}`}
                        >
                          <span className="sm:hidden">{day.id}</span>
                          <span className="hidden sm:inline">{day.en}</span>
                        </div>
                      )
                    })}
                  </div>

                  <div className="grid grid-cols-7 gap-1 sm:gap-2">
                    {calendarDays.map((dayObj, i) => {
                      const dateKey = `${dayObj.year}-${String(dayObj.month + 1).padStart(2, '0')}-${String(dayObj.date).padStart(2, '0')}`
                      const dayEvents = eventsByDateKey[dateKey] || []
                      const hasEvents = dayEvents.length > 0
                      const allEventsPast = hasEvents && dayEvents.every((ev) => Boolean(ev.is_past))
                      const isSelected = selectedDateKey === dateKey
                      const isSelectedEvent = hasEvents && isSelected
                      const isToday =
                        today.getDate() === dayObj.date &&
                        today.getMonth() === dayObj.month &&
                        today.getFullYear() === dayObj.year

                      let cellClass = 'border bg-[var(--bg-canvas)]/70 border-[var(--border-card)] hover:border-[var(--border-strong)]'
                      let inlineCellStyle = undefined

                      if (!dayObj.isCurrentMonth) {
                        cellClass = 'pointer-events-none border bg-transparent border-[var(--border-subtle)] opacity-35'
                      } else if (isSelectedEvent) {
                        cellClass = 'cursor-pointer border-2 border-[var(--accent-action)]'
                        inlineCellStyle = { backgroundColor: 'var(--cal-selected-bg)' }
                      } else if (hasEvents && allEventsPast) {
                        cellClass = 'cursor-pointer border opacity-80'
                        inlineCellStyle = {
                          backgroundColor: 'var(--cal-past-bg)',
                          borderColor: 'var(--cal-past-border)',
                        }
                      } else if (hasEvents) {
                        cellClass = 'cursor-pointer border transition-colors hover:brightness-105'
                        inlineCellStyle = {
                          backgroundColor: 'var(--cal-event-bg)',
                          borderColor: 'var(--cal-event-border)',
                        }
                      } else if (isSelected) {
                        cellClass = 'border border-[var(--border-strong)] bg-[var(--bg-surface-alt)]'
                      }

                      const dayNumberClass = !dayObj.isCurrentMonth
                        ? 'text-[var(--text-muted)]'
                        : isSelectedEvent
                          ? 'text-[var(--accent-text)] font-black'
                          : hasEvents && !allEventsPast
                            ? 'text-[var(--text-primary)] font-black'
                            : isToday
                              ? 'border border-[var(--border-strong)] text-[var(--text-primary)] font-bold'
                              : 'text-[var(--text-muted)] opacity-55 font-semibold'

                      return (
                        <motion.button
                          key={i}
                          type="button"
                          whileHover={dayObj.isCurrentMonth && hasEvents ? { scale: 1.01 } : undefined}
                          whileTap={dayObj.isCurrentMonth ? { scale: 0.98 } : undefined}
                          onClick={() => handleSelectDay(dayObj)}
                          style={inlineCellStyle}
                          className={`relative flex min-h-[48px] flex-col items-center justify-between rounded-[4px] p-1 text-left transition-colors duration-150 sm:min-h-[96px] sm:items-stretch sm:p-2.5 md:min-h-[110px] ${cellClass}`}
                        >
                          <div className="flex w-full items-center justify-center sm:justify-between">
                            <span
                              className={`inline-flex h-6 w-6 items-center justify-center rounded-[3px] font-mono text-[11px] tabular-nums sm:h-7 sm:w-7 sm:text-xs ${dayNumberClass}`}
                            >
                              {dayObj.date}
                            </span>

                            <div className="hidden items-center gap-1 sm:flex">
                              {isToday && (
                                <span className="font-mono text-[9px] font-bold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                                  TODAY
                                </span>
                              )}
                              {hasEvents && !allEventsPast && (
                                <>
                                  <span
                                    className="h-2 w-2 rounded-[2px] bg-[var(--accent-action)]"
                                    aria-hidden="true"
                                  />
                                  {dayEvents.some((e) => e.is_special) && (
                                    <FaStar className="text-[10px] text-[var(--accent-text)]" aria-hidden="true" />
                                  )}
                                </>
                              )}
                            </div>
                          </div>

                          {hasEvents && dayObj.isCurrentMonth && (
                            <div className="flex items-center justify-center gap-1 pb-0.5 sm:hidden">
                              <span
                                className={`h-1.5 w-3 rounded-[1px] ${
                                  allEventsPast ? 'bg-[var(--text-muted)]' : 'bg-[var(--accent-action)]'
                                }`}
                              />
                              {dayEvents.some((e) => e.is_special) && (
                                <FaStar className="text-[7px] text-[var(--accent-text)]" aria-hidden="true" />
                              )}
                              {dayEvents.length > 1 && (
                                <span className="font-mono text-[8px] font-black leading-none text-[var(--accent-text)]">
                                  +{dayEvents.length}
                                </span>
                              )}
                            </div>
                          )}

                          {hasEvents && dayObj.isCurrentMonth && (
                            <div className="mt-1.5 hidden space-y-1 sm:block">
                              {dayEvents.slice(0, 2).map((ev) => {
                                const evPast = Boolean(ev.is_past)
                                let chipClass = 'truncate rounded-[2px] px-1.5 py-1 text-[10px] leading-tight transition-colors'
                                let chipStyle = undefined

                                if (isSelectedEvent && !evPast) {
                                  chipClass += ' bg-[var(--accent-action)] text-[var(--on-primary)] font-extrabold'
                                } else if (evPast) {
                                  chipClass += ' border-l-[3px] border-[var(--text-muted)] text-[var(--text-secondary)] font-semibold'
                                  chipStyle = { backgroundColor: 'var(--cal-past-chip-bg)' }
                                } else {
                                  chipClass += ' border-l-[3px] border-[var(--accent-action)] text-[var(--text-primary)] font-bold'
                                  chipStyle = { backgroundColor: 'var(--cal-event-chip-bg)' }
                                }

                                return (
                                  <div key={ev.id} style={chipStyle} className={chipClass}>
                                    {ev.nama}
                                  </div>
                                )
                              })}
                              {dayEvents.length > 2 && (
                                <span className="block pl-1 font-mono text-[9px] font-bold text-[var(--text-secondary)]">
                                  +{dayEvents.length - 2} more
                                </span>
                              )}
                            </div>
                          )}
                        </motion.button>
                      )
                    })}
                  </div>

                  <div className="mt-5 flex flex-col justify-between gap-3 border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--text-secondary)] sm:flex-row sm:items-center">
                    <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] sm:justify-start sm:text-xs">
                      <span className="flex items-center gap-2">
                        <span
                          className="h-3.5 w-3.5 rounded-[2px] border border-l-[3px]"
                          style={{
                            backgroundColor: 'var(--cal-event-bg)',
                            borderColor: 'var(--cal-event-border)',
                            borderLeftColor: 'var(--accent-action)',
                          }}
                        />
                        <span className="sm:hidden">Ada Event</span>
                        <span className="hidden sm:inline">Event Scheduled</span>
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="h-3.5 w-3.5 rounded-[2px] bg-[var(--accent-action)]" />
                        <span className="sm:hidden">Dipilih</span>
                        <span className="hidden sm:inline">Selected Event</span>
                      </span>
                      <span className="flex items-center gap-1.5">
                        <FaStar className="text-[11px] text-[var(--accent-text)]" />
                        <span>Special Stage</span>
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="h-3.5 w-3.5 rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg-canvas)]" />
                        <span className="sm:hidden">Hari Ini</span>
                        <span className="hidden sm:inline">Today</span>
                      </span>
                    </div>
                    <p className="text-center text-[11px] text-[var(--text-muted)] sm:text-right">
                      <span className="sm:hidden">Klik tanggal bertanda untuk melihat detail event.</span>
                      <span className="hidden sm:inline">Click on a highlighted date to select event &amp; book tickets.</span>
                    </p>
                  </div>
                </div>
              </section>

              <section id="event-detail" className="mb-14 space-y-5 sm:mb-20">
                <div className="flex items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
                  <h2
                    className="ks-zine-title text-[var(--text-primary)]"
                    style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.6rem)' }}
                  >
                    Upcoming Events
                  </h2>
                  {upcomingEvents.length > 0 && (
                    <span className="shrink-0 font-mono text-xs font-bold uppercase tracking-[0.1em] tabular-nums text-[var(--text-muted)]">
                      {upcomingEvents.length} {upcomingEvents.length === 1 ? 'Event' : 'Events'}
                    </span>
                  )}
                </div>

                {upcomingEvents.length > 0 ? (
                  <div className="space-y-4">
                    {upcomingEvents.map((ev) => (
                      <UpcomingEventCard
                        key={ev.id}
                        event={ev}
                        isSelected={String(currentEvent?.id) === String(ev.id)}
                        onSelect={handleSelectEventCard}
                        onBook={(targetEv) => {
                          handleSelectEventCard(targetEv)
                          handleBookCurrentEvent('member', null, targetEv)
                        }}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center">
                    <FaInfoCircle className="mx-auto text-3xl text-[var(--accent-text)]" aria-hidden="true" />
                    <h3 className="text-lg font-bold text-[var(--text-primary)]">
                      Belum Ada Jadwal Event Mendatang
                    </h3>
                    <p className="mx-auto max-w-md text-xs leading-relaxed text-[var(--text-secondary)]">
                      Jadwal event mendatang belum tersedia saat ini. Pantau terus informasi terbaru dari kami.
                    </p>
                  </div>
                )}
              </section>

              {currentEvent && (
                <section id="cheki-pricing" className="space-y-8">
                  <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-5 sm:flex-row sm:items-end">
                    <div>
                      <h2 className="ks-zine-title" style={{ fontSize: 'clamp(1.8rem, 3.4vw, 3rem)' }}>
                        {String(shopSettings.lineup_title || '').trim() || 'Member Cheki Lineup'}
                      </h2>
                      <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                        {String(shopSettings.lineup_desc || '').trim() ||
                          'Pilih member favoritmu untuk sesi 2-Shot Cheki di event terpilih.'}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[var(--text-secondary)] tabular-nums">
                      {regularChekiEnabled ? (
                        <span>
                          Reguler:{' '}
                          <strong className="text-[var(--text-primary)]">
                            Rp {hargaMember.toLocaleString('id-ID')}
                          </strong>
                        </span>
                      ) : null}
                      {wideChekiEnabled ? (
                        <span className={regularChekiEnabled ? 'border-l border-[var(--border-subtle)] pl-3' : ''}>
                          Wide:{' '}
                          <strong className="text-[var(--text-primary)]">
                            Rp {hargaWidePo.toLocaleString('id-ID')}
                          </strong>
                        </span>
                      ) : null}
                      {chekiGrupEnabled ? (
                        <span className={(regularChekiEnabled || wideChekiEnabled) ? 'border-l border-[var(--border-subtle)] pl-3' : ''}>
                          Cheki Grup:{' '}
                          <strong className="text-[var(--text-primary)]">
                            Rp {hargaChekiGrupPo.toLocaleString('id-ID')}
                          </strong>
                        </span>
                      ) : null}
                    </div>
                  </div>

                  {chekiGrupEnabled && (
                    <div className="overflow-hidden rounded-[6px] border border-[var(--border-card)] bg-[var(--bg-surface)]">
                      <div className="grid md:grid-cols-12">
                        <div className="relative min-h-[220px] overflow-hidden bg-[var(--bg-surface-alt)] md:col-span-5">
                          <img
                            src={
                              config?._groupMember?.shop_image_url || config?._groupMember?.image_url
                                ? getAssetPath(config._groupMember.shop_image_url || config._groupMember.image_url)
                                : getAssetPath('/images/members/group.webp')
                            }
                            alt="Cheki Grup Kohi Sekai"
                            onError={(e) => {
                              e.currentTarget.onerror = null
                              e.currentTarget.src = '/images/members/group.webp'
                            }}
                            className="h-full w-full object-cover object-center"
                          />
                          <span className="absolute left-3 top-3 rounded-[4px] bg-[var(--accent-action)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--on-primary)]">
                            Limited · All Members
                          </span>
                        </div>

                        <div className="flex flex-col justify-between gap-6 p-6 md:col-span-7 md:p-8">
                          <div>
                            <h3 className="ks-zine-display text-3xl text-[var(--text-primary)]">
                              {String(shopSettings.grup_title || '').trim() || 'Cheki Grup (Semua Member)'}
                            </h3>
                            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                              {String(shopSettings.grup_desc || '').trim() ||
                                'Foto polaroid eksklusif bersama seluruh member Kohi Sekai dalam satu frame kenangan.'}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-4">
                            <div>
                              <span className="block text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                                Biaya Tiket
                              </span>
                              <span className="ks-zine-display text-3xl tabular-nums text-[var(--text-primary)]">
                                Rp {hargaChekiGrupPo.toLocaleString('id-ID')}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={handleScrollToCalendar}
                              className="ks-zine-btn ks-zine-btn-solid"
                            >
                              <span>Pilih Event</span>
                              <FaArrowRight size={11} aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {isRegularActive && (
                    <div>
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:gap-6">
                        {currentLineup.map((member, idx) => {
                          const memPriceObj = getMemberChekiPrice(member)
                          const memberPrice = memPriceObj ? Number(memPriceObj.price) : hargaMemberFallback
                          const slotCount = memPriceObj?.slot_available
                          const visual = getMemberVisual(member, idx)
                          const photoUrl =
                            member.shop_image_url || member.image_url
                              ? getAssetPath(member.shop_image_url || member.image_url)
                              : visual.fallbackImage
                          const stageName = member.nama_panggung || member.name || visual.memberName

                          return (
                            <article
                              key={`lineup-${member.id || member.member_id || idx}`}
                              className="group flex flex-col overflow-hidden rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)] transition-colors duration-200 hover:border-[var(--accent-action)]"
                            >
                              <span
                                className="block h-1 w-full shrink-0"
                                style={{ backgroundColor: visual.color }}
                                aria-hidden="true"
                              />

                              <div className="aspect-[3/4] overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]">
                                <img
                                  src={photoUrl}
                                  alt={`${stageName} - ${visual.drinkName}`}
                                  width="600"
                                  height="800"
                                  loading="lazy"
                                  onError={(e) => {
                                    e.currentTarget.onerror = null
                                    e.currentTarget.src = visual.fallbackImage
                                  }}
                                  className="h-full w-full object-cover object-[center_18%] transition-transform duration-500 group-hover:scale-[1.02]"
                                />
                              </div>

                              <div className="flex-1 p-4 sm:p-5">
                                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--accent-text)]">
                                  {visual.drinkName}
                                </p>
                                <h4 className="ks-zine-display mt-1 truncate text-2xl leading-none text-[var(--text-primary)] sm:text-3xl">
                                  {stageName}
                                </h4>
                              </div>

                              <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]">
                                <div
                                  className={`grid divide-[var(--border-subtle)] border-b border-[var(--border-subtle)] ${
                                    regularChekiEnabled && wideChekiEnabled
                                      ? 'grid-cols-2 divide-x'
                                      : 'grid-cols-1'
                                  }`}
                                >
                                  {regularChekiEnabled ? (
                                    <div className="px-4 py-3 sm:px-5">
                                      <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--text-secondary)]">
                                        Reguler
                                      </span>
                                      <span className="mt-0.5 block font-mono text-sm font-bold tabular-nums text-[var(--text-primary)] sm:text-base">
                                        Rp {memberPrice.toLocaleString('id-ID')}
                                      </span>
                                    </div>
                                  ) : null}

                                  {wideChekiEnabled ? (
                                    <div className="px-4 py-3 sm:px-5">
                                      <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--text-secondary)]">
                                        Wide
                                      </span>
                                      <span className="mt-0.5 block font-mono text-sm font-bold tabular-nums text-[var(--text-primary)] sm:text-base">
                                        Rp {hargaWidePo.toLocaleString('id-ID')}
                                      </span>
                                    </div>
                                  ) : null}
                                </div>

                                <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5">
                                  <div className="min-w-0">
                                    <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                                      2-Shot Cheki
                                    </span>
                                    {slotCount !== undefined ? (
                                      <span className="font-mono text-[10px] font-bold text-[var(--accent-text)]">
                                        {slotCount} slot tersisa
                                      </span>
                                    ) : null}
                                  </div>

                                  <button
                                    type="button"
                                    onClick={handleScrollToCalendar}
                                    className="ks-zine-btn ks-zine-btn-solid min-h-[44px] shrink-0 rounded-[4px] px-4 text-xs uppercase tracking-[0.06em]"
                                  >
                                    <span>Pilih Event</span>
                                    <FaArrowRight size={10} aria-hidden="true" />
                                  </button>
                                </div>
                              </div>
                            </article>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </section>
              )}

              <div className="mt-12 flex flex-col items-start justify-between gap-5 rounded-[6px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-6 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] bg-[var(--bg-surface-alt)] text-[var(--accent-text)]">
                    <FaBox size={16} aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold uppercase tracking-[0.04em] text-[var(--text-primary)]">
                      Official Merch
                    </h3>
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                      Koleksi merchandise resmi: jersey, t-shirt, lanyard, ganci, dan aksesoris.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleSwitchTab('merch')}
                  className="ks-zine-btn ks-zine-btn-outline shrink-0 uppercase tracking-[0.06em]"
                >
                  Lihat Official Merch →
                </button>
              </div>

              {pastEvents.length > 0 ? (
                <section className="mt-12 border-t border-[var(--border-section)] pt-8">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <h3 className="ks-zine-display text-2xl text-[var(--text-primary)]">
                      {String(shopSettings.past_stages_title || '').trim() || 'PAST STAGES'}
                    </h3>
                    <Link
                      to="/about#journey"
                      className="inline-flex min-h-[44px] items-center text-xs font-bold uppercase tracking-[0.08em] text-[var(--accent-text)] transition-opacity hover:opacity-80"
                    >
                      Full Journey →
                    </Link>
                  </div>

                  <div className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-surface)]">
                    {pastEvents.slice(0, 4).map((evt, idx) => {
                      const photos = getEventGalleryPhotos(evt)
                      return (
                        <div
                          key={evt.id || idx}
                          className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                        >
                          <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-3">
                            <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[var(--text-secondary)]">
                              {formatShortEventDate(evt)}
                            </span>
                            <span className="truncate font-bold text-[var(--text-primary)]">
                              {evt.nama || evt.nama_event || evt.title || 'Kohi Sekai Stage'}
                            </span>
                            {evt.lokasi ? (
                              <span className="truncate text-xs text-[var(--text-muted)]">
                                <span className="hidden sm:inline" aria-hidden="true">· </span>
                                {evt.lokasi}
                              </span>
                            ) : null}
                          </div>

                          <div className="flex shrink-0 items-center gap-2.5">
                            <span className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                              ENDED
                            </span>
                            {photos.length > 0 ? (
                              <button
                                type="button"
                                onClick={() => setGalleryEvent(evt)}
                                className="inline-flex min-h-[44px] items-center rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--accent-text)] transition-colors hover:border-[var(--accent-solid)]"
                              >
                                Galeri ({photos.length})
                              </button>
                            ) : null}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </section>
              ) : null}
            </>
          )}

          {activeShopTab === 'merch' && (
            <section id="official-merchandise" className="space-y-6">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
                <div
                  className="inline-flex shrink-0 gap-1 rounded-[6px] border border-[var(--border-card)] bg-[var(--bg-surface)] p-1"
                  role="group"
                  aria-label="Filter kategori merchandise"
                >
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'baju', label: 'Apparel' },
                    { id: 'aksesoris', label: 'Accessories' },
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setMerchCategoryFilter(cat.id)}
                      className={`min-h-[44px] whitespace-nowrap rounded-[4px] px-4 text-xs font-bold uppercase tracking-[0.06em] transition-colors ${
                        merchCategoryFilter === cat.id
                          ? 'bg-[var(--accent-action)] text-[var(--on-primary)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-canvas)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-4">
                {displayMerch.map((item, idx) => {
                  const isPreOrder = item.is_po || !item.stok || item.stok === 0
                  const isClosed = item.available === false
                  const itemImg = item.gambar_url ? getAssetPath(item.gambar_url) : null
                  const hasSizes = item.sizes && Array.isArray(item.sizes) && item.sizes.length > 0
                  const isLowStock =
                    !isClosed &&
                    item.stok !== undefined &&
                    item.stok !== null &&
                    item.stok > 0 &&
                    item.stok <= 10

                  return (
                    <article
                      key={`desk-merch-${item.id || idx}`}
                      className="group flex h-full flex-col justify-between overflow-hidden rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-colors hover:border-[var(--border-card)]"
                    >
                      <button
                        type="button"
                        onClick={() => handleOpenMerch(item)}
                        className="relative aspect-square w-full overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-left"
                        aria-label={`Lihat detail ${item.nama}`}
                      >
                        {itemImg ? (
                          <img
                            src={itemImg}
                            alt={item.nama}
                            width="600"
                            height="600"
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                            onError={(e) => {
                              e.currentTarget.onerror = null
                              e.currentTarget.src = '/images/merch/jersey.webp'
                            }}
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-[var(--bg-surface-alt)]">
                            <FaBox className="text-3xl text-[var(--text-muted)]" aria-hidden="true" />
                          </div>
                        )}

                        <div className="absolute left-2.5 top-2.5">
                          {isClosed ? (
                            <span className="rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-[var(--text-secondary)]">
                              Sold Out
                            </span>
                          ) : isLowStock ? (
                            <span className="rounded-[4px] bg-[var(--warning)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-[#1A1512]">
                              Sisa {item.stok}
                            </span>
                          ) : isPreOrder ? (
                            <span className="rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-[var(--accent-text)]">
                              Pre-Order
                            </span>
                          ) : null}
                        </div>
                      </button>

                      <div className="flex flex-1 flex-col justify-between gap-3 p-3.5 sm:p-4">
                        <div>
                          <span className="block truncate text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--accent-text)]">
                            {item.kategori === 'baju'
                              ? 'Apparel'
                              : item.kategori === 'aksesoris'
                                ? 'Accessories'
                                : item.kategori || 'Accessories'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleOpenMerch(item)}
                            className="mt-1 flex min-h-[44px] w-full items-start text-left text-xs font-bold leading-snug text-[var(--text-primary)] transition-colors hover:text-[var(--accent-text)] sm:text-sm"
                          >
                            <span className="line-clamp-2">{item.nama}</span>
                          </button>
                          {item.deskripsi ? (
                            <p className="mt-1 hidden line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:block">
                              {item.deskripsi}
                            </p>
                          ) : null}
                        </div>

                        <div className="flex flex-col gap-2.5 border-t border-[var(--border-subtle)] pt-3 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex items-baseline justify-between gap-1 sm:justify-start">
                            <Price value={item.harga} size="item" className="font-mono text-sm font-bold tabular-nums text-[var(--text-primary)]" />
                            {item.is_po ? (
                              <span className="font-mono text-[10px] font-bold text-[var(--text-muted)] sm:hidden">
                                PO
                              </span>
                            ) : null}
                          </div>

                          {hasSizes ? (
                            <button
                              type="button"
                              onClick={() => handleOpenMerch(item)}
                              className="flex min-h-[44px] w-full items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] px-3 text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-action)] hover:bg-[var(--accent-action)] hover:text-[var(--on-primary)] sm:w-auto"
                            >
                              Pilih Ukuran
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                const rect = e.currentTarget.getBoundingClientRect()
                                addToCart(item, '', 1, {
                                  x: rect.left + rect.width / 2,
                                  y: rect.top + rect.height / 2,
                                })
                              }}
                              className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-[4px] bg-[var(--accent-action)] px-3 text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--on-primary)] transition-colors hover:bg-[var(--accent-primary-hover)] sm:w-auto"
                            >
                              <FaPlus size={9} aria-hidden="true" />
                              <span>Keranjang</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            </section>
          )}
        </div>
      </main>

      <AnimatePresence>
        {totalItems > 0 && !selectedMerch && activeShopTab === 'merch' && (
          <div className="pointer-events-auto fixed inset-x-4 bottom-[74px] z-40 md:hidden">
            <button
              type="button"
              onClick={openCart}
              className="flex min-h-[48px] w-full items-center justify-between rounded-[6px] bg-[var(--accent-action)] px-4 text-xs font-bold uppercase tracking-[0.06em] text-[var(--on-primary)]"
            >
              <div className="flex items-center gap-2.5">
                <FaShoppingBag size={13} aria-hidden="true" />
                <span>{totalItems} Item di Keranjang</span>
              </div>
              <div className="flex items-center gap-2 font-mono tabular-nums">
                <span>Rp {totalPrice.toLocaleString('id-ID')}</span>
                <FaArrowRight size={11} aria-hidden="true" />
              </div>
            </button>
          </div>
        )}
      </AnimatePresence>

      <FooterWithConfig />

      <AnimatePresence>
        {selectedMerch && (
          <div
            data-lenis-prevent
            className="fixed inset-0 z-[70] flex items-end justify-center md:items-center"
            role="dialog"
            aria-modal="true"
            aria-label={selectedMerch.nama}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="fixed inset-0 bg-[#14100D]/80"
              onClick={() => setSelectedMerch(null)}
            />

            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex max-h-[90vh] w-full flex-col overflow-hidden rounded-t-[12px] border-t border-[var(--border-card)] bg-[var(--bg-surface)] text-[var(--text-primary)] md:hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex shrink-0 items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3.5">
                <span className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--text-primary)]">
                  Detail Produk
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedMerch(null)}
                  className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  aria-label="Tutup"
                >
                  <FaTimes size={12} aria-hidden="true" />
                </button>
              </div>

              <div className="space-y-4 overflow-y-auto p-5">
                <div className="relative flex aspect-[4/3] w-full shrink-0 items-center justify-center overflow-hidden rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]">
                  <img
                    src={selectedMerch.gambar_url ? getAssetPath(selectedMerch.gambar_url) : '/images/merch/jersey.webp'}
                    alt={selectedMerch.nama}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.onerror = null
                      e.currentTarget.src = '/images/merch/jersey.webp'
                    }}
                  />
                </div>

                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--accent-text)]">
                    {selectedMerch.kategori === 'baju'
                      ? 'Apparel'
                      : selectedMerch.kategori === 'aksesoris'
                        ? 'Accessories'
                        : selectedMerch.kategori || 'Official Merchandise'}
                  </span>
                  <h3 className="mt-1 text-base font-bold uppercase leading-snug text-[var(--text-primary)]">
                    {selectedMerch.nama}
                  </h3>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <Price value={selectedMerch.harga} size="lg" />
                    <span className="text-xs text-[var(--text-muted)]">/ pcs</span>
                  </div>
                  {selectedMerch.deskripsi ? (
                    <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {selectedMerch.deskripsi}
                    </p>
                  ) : null}
                </div>

                {selectedMerch.sizes && selectedMerch.sizes.length > 1 ? (
                  <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--text-secondary)]">
                        Pilih Ukuran
                      </span>
                      {(selectedMerch.kategori === 'baju' || /jersey|t-shirt|kaos|apparel/i.test(selectedMerch.nama || '')) ? (
                        <button
                          type="button"
                          onClick={() => setShowSizeChart(true)}
                          className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-bold text-[var(--accent-text)] hover:underline"
                        >
                          <FaRulerCombined size={11} aria-hidden="true" />
                          <span>Size Chart</span>
                        </button>
                      ) : null}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {selectedMerch.sizes.map((size) => {
                        const extra = Number(selectedMerch.size_prices?.[size] || 0)
                        return (
                          <button
                            key={`mob-size-${size}`}
                            type="button"
                            onClick={() => setSelectedSize(size)}
                            className={`min-h-[40px] min-w-[44px] rounded-[4px] px-3 text-xs font-bold transition-colors ${
                              selectedSize === size
                                ? 'bg-[var(--accent-action)] text-[var(--on-primary)]'
                                : 'border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                            }`}
                          >
                            {size}{extra > 0 ? ` (+Rp ${extra.toLocaleString('id-ID')})` : ''}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ) : null}

                <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--text-secondary)]">
                      Jumlah
                    </span>
                    <div className="mt-1 inline-flex items-center gap-2 rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] p-1">
                      <button
                        type="button"
                        disabled={merchQty <= 1}
                        onClick={() => setMerchQty((prev) => Math.max(1, prev - 1))}
                        aria-label="Kurangi jumlah"
                        className="flex h-8 w-8 items-center justify-center rounded-[4px] bg-[var(--bg-surface)] text-[var(--text-primary)] disabled:opacity-40"
                      >
                        <FaMinus size={10} aria-hidden="true" />
                      </button>
                      <span className="w-8 text-center font-mono text-xs font-bold tabular-nums text-[var(--text-primary)]">
                        {merchQty}
                      </span>
                      <button
                        type="button"
                        disabled={selectedMerch.stok && merchQty >= selectedMerch.stok}
                        onClick={() => setMerchQty((prev) => prev + 1)}
                        aria-label="Tambah jumlah"
                        className="flex h-8 w-8 items-center justify-center rounded-[4px] bg-[var(--bg-surface)] text-[var(--text-primary)] disabled:opacity-40"
                      >
                        <FaPlus size={10} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--text-secondary)]">
                      Total
                    </span>
                    <Price value={Number(selectedMerch.harga || 0) * merchQty} size="lg" />
                  </div>
                </div>
              </div>

              <div
                className="shrink-0 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5"
                style={{ paddingBottom: 'calc(0.875rem + env(safe-area-inset-bottom, 0px))' }}
              >
                {selectedMerch.available === false ? (
                  <button
                    type="button"
                    disabled
                    className="ks-zine-btn w-full cursor-not-allowed bg-[var(--bg-surface-alt)] text-[var(--text-muted)] opacity-70"
                  >
                    Barang Tidak Tersedia / Sold Out
                  </button>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={handleAddToCartFromModal}
                      className="ks-zine-btn ks-zine-btn-outline"
                    >
                      <FaShoppingBag size={12} aria-hidden="true" />
                      <span>Keranjang</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleBuyNowFromModal}
                      className="ks-zine-btn ks-zine-btn-solid"
                    >
                      <span>Beli Sekarang</span>
                      <FaArrowRight size={11} aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2 }}
              className="relative z-10 hidden w-full max-w-4xl overflow-hidden rounded-[6px] border border-[var(--border-card)] bg-[var(--bg-surface)] text-[var(--text-primary)] md:flex"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSelectedMerch(null)}
                className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-[4px] border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                aria-label="Tutup"
              >
                <FaTimes size={13} aria-hidden="true" />
              </button>

              <div className="grid w-full grid-cols-12">
                <div className="col-span-5 flex flex-col items-center justify-center border-r border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] p-6">
                  <div className="relative aspect-square w-full overflow-hidden rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                    <img
                      src={selectedMerch.gambar_url ? getAssetPath(selectedMerch.gambar_url) : '/images/merch/jersey.webp'}
                      alt={selectedMerch.nama}
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        e.currentTarget.onerror = null
                        e.currentTarget.src = '/images/merch/jersey.webp'
                      }}
                    />
                  </div>
                </div>

                <div className="col-span-7 flex flex-col justify-between space-y-6 p-7">
                  <div className="space-y-3 pr-10">
                    <span className="inline-block text-xs font-bold uppercase tracking-[0.12em] text-[var(--accent-text)]">
                      {selectedMerch.kategori === 'baju' ? 'Apparel' : 'Accessories'}
                    </span>

                    <h2 className="ks-zine-display text-3xl leading-tight text-[var(--text-primary)]">
                      {selectedMerch.nama}
                    </h2>

                    <div className="flex items-baseline gap-2">
                      <span className="font-mono text-2xl font-bold tabular-nums text-[var(--accent-text)]">
                        Rp {Number(selectedMerch.harga || 0).toLocaleString('id-ID')}
                      </span>
                      <span className="text-xs text-[var(--text-muted)]">/ pcs</span>
                    </div>

                    {selectedMerch.deskripsi ? (
                      <p className="max-h-28 overflow-y-auto pr-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {selectedMerch.deskripsi}
                      </p>
                    ) : null}
                  </div>

                  <div className="space-y-4 border-t border-[var(--border-subtle)] pt-4">
                    {selectedMerch.sizes && selectedMerch.sizes.length > 0 ? (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--text-secondary)]">
                            Pilih Ukuran
                          </span>
                          <button
                            type="button"
                            onClick={() => setShowSizeChart(true)}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent-text)] hover:underline"
                          >
                            <FaRulerCombined size={11} aria-hidden="true" />
                            <span>Size Chart</span>
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {selectedMerch.sizes.map((size) => {
                            const extra = Number(selectedMerch.size_prices?.[size] || 0)
                            return (
                              <button
                                key={`desk-size-${size}`}
                                type="button"
                                onClick={() => setSelectedSize(size)}
                                className={`min-h-[40px] min-w-[48px] rounded-[4px] px-3.5 text-xs font-bold transition-colors ${
                                  selectedSize === size
                                    ? 'bg-[var(--accent-action)] text-[var(--on-primary)]'
                                    : 'border border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                                }`}
                              >
                                {size}{extra > 0 ? ` (+Rp ${extra.toLocaleString('id-ID')})` : ''}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    ) : null}

                    <div className="flex items-center justify-between rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--text-secondary)]">
                          Jumlah
                        </span>
                        <div className="inline-flex items-center gap-2 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
                          <button
                            type="button"
                            disabled={merchQty <= 1}
                            onClick={() => setMerchQty((prev) => Math.max(1, prev - 1))}
                            aria-label="Kurangi jumlah"
                            className="flex h-8 w-8 items-center justify-center rounded-[4px] bg-[var(--bg-canvas)] text-[var(--text-primary)] disabled:opacity-30"
                          >
                            <FaMinus size={10} aria-hidden="true" />
                          </button>
                          <span className="w-8 text-center font-mono text-xs font-bold tabular-nums text-[var(--text-primary)]">
                            {merchQty}
                          </span>
                          <button
                            type="button"
                            disabled={selectedMerch.stok && merchQty >= selectedMerch.stok}
                            onClick={() => setMerchQty((prev) => prev + 1)}
                            aria-label="Tambah jumlah"
                            className="flex h-8 w-8 items-center justify-center rounded-[4px] bg-[var(--bg-canvas)] text-[var(--text-primary)] disabled:opacity-30"
                          >
                            <FaPlus size={10} aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="block text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--text-secondary)]">
                          Subtotal
                        </span>
                        <span className="font-mono text-lg font-bold tabular-nums text-[var(--accent-text)]">
                          Rp {(Number(selectedMerch.harga || 0) * merchQty).toLocaleString('id-ID')}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <button
                      type="button"
                      onClick={handleAddToCartFromModal}
                      className="ks-zine-btn ks-zine-btn-outline"
                    >
                      <FaShoppingBag size={13} aria-hidden="true" />
                      <span>Keranjang</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleBuyNowFromModal}
                      className="ks-zine-btn ks-zine-btn-solid"
                    >
                      <span>Beli Langsung</span>
                      <FaArrowRight size={12} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <SizeChartModal
        isOpen={showSizeChart}
        onClose={() => setShowSizeChart(false)}
        itemName={selectedMerch?.nama}
      />

      <FanOrderHistoryModal />

      <EventGalleryModal event={galleryEvent} onClose={() => setGalleryEvent(null)} />
    </div>
  )
}

export default KSShopPage

