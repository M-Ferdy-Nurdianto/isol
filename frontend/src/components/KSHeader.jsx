import { Link, useLocation } from 'react-router-dom'
import {
  FaUser,
  FaSun,
  FaMoon,
  FaShoppingBag,
} from 'react-icons/fa'
import { useTheme } from '../context/ThemeContext'
import { useFanAuth } from '../context/FanAuthContext'
import { useMerchCart } from '../context/MerchCartContext'
import { getAssetPath } from '../lib/pathUtils'
import FanOrderHistoryModal from './auth/FanOrderHistoryModal'
import MobileBottomNav from '../mobile/components/layout/MobileBottomNav'

const KSHeader = () => {
  const location = useLocation()
  const { theme, toggleTheme } = useTheme()
  const { isLoggedIn, fanUser } = useFanAuth()
  const { openCart, totalItems } = useMerchCart()

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'About Us', href: '/about' },
    { name: 'Shop', href: '/shop' },
    { name: 'Music', href: '/music' },
  ]

  const isActive = (href) => {
    if (href === '/') return location.pathname === '/'
    return location.pathname.startsWith(href)
  }

  return (
    <>
      <header className="hidden md:block sticky top-0 inset-x-0 z-50 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <div className="mx-auto flex h-16 max-w-[1380px] items-center justify-between gap-6 px-6 lg:px-10">
          <Link
            to="/"
            className="flex shrink-0 items-center transition-opacity hover:opacity-85"
            aria-label="Kohi Sekai, beranda"
          >
            <span className="whitespace-nowrap font-display text-2xl font-extrabold tracking-[0.02em] leading-none text-[var(--text-primary)]">
              KOHI<span className="text-[var(--accent-primary)]">SEKAI</span>
            </span>
          </Link>

          <nav className="flex items-center gap-1" aria-label="Navigasi utama">
            {navLinks.map((link) => {
              const active = isActive(link.href)
              return (
                <Link
                  key={link.href}
                  to={link.href}
                  onClick={(e) => {
                    if (e.detail > 0) e.currentTarget.blur()
                  }}
                  className={`whitespace-nowrap rounded-[4px] px-4 py-2 text-xs font-bold uppercase tracking-[0.1em] transition-colors focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] ${active
                    ? 'bg-[var(--accent-action)] text-[var(--on-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'
                    }`}
                >
                  {link.name}
                </Link>
              )
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-10 items-center gap-2 whitespace-nowrap rounded-[4px] bg-[var(--bg-surface)] px-3.5 text-xs font-bold uppercase tracking-[0.08em] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              aria-label="Ganti Mode Terang atau Gelap"
              title="Ganti Tema"
            >
              {theme === 'dark' ? <FaSun size={12} aria-hidden="true" /> : <FaMoon size={12} aria-hidden="true" />}
              <span>{theme === 'dark' ? 'Dark' : 'Light'}</span>
            </button>

            <button
              type="button"
              data-cart-icon
              onClick={openCart}
              className="flex h-10 items-center gap-2 whitespace-nowrap rounded-[4px] bg-[var(--bg-surface)] px-3.5 text-xs font-bold uppercase tracking-[0.08em] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              aria-label="Keranjang Belanja"
              title="Buka Keranjang"
            >
              <FaShoppingBag size={12} aria-hidden="true" />
              <span className="tabular-nums">Cart ({totalItems})</span>
            </button>

            <Link
              to={isLoggedIn ? '/profile' : '/login'}
              className="flex h-10 items-center gap-2 whitespace-nowrap rounded-[4px] bg-[var(--bg-surface-alt)] px-4 text-xs font-bold uppercase tracking-[0.08em] text-[var(--text-primary)] transition-colors hover:bg-[var(--accent-action)] hover:text-[var(--on-primary)]"
              aria-label={isLoggedIn ? 'Profil Penggemar' : 'Masuk'}
            >
              {isLoggedIn && fanUser?.image_url ? (
                <img
                  src={getAssetPath(fanUser.image_url)}
                  alt={fanUser?.nama || 'Profil'}
                  className="h-5 w-5 rounded-[2px] object-cover"
                />
              ) : (
                <FaUser size={11} aria-hidden="true" />
              )}
              <span>{isLoggedIn ? 'Profil' : 'Login'}</span>
            </Link>
          </div>
        </div>
      </header>

      <header
        className="md:hidden sticky top-0 inset-x-0 z-50 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 text-[var(--text-primary)]"
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        <div className="flex h-14 items-center justify-between gap-2">
          <Link to="/" className="inline-flex min-h-[44px] items-center" aria-label="Kohi Sekai, beranda">
            <span className="font-display text-xl font-extrabold tracking-[0.02em] leading-none text-[var(--text-primary)]">
              KOHI<span className="text-[var(--accent-primary)]">SEKAI</span>
            </span>
          </Link>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              data-cart-icon
              onClick={openCart}
              className="relative flex h-11 min-w-[44px] items-center justify-center gap-1.5 rounded-[4px] bg-[var(--bg-surface)] px-3 text-xs font-bold text-[var(--text-primary)]"
              aria-label="Keranjang Belanja"
            >
              <FaShoppingBag size={12} aria-hidden="true" />
              <span className="tabular-nums">{totalItems}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-11 w-11 items-center justify-center rounded-[4px] bg-[var(--bg-surface)] text-[var(--text-primary)]"
              aria-label="Ganti Tema"
            >
              {theme === 'dark' ? <FaSun size={13} aria-hidden="true" /> : <FaMoon size={13} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      <MobileBottomNav />

      <FanOrderHistoryModal />
    </>
  )
}

export default KSHeader
