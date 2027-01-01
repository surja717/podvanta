import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { LandingPage } from './pages/LandingPage'
import { ForPodcastersPage } from './pages/ForPodcastersPage'
import { ForClippersPage } from './pages/ForClippersPage'
import { HowItWorksPage } from './pages/HowItWorksPage'
import { PricingPage } from './pages/PricingPage'
import { AboutPage } from './pages/AboutPage'
import { ContactPage } from './pages/ContactPage'
import { AuthPage } from './pages/AuthPage'
import { AuthCallbackPage } from './pages/AuthCallbackPage'
import { DashboardPage } from './pages/DashboardPage'
import { PublicBookingPage } from './pages/PublicBookingPage'
import { GuestBookingFormPage } from './pages/GuestBookingFormPage'
import { BookingConfirmationPage } from './pages/BookingConfirmationPage'
import { AvailabilityPage } from './pages/AvailabilityPage'
import { BookingsPage } from './pages/BookingsPage'
import { ProfileSettingsPage } from './pages/ProfileSettingsPage'
import { AdminEmailsPage } from './pages/AdminEmailsPage'
import { BlogPage } from './pages/BlogPage'
import { AuthProvider } from './contexts/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'

function ScrollToHash() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1))
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' })
        return
      }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToHash />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/for-podcasters" element={<ForPodcastersPage />} />
          <Route path="/for-clippers" element={<ForClippersPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:slug" element={<BlogPage />} />

          {/* Auth */}
          <Route path="/auth/signin" element={<AuthPage mode="signin" />} />
          <Route path="/auth/signup" element={<AuthPage mode="signup" />} />
          <Route path="/auth/forgot-password" element={<AuthPage mode="forgot" />} />
          <Route path="/auth/verify" element={<AuthPage mode="verify" />} />
          <Route path="/auth/callback" element={<AuthCallbackPage />} />

          {/* Public Guest Booking Flow */}
          <Route path="/book/:slug" element={<PublicBookingPage />} />
          <Route path="/book/:slug/form" element={<GuestBookingFormPage />} />
          <Route path="/book/:slug/confirmed" element={<BookingConfirmationPage />} />

          {/* Host Dashboard (Protected) */}
          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/dashboard/bookings" element={<ProtectedRoute><BookingsPage /></ProtectedRoute>} />
          <Route path="/dashboard/availability" element={<ProtectedRoute><AvailabilityPage /></ProtectedRoute>} />
          <Route path="/dashboard/profile" element={<ProtectedRoute><ProfileSettingsPage /></ProtectedRoute>} />
          <Route path="/dashboard/settings" element={<ProtectedRoute><ProfileSettingsPage /></ProtectedRoute>} />
          <Route path="/dashboard/admin/emails" element={<ProtectedRoute><AdminEmailsPage /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
