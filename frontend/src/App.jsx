import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { useEffect, Suspense, lazy } from 'react'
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
                  <ScrollToTop />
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
                  <Suspense fallback={<LoadingSpinner />}>
                    <Routes>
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