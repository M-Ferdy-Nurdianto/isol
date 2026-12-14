import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FaInstagram, FaYoutube, FaTiktok, FaSpotify, FaWhatsapp } from 'react-icons/fa'
import { FaXTwitter } from 'react-icons/fa6'
import api from '../lib/api'
import { CremaContourOverlay, LatteWaveDivider, RisingSteam } from './ui/CoffeePatterns'

const KSFooter = ({ config: propConfig }) => {
  const [config, setConfig] = useState(propConfig || {})
  const [socialLinks, setSocialLinks] = useState([])

  useEffect(() => {
    let isMounted = true
    api.get('/config').then((res) => {
      if (!isMounted) return
      const data = res.data?.data || {}

      let footerSettings = {}
      try { footerSettings = JSON.parse(data.footer_settings) || {} } catch (e) { footerSettings = {} }
      setConfig((prev) => ({ ...prev, ...footerSettings }))

      let parsedSocials = []
      try { parsedSocials = JSON.parse(data.social_links) || [] } catch (e) { parsedSocials = [] }
      setSocialLinks(parsedSocials)
    }).catch(console.error)
    return () => { isMounted = false }
  }, [])

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'About Us', href: '/about' },
    { name: 'Shop', href: '/shop' },
    { name: 'Music', href: '/music' },
  ]

  const getPlatformIcon = (platform) => {
    switch (platform.toLowerCase()) {
      case 'instagram': return FaInstagram
      case 'twitter':
      case 'twitter / x':
      case 'x': return FaXTwitter
      case 'youtube': return FaYoutube
      case 'tiktok': return FaTiktok
      case 'spotify': return FaSpotify
      case 'whatsapp': return FaWhatsapp
      default: return FaInstagram
    }
  }

  const displaySocials = socialLinks.filter((item) => item && item.url && item.url.trim() !== '')
  const year = new Date().getFullYear()

  return (
    <footer className="relative overflow-hidden bg-[var(--bg-contrast-band)] text-[var(--text-on-dark)] dark:bg-[var(--background)]">
      <LatteWaveDivider bgClass="bg-[var(--bg-canvas)]" fillClass="fill-[var(--bg-contrast-band)] dark:fill-[var(--background)]" variant="a" />
      <CremaContourOverlay />
      <RisingSteam className="absolute right-8 top-16 h-44 w-36 text-[#E9D8C3]" />

      <div className="relative z-10 mx-auto max-w-[1400px] px-6 pt-10 lg:px-10 lg:pt-14">
        <div className="grid gap-10 border-b border-[#F5EFE6]/15 pb-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr] lg:gap-12">
          <div>
            <Link to="/" className="inline-flex items-baseline gap-1" aria-label="Kohi Sekai, beranda">
              <span className="font-display text-3xl font-black leading-none tracking-[-0.04em] text-[#F5EFE6]">KOHI</span>
              <span className="font-display text-3xl font-black leading-none tracking-[-0.04em] text-[#E8A15C] italic">SEKAI</span>
            </Link>
            {config?.tagline && (
              <p className="mt-2 text-[10px] font-black uppercase tracking-[0.24em] text-[#C9B8A4]">
                {config.tagline}
              </p>
            )}
            {config?.brand_description && (
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#C9B8A4]">
                {config.brand_description}
              </p>
            )}

            {config?.location && (
              <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#F5EFE6]/25 px-3 py-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E8A15C]" aria-hidden="true" />
                <span className="text-[9px] font-black uppercase tracking-[0.2em] text-[#C9B8A4]">
                  {config.location}
                </span>
              </div>
            )}
          </div>

          <div>
            <h4 className="text-[10px] font-black uppercase tracking-[0.26em] text-[#E8A15C]">Navigasi</h4>
            <ul className="mt-4 space-y-2.5">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="group inline-flex items-center gap-2 text-sm font-semibold text-[#C9B8A4] transition-colors hover:text-[#F5EFE6]"
                  >
                    <span className="h-px w-0 bg-[#E8A15C] transition-all group-hover:w-3" aria-hidden="true" />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] font-black uppercase tracking-[0.26em] text-[#E8A15C]">Ikuti Kami</h4>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              {displaySocials.map(({ platform, url }) => {
                const Icon = getPlatformIcon(platform)
                let label = platform
                if (label.toLowerCase().includes('twitter')) label = 'X'

                return (
                  <a
                    key={platform}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    title={label}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#F5EFE6]/20 px-3 text-[10px] font-black uppercase tracking-[0.1em] text-[#C9B8A4] transition-colors hover:border-[#E8A15C] hover:text-[#F5EFE6]"
                  >
                    <Icon size={13} aria-hidden="true" />
                    <span className="truncate">{label}</span>
                  </a>
                )
              })}
              {displaySocials.length === 0 && (
                <p className="col-span-2 text-[11px] leading-relaxed text-[#C9B8A4]/70">
                  Kanal sosial belum diatur di CMS.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-b border-[#F5EFE6]/10 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#C9B8A4]/70">
            {config?.copyright_text || `© ${year} KOHI SEKAI. ALL RIGHTS RESERVED.`}
          </p>
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#C9B8A4]/60">
            <a
              href={config?.creator_url || 'https://instagram.com/ikifer'}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#F5EFE6]"
            >
              {(!config?.creator_text || config.creator_text === 'Created by @ikifer') ? '@ikifer' : config.creator_text}
            </a>
            <span aria-hidden="true">·</span>
            <Link to="/admin/login" className="transition-colors hover:text-[#E8A15C]">
              Login Staff
            </Link>
          </div>
        </div>
      </div>

      <div className="relative overflow-hidden pt-4" aria-hidden="true">
        <p className="whitespace-nowrap text-center font-display text-[19vw] font-black leading-[0.72] tracking-[-0.06em] text-[#F5EFE6]/[0.055] sm:text-[18vw]">
          KOHI SEKAI
        </p>
      </div>
    </footer>
  )
}

export default KSFooter
