import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/AppShell';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PollingProvider } from './context/PollingContext';
import { ToastProvider } from './context/ToastContext';
import { AdminAnalyticsPage } from './pages/AdminAnalyticsPage';
import { AdminProvidersPage } from './pages/AdminProvidersPage';
import { AvailabilityPage } from './pages/AvailabilityPage';
import { BookingsPage } from './pages/BookingsPage';
import { DashboardPage } from './pages/DashboardPage';
import { HelpFaqPage } from './pages/HelpFaqPage';
import { LoginPage } from './pages/LoginPage';
import { MyServicesPage } from './pages/MyServicesPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { PublicTrackPage } from './pages/PublicTrackPage';
import { ReceiptPage } from './pages/ReceiptPage';
import { ServicesPage } from './pages/ServicesPage';
import { SettingsPage } from './pages/SettingsPage';
import { SignupPage } from './pages/SignupPage';
import { VerificationPage } from './pages/VerificationPage';
import { WalletPage } from './pages/WalletPage';

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F7FB]">
        <div className="w-9 h-9 rounded-full border-3 border-[#605BFF]/20 border-t-[#605BFF] animate-spin" />
      </div>
    );
  }
  return <Navigate to={user ? '/dashboard' : '/login'} replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/track" element={<PublicTrackPage />} />
      <Route path="/track/:trackingNumber" element={<PublicTrackPage />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/services"
        element={
          <ProtectedRoute>
            <ServicesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/bookings"
        element={
          <ProtectedRoute>
            <BookingsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/bookings/:id/receipt"
        element={
          <ProtectedRoute>
            <ReceiptPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/wallet"
        element={
          <ProtectedRoute allowedRoles={['customer', 'provider']}>
            <WalletPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/notifications"
        element={
          <ProtectedRoute>
            <NotificationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/verification"
        element={
          <ProtectedRoute allowedRoles={['provider']}>
            <VerificationPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/availability"
        element={
          <ProtectedRoute allowedRoles={['provider']}>
            <AvailabilityPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/my-services"
        element={
          <ProtectedRoute allowedRoles={['provider']}>
            <MyServicesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/providers"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminProvidersPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/analytics"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminAnalyticsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/help"
        element={
          <ProtectedRoute>
            <HelpFaqPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <SettingsPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <PollingProvider>
            <AppRoutes />
          </PollingProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
