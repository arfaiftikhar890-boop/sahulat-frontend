import { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import { Menu, X, LayoutDashboard, CalendarCheck, Wallet, Bell, User, Briefcase, Banknote, ShieldCheck, Users, BarChart3, FileDown, LogOut, PlusCircle, ClipboardList, Home } from 'lucide-react';
import toast from 'react-hot-toast';
import { Logo } from '../common/ui.jsx';
import LangSwitch from '../common/LangSwitch.jsx';
import NotificationBell from '../common/NotificationBell.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLang } from '../../context/LangContext.jsx';

const MENUS = (t) => ({
  CUSTOMER: [
    ['/customer/dashboard', LayoutDashboard, t('nav.dashboard', 'Dashboard')], ['/customer/book', PlusCircle, t('nav.newBooking', 'New booking')], ['/customer/bookings', CalendarCheck, t('nav.bookings', 'My bookings')],
    ['/customer/wallet', Wallet, t('nav.wallet', 'Wallet')], ['/customer/notifications', Bell, t('notifications.title', 'Notifications')], ['/customer/profile', User, t('nav.profile', 'Profile')]],
  PROVIDER: [
    ['/provider/dashboard', LayoutDashboard, t('nav.dashboard', 'Dashboard')], ['/provider/jobs', Briefcase, t('nav.jobs', 'Jobs')], ['/provider/earnings', Banknote, t('nav.earnings', 'Earnings')],
    ['/provider/notifications', Bell, t('notifications.title', 'Notifications')], ['/provider/profile', User, t('nav.profile', 'Profile')]],
  ADMIN: [
    ['/admin/dashboard', LayoutDashboard, t('nav.dashboard', 'Dashboard')], ['/admin/providers', ShieldCheck, t('nav.providers', 'Providers')], ['/admin/bookings', ClipboardList, t('nav.allBookings', 'Bookings')],
    ['/admin/users', Users, t('nav.users', 'Users')], ['/admin/analytics', BarChart3, t('nav.analytics', 'Analytics')], ['/admin/reports', FileDown, t('nav.reports', 'Reports')], ['/admin/notifications', Bell, t('notifications.title', 'Notifications')]],
});

export default function DashboardLayout() {
  const { user, logout } = useAuth(); const { t } = useLang(); const nav = useNavigate(); const [open, setOpen] = useState(false);
  const items = MENUS(t)[user.role];
  const doLogout = async () => { await logout(); toast.success(t('auth.loggedOut', 'You have been logged out')); nav('/'); };
  const side = (
    <div className="flex h-full flex-col">
      <div className="px-5 py-5"><Logo to="/" /></div>
      <nav className="flex-1 space-y-1 px-3">
        {items.map(([to, Icon, label]) => (
          <NavLink key={to} to={to} onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-brand text-white shadow-lift' : 'text-ink/70 hover:bg-brand-light hover:text-brand-dark'}`}>
            <Icon className="h-5 w-5" />{label}
          </NavLink>))}
      </nav>
      <div className="space-y-1 border-t border-line p-3">
        <Link to="/" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink/70 hover:bg-brand-light"><Home className="h-5 w-5" />{t('nav.home', 'Home')}</Link>
        <button onClick={doLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50"><LogOut className="h-5 w-5" />{t('nav.logout', 'Log out')}</button>
      </div>
    </div>
  );
  return (
    <div className="min-h-screen lg:flex">
      <aside className="hidden w-64 shrink-0 border-e border-line bg-white print:hidden lg:block"><div className="sticky top-0 h-screen">{side}</div></aside>
      {open && <div className="fixed inset-0 z-50 lg:hidden"><div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} /><aside className="absolute inset-y-0 start-0 w-72 bg-white shadow-2xl">{side}</aside></div>}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-white/85 px-4 backdrop-blur print:hidden sm:px-8">
          <button className="rounded-xl border border-line p-2 lg:hidden" onClick={() => setOpen(true)} aria-label="Menu">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
          <p className="hidden text-sm text-ink/60 sm:block">{t('common.hello', 'Hello,')} <span className="font-semibold text-ink">{user.name}</span></p>
          <div className="ms-auto flex items-center gap-3"><LangSwitch /><NotificationBell /></div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8"><Outlet /></main>
      </div>
    </div>
  );
}
