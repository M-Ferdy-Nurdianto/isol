import { FaDiscord, FaFacebook, FaInstagram, FaSpotify, FaTiktok, FaWhatsapp, FaYoutube } from 'react-icons/fa'
import { FaXTwitter } from 'react-icons/fa6'

export function socialIcon(platform) {
  const key = String(platform || '').toLowerCase()
  if (key.includes('instagram')) return FaInstagram
  if (key.includes('youtube')) return FaYoutube
  if (key.includes('tiktok')) return FaTiktok
  if (key.includes('spotify')) return FaSpotify
  if (key.includes('whatsapp')) return FaWhatsapp
  if (key.includes('discord')) return FaDiscord
  if (key.includes('facebook') || key === 'fb') return FaFacebook
  if (key.includes('twitter') || key === 'x') return FaXTwitter
  return null
}

export function socialLabel(entry) {
  const platform = String(entry?.platform || '').toLowerCase()
  if (platform.includes('twitter')) return 'X'
  return entry?.platform || 'Kanal'
}

export function formatSocialName(entry) {
  const label = socialLabel(entry)
  const lower = String(label || '').toLowerCase()
  if (lower === 'instagram') return 'Instagram'
  if (lower === 'tiktok') return 'TikTok'
  if (lower === 'youtube') return 'YouTube'
  if (lower === 'spotify') return 'Spotify'
  if (lower === 'whatsapp') return 'WhatsApp'
  if (lower === 'discord') return 'Discord'
  if (lower === 'facebook' || lower === 'fb') return 'Facebook'
  if (lower === 'x' || lower === 'twitter' || lower === 'twitter / x') return 'X'
  return label.charAt(0).toUpperCase() + label.slice(1)
}

export function normalizeSocialUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim()
  if (!trimmed) return ''
  if (/^(https?:\/\/|mailto:|tel:)/i.test(trimmed)) return trimmed
  return `https://${trimmed.replace(/^\/+/, '')}`
}

export function parseSocialLinks(rawLinks) {
  let list = rawLinks
  if (typeof list === 'string') {
    try {
      list = JSON.parse(list)
    } catch {
      list = []
    }
  }
  return Array.isArray(list) ? list : []
}

export function findSocialUrl(rawLinks, platformKeyword) {
  const keyword = String(platformKeyword || '').toLowerCase()
  const list = parseSocialLinks(rawLinks)
  const entry = list.find((item) => {
    const plat = String(item?.platform || '').toLowerCase()
    return plat.includes(keyword) && Boolean(normalizeSocialUrl(item?.url))
  })
  return entry ? normalizeSocialUrl(entry.url) : ''
}

export function whatsappLink(phone) {
  const digits = String(phone || '').replace(/\D/g, '')
  return digits ? `https://wa.me/${digits}` : null
}
