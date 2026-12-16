import { Link, useLocation } from 'react-router-dom'
import {
  FaHome,
  FaUsers,
  FaStore,
  FaMusic,
  FaUser,
  FaSun,
  FaMoon,
  FaShoppingBag,
} from 'react-icons/fa'
import { useTheme } from '../context/ThemeContext'
import { useFanAuth } from '../context/FanAuthContext'
import { useMerchCart } from '../context/MerchCartContext'
import { useUI } from '../context/UIContext'
import { getAssetPath } from '../lib/pathUtils'
import FanOrderHistoryModal from './auth/FanOrderHistoryModal'

const KSHeader = () => {
  const location = useLocation()
  const { theme, toggleTheme } = useTheme()
  const { isLoggedIn, fanUser } = useFanAuth()
  const { isCartOpen, openCart, totalItems } = useMerchCart()
  const { isBottomNavHidden } = useUI()

  const shouldHideBottomNav =
    isBottomNavHidden ||
    isCartOpen ||
    location.pathname.startsWith('/checkout') ||
    location.pathname.startsWith('/merch-checkout')

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'About Us', href: '/about' },
    { name: 'Shop', href: '/shop' },
    { name: 'Music', href: '/music' },
  ]

  const bottomTabs = [
    { name: 'Home', href: '/', icon: FaHome },
    { name: 'About', href: '/about', icon: FaUsers },
    { name: 'Shop', href: '/shop', icon: FaStore },
    { name: 'Music', href: '/music', icon: FaMusic },
    { name: 'Profil', href: isLoggedIn ? '/profile' : '/login', icon: FaUser },
  ]

  const isActive = (href) => {
    if (href === '/') return location.pathname === '/'
    return location.pathname.startsWith(href)
  }

  const isTabActive = (tab) => {
    if (tab.name === 'Profil') {
      return location.pathname.startsWith('/profile') || location.pathname.startsWith('/login')
    }
    return isActive(tab.href)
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

      {!shouldHideBottomNav && (
        <div
          className="md:hidden fixed bottom-0 inset-x-0 z-50 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 pt-1.5"
          style={{ paddingBottom: 'calc(6px + env(safe-area-inset-bottom, 0px))' }}
        >
          <nav aria-label="Mobile Navigation" className="grid grid-cols-5 gap-1">
            {bottomTabs.map((tab) => {
              const active = isTabActive(tab)
              const Icon = tab.icon

              return (
                <Link
                  key={tab.name}
                  to={tab.href}
                  aria-label={tab.name}
                  className={`relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-[4px] text-[10px] font-semibold transition-colors ${active
                    ? 'bg-[var(--bg-surface)] text-[var(--accent-text)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]'
                    }`}
                >
                  {active ? (
                    <span className="absolute inset-x-2 top-0 h-[2px] bg-[var(--accent-action)]" aria-hidden="true" />
                  ) : null}
                  {tab.name === 'Profil' && isLoggedIn && fanUser?.image_url ? (
                    <img
                      src={getAssetPath(fanUser.image_url)}
                      alt="Profil"
                      className="h-4 w-4 rounded-[2px] object-cover"
                    />
                  ) : (
                    <Icon size={14} aria-hidden="true" />
                  )}
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.04em]">{tab.name}</span>
                </Link>
              )
            })}
          </nav>
        </div>
      )}

      <FanOrderHistoryModal />
    </>
  )
}

export default KSHeader
