import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Menu, X, Mail, Phone, MapPin } from 'lucide-react';
import { Logo } from '../common/ui.jsx';
import LangSwitch from '../common/LangSwitch.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLang } from '../../context/LangContext.jsx';
import { dashboardPath } from '../../utils/format.js';

function Navbar() {
  const { user } = useAuth(); const { t } = useLang(); const [open, setOpen] = useState(false); const nav = useNavigate();
  const links = [['/services', t('nav.services', 'Services')], ['/#how', t('nav.how', 'How it works')], ['/track/SH', t('nav.track', 'Track booking')]];
  const cls = ({ isActive }) => `text-sm font-medium hover:text-brand ${isActive ? 'text-brand' : 'text-ink/70'}`;
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-7 md:flex">
          <NavLink to="/services" className={cls}>{t('nav.services', 'Services')}</NavLink>
          <a href="/#how" className="text-sm font-medium text-ink/70 hover:text-brand">{t('nav.how', 'How it works')}</a>
          <button onClick={() => nav('/track/lookup')} className="text-sm font-medium text-ink/70 hover:text-brand">{t('nav.track', 'Track booking')}</button>
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <LangSwitch />
          {user ? <Link to={dashboardPath(user.role)} className="btn-primary">{t('nav.myDashboard', 'My dashboard')}</Link> : (<>
            <Link to="/login" className="btn-outline">{t('nav.login', 'Log in')}</Link>
            <Link to="/register" className="btn-primary">{t('nav.register', 'Sign up')}</Link></>)}
        </div>
        <button className="rounded-xl border border-line p-2 md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
      </div>
      {open && (
        <div className="space-y-1 border-t border-line bg-white px-4 py-4 md:hidden" onClick={() => setOpen(false)}>
          {links.map(([to, label]) => <Link key={label} to={to === '/track/SH' ? '/track/lookup' : to} className="block rounded-xl px-3 py-2.5 font-medium hover:bg-brand-light">{label}</Link>)}
          <div className="flex flex-wrap items-center gap-3 pt-3"><LangSwitch />
            {user ? <Link to={dashboardPath(user.role)} className="btn-primary">{t('nav.myDashboard', 'My dashboard')}</Link> : (<><Link to="/login" className="btn-outline">{t('nav.login', 'Log in')}</Link><Link to="/register" className="btn-primary">{t('nav.register', 'Sign up')}</Link></>)}
          </div>
        </div>
      )}
    </header>
  );
}

function Footer() {
  const { t } = useLang();
  return (
    <footer className="mt-24 bg-ink text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2"><Logo light /><p className="mt-4 max-w-sm text-sm text-white/70">{t('footer.about', 'Sahulat brings trusted home services, healthcare and everyday help together, so every household in Pakistan can book with confidence.')}</p></div>
        <div><p className="mb-3 font-semibold">{t('footer.explore', 'Explore')}</p><ul className="space-y-2 text-sm text-white/70">
          <li><Link to="/services" className="hover:text-white">{t('nav.services', 'Services')}</Link></li><li><Link to="/register" className="hover:text-white">{t('footer.join', 'Join as a provider')}</Link></li><li><Link to="/track/lookup" className="hover:text-white">{t('nav.track', 'Track booking')}</Link></li></ul></div>
        <div><p className="mb-3 font-semibold">{t('footer.contact', 'Contact')}</p><ul className="space-y-2 text-sm text-white/70">
          <li className="flex items-center gap-2"><Mail className="h-4 w-4" />hello@sahulat.pk</li><li className="flex items-center gap-2"><Phone className="h-4 w-4" />+92 300 1234567</li><li className="flex items-center gap-2"><MapPin className="h-4 w-4" />Karachi, Pakistan</li></ul></div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-white/50">© {new Date().getFullYear()} Sahulat. {t('footer.rights', 'Hackathon prototype — payments are simulated.')}</div>
    </footer>
  );
}

export default function PublicLayout() {
  return <div className="flex min-h-screen flex-col"><Navbar /><main className="flex-1"><Outlet /></main><Footer /></div>;
}
