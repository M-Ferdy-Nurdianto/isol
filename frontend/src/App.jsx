import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import { useEffect, useRef, Suspense, lazy } from 'react'
import { ReactLenis } from 'lenis/react'
import 'lenis/dist/lenis.css'
import { MotionConfig, AnimatePresence, motion, useReducedMotion } from 'motion/react'
import AOS from 'aos'
import { ToastContainer, Zoom } from 'react-toastify'
import { RBToastContainer } from './components/ui/RBToast'
import GlobalLoadingOverlay from './components/ui/GlobalLoadingOverlay'
import LoadingSpinner from './components/LoadingSpinner'

// Core Public Tab Pages - Eagerly loaded for instantaneous, zero-animation native transitions
import KSHomePage from './pages/KSHomePage'
import KSAboutPage from './pages/KSAboutPage'
import KSShopPage from './pages/KSShopPage'
import KSMusicPage from './pages/KSMusicPage'
import KSProfilePage from './pages/KSProfilePage'
import KSLoginPage from './pages/KSLoginPage'

// Auxiliary & Admin Pages - Lazy loaded on demand
const KSCheckoutPage = lazy(() => import('./pages/KSCheckoutPage'))
const KSMerchCheckoutPage = lazy(() => import('./pages/KSMerchCheckoutPage'))
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'))
const KSUserOTSPage = lazy(() => import('./pages/KSUserOTSPage'))
const KSMagicLoginPage = lazy(() => import('./pages/KSMagicLoginPage'))

// Admin Pages
const AdminPage = lazy(() => import('./pages/AdminPage'))
const AdminLogin = lazy(() => import('./pages/AdminLogin'))

import { ThemeProvider } from './context/ThemeContext'
import { UIProvider } from './context/UIContext'
import { FlyToCartProvider } from './context/FlyToCartContext'
import { MerchCartProvider } from './context/MerchCartContext'
import MerchCartDrawer from './components/cart/MerchCartDrawer'
import { FanAuthProvider } from './context/FanAuthContext'
import { MaintenanceProvider, useMaintenance } from './context/MaintenanceContext'
import MaintenanceScreen from './components/MaintenanceScreen'
import MaintenanceAdminBadge from './components/MaintenanceAdminBadge'
import { getValidAdminToken } from './lib/authSession'
import ScrollToTop from './components/common/ScrollToTop'
import KSHeader from './components/KSHeader'

function LenisFrameDriver({ lenisRef, enabled }) {
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    if (!enabled || reduceMotion) return undefined

    if (lenisRef.current?.lenis) {
      window.__lenis = lenisRef.current.lenis
    }

    function update(time) {
      lenisRef.current?.lenis?.raf(time)
    }

    // Lenis is driven by this frame loop instead of its own autoRaf.
    let rafId = requestAnimationFrame(function loop(time) {
      update(time)
      rafId = requestAnimationFrame(loop)
    })
    return () => {
      cancelAnimationFrame(rafId)
      if (window.__lenis === lenisRef.current?.lenis) delete window.__lenis
    }
  }, [lenisRef, enabled, reduceMotion])

  return null
}

function AnimatedRoutes() {
  const location = useLocation()
  const reduceMotion = useReducedMotion()
  const isAdmin = location.pathname.startsWith('/admin')

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={isAdmin ? 'admin' : location.pathname}
        initial={reduceMotion || isAdmin ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduceMotion || isAdmin ? undefined : { opacity: 0, y: -4 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      >
        <Suspense fallback={<LoadingSpinner />}>
          <Routes location={location}>
            {/* Kohi Sekai Public Routes */}
            <Route path="/" element={<MaintenanceGuard><KSHomePage /></MaintenanceGuard>} />
            <Route path="/about" element={<MaintenanceGuard><KSAboutPage /></MaintenanceGuard>} />
            <Route path="/shop" element={<MaintenanceGuard><KSShopPage /></MaintenanceGuard>} />
            <Route path="/checkout/merch" element={<MaintenanceGuard><KSMerchCheckoutPage /></MaintenanceGuard>} />
            <Route path="/merch-checkout" element={<MaintenanceGuard><KSMerchCheckoutPage /></MaintenanceGuard>} />
            <Route path="/checkout" element={<MaintenanceGuard><KSCheckoutPage /></MaintenanceGuard>} />
            <Route path="/checkout/:eventId" element={<MaintenanceGuard><KSCheckoutPage /></MaintenanceGuard>} />
            <Route path="/music" element={<MaintenanceGuard><KSMusicPage /></MaintenanceGuard>} />
            <Route path="/login" element={<KSLoginPage />} />
            <Route path="/profile" element={<MaintenanceGuard><KSProfilePage /></MaintenanceGuard>} />
            <Route path="/ots" element={<MaintenanceGuard><KSUserOTSPage /></MaintenanceGuard>} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/magic-login" element={<KSMagicLoginPage />} />

            {/* Admin Portal Routes */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminPage />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  )
}

function AppShell() {
  const { pathname } = useLocation()
  const lenisRef = useRef(null)
  const reduceMotion = useReducedMotion()
  const { isMaintenance, loading: maintenanceLoading } = useMaintenance()
  const isAdminUser = Boolean(getValidAdminToken())
  const enableLenis = !pathname.startsWith('/admin') && !reduceMotion
  const showHeader =
    !pathname.startsWith('/admin') &&
    !pathname.startsWith('/reset-password') &&
    !pathname.startsWith('/magic-login') &&
    !(isMaintenance && !isAdminUser) &&
    !maintenanceLoading

  const content = (
    <>
      <LenisFrameDriver lenisRef={lenisRef} enabled={enableLenis} />
      <ScrollToTop />
      {showHeader ? <KSHeader /> : null}
      <MaintenanceAdminBadge />
      <MerchCartDrawer />
      <RBToastContainer />
      <ToastContainer
        position="bottom-center"
        autoClose={1500}
        hideProgressBar={true}
        newestOnTop={true}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
        transition={Zoom}
        toastStyle={{ backgroundColor: 'transparent', boxShadow: 'none', padding: 0 }}
      />
      <AnimatedRoutes />
    </>
  )

  if (!enableLenis) {
    return content
  }

  return (
    <ReactLenis root options={{ autoRaf: false, duration: 1.05, smoothWheel: true, anchors: true }} ref={lenisRef}>
      {content}
    </ReactLenis>
  )
}

function MaintenanceGuard({ children }) {
  const { isMaintenance, maintenanceMessage, maintenanceEstimatedEnd, loading } = useMaintenance()
  const isAdmin = Boolean(getValidAdminToken())

  if (loading) {
    return <LoadingSpinner />
  }

  if (isMaintenance && !isAdmin) {
    return <MaintenanceScreen message={maintenanceMessage} estimatedEnd={maintenanceEstimatedEnd} />
  }

  return children
}

function App() {
  useEffect(() => {
    AOS.init({
      duration: 1000,
      once: false,
      mirror: true,
      easing: 'ease-out-cubic',
      offset: 100,
    })

    // Preload checkout chunks in background for instantaneous checkout transitions
    if (typeof window !== 'undefined') {
      const schedule = window.requestIdleCallback || ((cb) => setTimeout(cb, 100))
      schedule(() => {
        import('./pages/KSCheckoutPage')
        import('./pages/KSMerchCheckoutPage')
      })
    }
  }, [])

  return (
    <ThemeProvider>
      <UIProvider>
        <GlobalLoadingOverlay />
        <MaintenanceProvider>
          <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <FanAuthProvider>
              <FlyToCartProvider>
                <MerchCartProvider>
                  <MotionConfig reducedMotion="user">
                    <AppShell />
                  </MotionConfig>
                </MerchCartProvider>
              </FlyToCartProvider>
            </FanAuthProvider>
          </Router>
        </MaintenanceProvider>
      </UIProvider>
    </ThemeProvider>
  )
}

export default App