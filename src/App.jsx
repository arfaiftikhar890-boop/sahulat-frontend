import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import PublicLayout from './components/layout/PublicLayout.jsx';
import DashboardLayout from './components/layout/DashboardLayout.jsx';
import { NotificationsPage, ProfilePage } from './components/common/shared.jsx';
import Landing from './pages/public/Landing.jsx';
import Services from './pages/public/Services.jsx';
import ServiceDetail from './pages/public/ServiceDetail.jsx';
import Track from './pages/public/Track.jsx';
import Login from './pages/auth/Login.jsx';
import Register from './pages/auth/Register.jsx';
import CustomerDashboard from './pages/customer/Dashboard.jsx';
import Book from './pages/customer/Book.jsx';
import { CustomerBookings, CustomerBookingDetail } from './pages/customer/Bookings.jsx';
import Wallet from './pages/customer/Wallet.jsx';
import Receipt from './pages/customer/Receipt.jsx';
import ProviderDashboard from './pages/provider/Dashboard.jsx';
import Apply from './pages/provider/Apply.jsx';
import { ProviderJobs, ProviderJobDetail } from './pages/provider/Jobs.jsx';
import Earnings from './pages/provider/Earnings.jsx';
import ProviderProfilePage from './pages/provider/Profile.jsx';
import AdminDashboard from './pages/admin/Dashboard.jsx';
import { AdminProviders, AdminProviderDetail } from './pages/admin/Providers.jsx';
import AdminBookings from './pages/admin/Bookings.jsx';
import AdminUsers from './pages/admin/Users.jsx';
import Analytics from './pages/admin/Analytics.jsx';
import Reports from './pages/admin/Reports.jsx';

const Guard = ({ role, children }) => <ProtectedRoute roles={[role]}>{children}</ProtectedRoute>;

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/services" element={<Services />} />
        <Route path="/services/:id" element={<ServiceDetail />} />
        <Route path="/track" element={<Track />} />
        <Route path="/track/:trackingNumber" element={<Track />} />
      </Route>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/customer" element={<Guard role="CUSTOMER"><DashboardLayout /></Guard>}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<CustomerDashboard />} />
        <Route path="book" element={<Book />} />
        <Route path="bookings" element={<CustomerBookings />} />
        <Route path="bookings/:id" element={<CustomerBookingDetail />} />
        <Route path="wallet" element={<Wallet />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="receipt/:id" element={<Receipt />} />
      </Route>

      <Route path="/provider" element={<Guard role="PROVIDER"><DashboardLayout /></Guard>}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<ProviderDashboard />} />
        <Route path="apply" element={<Apply />} />
        <Route path="jobs" element={<ProviderJobs />} />
        <Route path="jobs/:id" element={<ProviderJobDetail />} />
        <Route path="earnings" element={<Earnings />} />
        <Route path="profile" element={<ProviderProfilePage />} />
        <Route path="notifications" element={<NotificationsPage />} />
      </Route>

      <Route path="/admin" element={<Guard role="ADMIN"><DashboardLayout /></Guard>}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="providers" element={<AdminProviders />} />
        <Route path="providers/:id" element={<AdminProviderDetail />} />
        <Route path="bookings" element={<AdminBookings />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="reports" element={<Reports />} />
        <Route path="notifications" element={<NotificationsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
