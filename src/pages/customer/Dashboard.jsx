import { Link } from 'react-router-dom';
import { PlusCircle, Wallet as WalletIcon, Activity, CheckCircle2, CalendarX } from 'lucide-react';
import { PageHeader, StatCard, ServiceIcon, Skeleton, EmptyState, ProviderCard } from '../../components/common/ui.jsx';
import ProviderModal from '../../components/common/ProviderModal.jsx';
import { BookingRow } from '../../components/common/shared.jsx';
import { useState } from 'react';
import { useFetch } from '../../hooks/useFetch.js';
import { useBookProvider } from '../../hooks/useBookProvider.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLang } from '../../context/LangContext.jsx';
import { useNotifications } from '../../context/NotificationContext.jsx';
import { get } from '../../services/api.js';
import { money } from '../../utils/format.js';

export default function CustomerDashboard() {
  const { user } = useAuth(); const { t, loc } = useLang(); const { items } = useNotifications(); const book = useBookProvider(); const [open, setOpen] = useState(null);
  const wallet = useFetch(() => get('/wallet'), []);
  const active = useFetch(() => get('/bookings/my', { active: 'true', limit: 5 }), [], { live: true });
  const recent = useFetch(() => get('/bookings/my', { limit: 5 }), [], { live: true });
  const done = useFetch(() => get('/bookings/my', { status: 'COMPLETED', limit: 1 }), [], { live: true });
  const services = useFetch(() => get('/services'), []);
  const pros = useFetch(() => get('/providers', { sort: 'rating', limit: 3 }), []);
  return (
    <>
      <PageHeader title={t('dash.welcome', 'Welcome, {name}', { name: user.name.split(' ')[0] })} subtitle={t('dash.customerSub', 'Here is what is happening with your bookings.')} action={<Link to="/customer/book" className="btn-primary"><PlusCircle className="h-4 w-4" />{t('dash.quick', 'Quick booking')}</Link>} />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={WalletIcon} label={t('nav.wallet', 'Wallet')} value={wallet.data ? money(wallet.data.balance) : '…'} tone="gold" />
        <StatCard icon={Activity} label={t('dash.active', 'Active bookings')} value={active.meta?.total ?? '…'} tone="sky" />
        <StatCard icon={CheckCircle2} label={t('dash.completed', 'Completed')} value={done.meta?.total ?? '…'} />
      </div>

      <h2 className="mb-3 mt-10 text-lg font-bold">{t('dash.services', 'Book a service')}</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {services.loading ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-24" />) : services.data?.slice(0, 12).map((s) => (
          <Link key={s._id} to={`/customer/book?category=${s._id}`} className="card flex flex-col items-center gap-2 p-4 text-center text-sm font-medium transition hover:-translate-y-0.5 hover:shadow-lift"><span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-light text-brand"><ServiceIcon name={s.icon} className="h-5 w-5" /></span>{loc(s)}</Link>))}
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <section><h2 className="mb-3 text-lg font-bold">{t('dash.activeList', 'Active bookings')}</h2>
          {active.loading ? <Skeleton className="h-24" /> : !active.data?.length ? <EmptyState icon={CalendarX} title={t('booking.none', 'No bookings yet')} text={t('dash.noActive', 'Nothing active right now.')} /> : <div className="space-y-3">{active.data.map((b) => <BookingRow key={b._id} b={b} base="/customer/bookings" />)}</div>}</section>
        <section><div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">{t('dash.recent', 'Recent bookings')}</h2><Link to="/customer/bookings" className="text-sm font-semibold text-brand">{t('common.seeAll', 'See all')}</Link></div>
          {recent.loading ? <Skeleton className="h-24" /> : !recent.data?.length ? <EmptyState icon={CalendarX} title={t('booking.none', 'No bookings yet')} /> : <div className="space-y-3">{recent.data.map((b) => <BookingRow key={b._id} b={b} base="/customer/bookings" />)}</div>}</section>
      </div>

      {pros.data?.length > 0 && <><h2 className="mb-3 mt-10 text-lg font-bold">{t('dash.recommended', 'Recommended for you')}</h2><div className="grid gap-5 md:grid-cols-3">{pros.data.map((p) => <ProviderCard key={p.id} p={p} onOpen={setOpen} onBook={(x) => book({ provider: x })} />)}</div></>}
      {items.length > 0 && <><h2 className="mb-3 mt-10 text-lg font-bold">{t('notifications.title', 'Notifications')}</h2><div className="card divide-y divide-line">{items.slice(0, 3).map((n) => <div key={n._id} className="p-4 text-sm"><p className="font-semibold">{n.title}</p><p className="text-ink/60">{n.message}</p></div>)}</div></>}
      {open && <ProviderModal provider={open} onClose={() => setOpen(null)} onBook={(x) => book({ provider: x })} />}
    </>
  );
}
