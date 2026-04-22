import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { LanguageProvider } from './context/LanguageContext'
import { WifiOff } from 'lucide-react'
import { AccessibilityProvider } from './context/AccessibilityContext'
import LanguageSelect from './pages/LanguageSelect'
import MainMenu from './pages/MainMenu'
import ServiceScreen from './pages/ServiceScreen'
import LodgeComplaint from './pages/LodgeComplaint'
import TrackStatus from './pages/TrackStatus'
import QRDisplay from './pages/QRDisplay'
import ComplaintForm from './pages/ComplaintForm'
import ComplaintReview from './pages/ComplaintReview'
import SuccessScreen from './pages/SuccessScreen'
import PayBillFlow from './pages/PayBillFlow'
import NewConnectionFlow from './pages/NewConnectionFlow'
import Header from './components/Header'
import AccessibilityBar from './components/AccessibilityBar'
import RouteAnnouncer from './components/RouteAnnouncer'

function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(!navigator.onLine)

  useEffect(() => {
    const handleOnline = () => setIsOffline(false)
    const handleOffline = () => setIsOffline(true)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  if (!isOffline) return null

  return (
    <div className="bg-red-600 text-white font-bold py-2 px-4 flex items-center justify-center gap-2 z-[60] relative">
      <WifiOff className="w-5 h-5" />
      <span>System Offline. Data will sync automatically when network is restored.</span>
    </div>
  )
}

function App() {
  return (
    <LanguageProvider>
      <AccessibilityProvider>
        <BrowserRouter>
        {/* Skip-to-content for accessibility */}
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        <div className="h-screen flex flex-col overflow-hidden">
          <OfflineBanner />
          <AccessibilityBar />
          <Header />
          <RouteAnnouncer />
          <main id="main-content" role="main" className="flex-1 overflow-hidden">
            <Routes>
              {/* Kiosk terminal screens */}
              <Route path="/" element={<LanguageSelect />} />
              <Route path="/home" element={<MainMenu />} />
              <Route path="/service/:serviceId" element={<ServiceScreen />} />
              <Route path="/service/:serviceId/pay" element={<PayBillFlow />} />
              <Route path="/service/:serviceId/new" element={<NewConnectionFlow />} />
              <Route path="/service/:serviceId/complaint" element={<LodgeComplaint />} />
              <Route path="/service/:serviceId/trackStatus" element={<TrackStatus />} />
              <Route path="/qr/:sessionId" element={<QRDisplay />} />
              <Route path="/review/:sessionId" element={<ComplaintReview />} />

              {/* Mobile screens (after QR scan) */}
              <Route path="/report/:sessionId" element={<ComplaintForm />} />
              <Route path="/success/:trackingId" element={<SuccessScreen />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
      </AccessibilityProvider>
    </LanguageProvider>
  )
}

export default App
