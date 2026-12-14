import { Link, useLocation } from 'react-router-dom'
import { motion } from 'motion/react'
import { FaHome, FaUsers, FaStore, FaMusic, FaUser, FaSun, FaMoon, FaShoppingBag } from 'react-icons/fa'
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
      {/* =========================================================================
          DESKTOP FLOATING ISLAND NAVBAR (hidden md:flex)
          Floating island pill without screen-wide background strip
          ========================================================================= */}
      <header className="hidden md:flex fixed top-0 inset-x-0 z-50 justify-center px-6 pt-4 pointer-events-none bg-transparent border-none shadow-none">
        <div className="relative w-full max-w-4xl lg:max-w-5xl pointer-events-auto">
          <nav 
            className="w-full rounded-full border px-6 h-14 flex items-center justify-between transition-all duration-300 relative z-50 bg-[#FFFDF9] dark:bg-[#342B23] border-[#1C130E]/30 dark:border-[#46392F] shadow-[0_12px_28px_rgba(28,19,14,0.14)] dark:shadow-lg dark:shadow-black/25"
          >
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 group flex-shrink-0" aria-label="Kohi Sekai, beranda">
              <div className="relative">
                <span className="text-xl font-black tracking-tighter text-[#1C130E] dark:text-text-primary group-hover:text-primary transition-colors duration-200">
                  KOHI
                </span>
                <span className="text-xl font-black tracking-tighter text-primary">
                  SEKAI
                </span>
              </div>
            </Link>

            {/* Desktop Navigation - Centered Pill Group */}
            <div 
              className="flex items-center gap-1 p-1 rounded-full border transition-all duration-200 bg-[#E8DDD0] dark:bg-[#28211B] border-[#1C130E]/20 dark:border-[#3E3228]"
            >
              {navLinks.map((link) => {
                const active = isActive(link.href)
                return (
                  <Link
                    key={link.href}
                    to={link.href}
                    className={`relative px-4 py-1.5 text-xs font-semibold tracking-wider uppercase transition-colors duration-200 rounded-full ${
                      active
                        ? 'bg-[var(--primary)] text-white shadow-sm'
                        : 'text-[#5C4738] dark:text-[#B0A599] hover:text-[#1C130E] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10'
                    }`}
                  >
                    <span className="relative z-10">{link.name}</span>
                  </Link>
                )
              })}
            </div>

            {/* Actions: Theme Toggle, Cart & Fan Profile */}
            <div className="flex items-center gap-2.5 flex-shrink-0">
              {/* Cart Button */}
              <button
                type="button"
                data-cart-icon
                onClick={openCart}
                className="relative w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 border bg-[#E8DDD0] dark:bg-[#28211B] border-[#1C130E]/20 dark:border-[#3E3228] text-[#5C4738] dark:text-[#B0A599] hover:text-[#1C130E] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10"
                aria-label="Keranjang Belanja"
                title="Buka Keranjang"
              >
                <FaShoppingBag size={13} />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[var(--accent-primary)] text-white text-[9px] font-mono font-black flex items-center justify-center shadow-md animate-pulse">
                    {totalItems}
                  </span>
                )}
              </button>

              {/* Theme Toggle Button */}
              <button
                onClick={toggleTheme}
                className="w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 border bg-[#E8DDD0] dark:bg-[#28211B] border-[#1C130E]/20 dark:border-[#3E3228] text-[#5C4738] dark:text-[#B0A599] hover:text-[#1C130E] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <FaSun size={14} /> : <FaMoon size={14} />}
              </button>

              {/* Fan User Button */}
              <Link
                to={isLoggedIn ? "/profile" : "/login"}
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 border bg-[#E8DDD0] dark:bg-[#28211B] border-[#1C130E]/20 dark:border-[#3E3228] hover:bg-black/5 dark:hover:bg-white/10 overflow-hidden ${
                  isLoggedIn 
                    ? 'text-primary' 
                    : 'text-[#5C4738] dark:text-white hover:text-[#1C130E]'
                }`}
                aria-label="Profil Penggemar"
              >
                {isLoggedIn && fanUser?.image_url ? (
                  <img 
                    src={getAssetPath(fanUser.image_url)} 
                    alt={fanUser?.nama || 'Profil'} 
                    className="w-full h-full object-cover" 
                    onError={(e) => { e.currentTarget.style.display = 'none'; if (e.currentTarget.nextElementSibling) e.currentTarget.nextElementSibling.style.display = 'inline-block'; }}
                  />
                ) : null}
                <FaUser size={13} style={{ display: isLoggedIn && fanUser?.image_url ? 'none' : 'inline-block' }} />
              </Link>
            </div>
          </nav>
        </div>
      </header>

      {/* =========================================================================
          MOBILE TOP BAR (md:hidden)
          Brand Logo di kiri + Tombol Ganti Tema di ATAS KANAN SAJA
          Warna Selaras & Sedikit Lebih Terang (#28211B)
          ========================================================================= */}
      <header className="md:hidden fixed top-0 inset-x-0 z-50 flex items-center justify-between px-4 pt-3 pb-2.5 bg-[#FFFDF9] dark:bg-[#28211B] border-b border-[#1C130E]/20 dark:border-[#3E3228] shadow-[0_4px_14px_rgba(28,19,14,0.08)] dark:shadow-sm">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2 group flex-shrink-0" aria-label="Kohi Sekai, beranda">
          <div className="relative">
            <span className="text-lg font-black tracking-tighter text-[#1C130E] dark:text-text-primary">
              KOHI <span className="text-primary">SEKAI</span>
            </span>
          </div>
        </Link>

        {/* Top Right Controls: Cart Button (always visible on mobile) & Theme Toggle */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            data-cart-icon
            onClick={openCart}
            className="relative w-9 h-9 rounded-full flex items-center justify-center border bg-[#E8DDD0] dark:bg-[#342B23] border-[#1C130E]/20 dark:border-[#46392F] text-primary active:scale-95 transition-transform shadow-sm"
            aria-label="Keranjang Belanja"
            title="Keranjang Belanja"
          >
            <FaShoppingBag size={13} />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[var(--accent-primary)] text-white text-[9px] font-mono font-black flex items-center justify-center shadow-md animate-pulse">
                {totalItems}
              </span>
            )}
          </button>

          {/* Tombol Ganti Tema - Di Atas Kanan Saja */}
          <button
            type="button"
            onClick={toggleTheme}
            className="w-9 h-9 rounded-full flex items-center justify-center border bg-[#E8DDD0] dark:bg-[#342B23] border-[#1C130E]/20 dark:border-[#46392F] text-[#5C4738] dark:text-[#B0A599] active:scale-95 transition-transform shadow-sm"
            aria-label="Ganti Tema"
            title="Ganti Tema"
          >
            {theme === 'dark' ? <FaSun size={14} className="text-[#E8944A]" /> : <FaMoon size={14} className="text-[#5C4738]" />}
          </button>
        </div>
      </header>

      {/* =========================================================================
          MOBILE FLOATING CIRCLE CAPSULE BOTTOM NAVBAR (md:hidden)
          Icon Only (Tanpa Teks) + Shop Icon Store + Safe Area Padding
          Warna Selaras & Sedikit Lebih Terang (#28211B)
          Disembunyikan otomatis bila ada sheet, checkout, atau overlay aksi aktif
          ========================================================================= */}
      {!shouldHideBottomNav && (
        <div 
          className="md:hidden fixed bottom-4 inset-x-0 z-50 flex justify-center px-4 pointer-events-none"
          style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        >
          <nav
            aria-label="Mobile Navigation"
            className="pointer-events-auto w-full max-w-[320px] rounded-full p-1.5 flex items-center justify-between border bg-[#FFFDF9] dark:bg-[#28211B] border-[#1C130E]/25 dark:border-[#3E3228] shadow-[0_14px_30px_rgba(28,19,14,0.18)] dark:shadow-2xl dark:shadow-black/60"
          >
            {bottomTabs.map((tab) => {
              const active = isTabActive(tab)
              const Icon = tab.icon

              return (
                <Link
                  key={tab.name}
                  to={tab.href}
                  aria-label={tab.name}
                  title={tab.name}
                  style={active ? { backgroundColor: 'var(--primary)', color: '#ffffff' } : {}}
                  className={`w-11 h-11 flex items-center justify-center rounded-full transition-all duration-200 active:scale-95 ${
                    active
                      ? 'shadow-md shadow-primary/30 text-white font-black'
                      : 'text-[#5C4738] dark:text-[#B0A599] hover:text-[#1C130E] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                >
                  {tab.name === 'Profil' && isLoggedIn && fanUser?.image_url ? (
                    <div className="w-6 h-6 rounded-full overflow-hidden border border-current shrink-0">
                      <img 
                        src={getAssetPath(fanUser.image_url)} 
                        alt="PP" 
                        className="w-full h-full object-cover" 
                        onError={(e) => { e.currentTarget.style.display = 'none'; if (e.currentTarget.nextElementSibling) e.currentTarget.nextElementSibling.style.display = 'block'; }}
                      />
                      <Icon size={18} style={{ display: 'none' }} />
                    </div>
                  ) : (
                    <Icon size={18} />
                  )}
                </Link>
              )
            })}
          </nav>
        </div>
      )}

      {/* Global Modal for Fan Order History */}
      <FanOrderHistoryModal />
    </>
  )
}

export default KSHeader
