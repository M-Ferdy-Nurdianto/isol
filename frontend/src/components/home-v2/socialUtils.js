import { FaInstagram, FaSpotify, FaTiktok, FaWhatsapp, FaYoutube } from 'react-icons/fa'
import { FaXTwitter } from 'react-icons/fa6'

export function socialIcon(platform) {
  const key = String(platform || '').toLowerCase()
  if (key.includes('instagram')) return FaInstagram
  if (key.includes('youtube')) return FaYoutube
  if (key.includes('tiktok')) return FaTiktok
  if (key.includes('spotify')) return FaSpotify
  if (key.includes('whatsapp')) return FaWhatsapp
  if (key.includes('twitter') || key === 'x') return FaXTwitter
  return null
}

export function socialLabel(entry) {
  const platform = String(entry?.platform || '').toLowerCase()
  if (platform.includes('twitter')) return 'X'
  return entry?.platform || 'Kanal'
}

export function whatsappLink(phone) {
  const digits = String(phone || '').replace(/\D/g, '')
  return digits ? `https://wa.me/${digits}` : null
}
