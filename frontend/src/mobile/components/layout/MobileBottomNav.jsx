import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { LuHouse, LuMusic, LuStore, LuUser, LuUsers } from 'react-icons/lu'
import { useFanAuth } from '../../../context/FanAuthContext'
import { useMerchCart } from '../../../context/MerchCartContext'
import { useUI } from '../../../context/UIContext'
import { getAssetPath } from '../../../lib/pathUtils'

export default function MobileBottomNav() {
  const location = useLocation()
  const { isLoggedIn, fanUser } = useFanAuth()
  const { isCartOpen } = useMerchCart()
  const { isBottomNavHidden } = useUI()

  const shouldHideBottomNav =
    isBottomNavHidden ||
    isCartOpen ||
    location.pathname.startsWith('/checkout') ||
    location.pathname.startsWith('/merch-checkout')

  const bottomTabs = [
    { name: 'Home', href: '/', icon: LuHouse },
    { name: 'About', href: '/about', icon: LuUsers },
    { name: 'Shop', href: '/shop', icon: LuStore },
    { name: 'Music', href: '/music', icon: LuMusic },
    { name: 'Profil', href: isLoggedIn ? '/profile' : '/login', icon: LuUser },
  ]

  const isTabActive = (tab) => {
    if (tab.name === 'Profil') {
      return location.pathname.startsWith('/profile') || location.pathname.startsWith('/login')
    }
    if (tab.href === '/') return location.pathname === '/'
    return location.pathname.startsWith(tab.href)
  }

  const activeIndex = bottomTabs.findIndex((tab) => isTabActive(tab))
  const [indicatorIndex, setIndicatorIndex] = useState(() => (activeIndex >= 0 ? activeIndex : 0))

  useEffect(() => {
    if (activeIndex >= 0) {
      setIndicatorIndex(activeIndex)
    }
  }, [activeIndex])

  if (shouldHideBottomNav) return null

  return (
    <nav
      aria-label="Mobile Navigation"
      className="ks-mobile-bottom-nav md:hidden"
    >
      <div className="ks-mobile-bottom-nav-inner">
        <div
          className="ks-mobile-bottom-indicator"
          style={{
            transform: `translateX(calc(${indicatorIndex} * 100%))`,
            opacity: activeIndex >= 0 ? 1 : 0,
          }}
          aria-hidden="true"
        >
          <span className="ks-mobile-bottom-indicator-bar" />
        </div>

        {bottomTabs.map((tab) => {
          const active = isTabActive(tab)
          const Icon = tab.icon

          return (
            <Link
              key={tab.name}
              to={tab.href}
              aria-label={tab.name}
              aria-current={active ? 'page' : undefined}
              className={`ks-mobile-tab ${active ? 'is-active' : ''}`}
            >
              <span className="ks-mobile-tab-content">
                <span className="ks-mobile-tab-icon">
                  {tab.name === 'Profil' && isLoggedIn && fanUser?.image_url ? (
                    <img
                      src={getAssetPath(fanUser.image_url)}
                      alt="Profil"
                      className={`h-5 w-5 rounded-[2px] object-cover ${
                        active ? 'ring-1 ring-[var(--accent-action)]' : ''
                      }`}
                    />
                  ) : (
                    <Icon size={20} strokeWidth={active ? 2.2 : 1.75} aria-hidden="true" />
                  )}
                </span>
                <span className="ks-mobile-tab-label">{tab.name}</span>
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
