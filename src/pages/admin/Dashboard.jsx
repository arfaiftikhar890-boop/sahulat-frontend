import { Link } from 'react-router-dom';
import { Users, UserCheck, ShieldCheck, Clock, ClipboardList, Activity, CheckCircle2, XCircle, Banknote, Wrench } from 'lucide-react';
import { PageHeader, StatCard, Skeleton, ErrorState, StatusBadge } from '../../components/common/ui.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useLang } from '../../context/LangContext.jsx';
import { get } from '../../services/api.js';
import { money, fmtDateTime } from '../../utils/format.js';

export default function AdminDashboard() {
  const { t, lang, loc } = useLang();
  const { data: d, loading, error, reload } = useFetch(() => get('/admin/dashboard'), [], { live: true });
  return (
    <>
      <PageHeader title={t('nav.dashboard', 'Dashboard')} subtitle={t('admin.sub', 'Marketplace overview, updated live.')} action={d?.pendingApplications > 0 && <Link to="/admin/providers?status=PENDING" className="btn-primary">{t('admin.review', 'Review {n} applications', { n: d.pendingApplications })}</Link>} />
      {error ? <ErrorState message={error} onRetry={reload} /> : loading ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 9 }).map((_, i) => <Skeleton key={i} className="h-24" />)}</div> : (<>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard icon={Users} label={t('admin.customers', 'Customers')} value={d.customers} />
          <StatCard icon={Wrench} label={t('admin.providers', 'Providers')} value={d.providers} tone="sky" />
          <StatCard icon={ShieldCheck} label={t('admin.verified', 'Verified providers')} value={d.verifiedProviders} />
          <StatCard icon={Clock} label={t('admin.pending', 'Pending applications')} value={d.pendingApplications} tone="gold" />
          <StatCard icon={ClipboardList} label={t('admin.totalBookings', 'Total bookings')} value={d.totalBookings} tone="violet" />
          <StatCard icon={Activity} label={t('dash.active', 'Active bookings')} value={d.activeBookings} tone="sky" />
          <StatCard icon={CheckCircle2} label={t('dash.completed', 'Completed')} value={d.completedBookings} />
          <StatCard icon={XCircle} label={t('admin.cancelled', 'Cancelled')} value={d.cancelledBookings} tone="rose" />
          <StatCard icon={Banknote} label={t('admin.revenue', 'Revenue (simulated)')} value={money(d.revenue)} tone="gold" />
        </div>
        <h2 className="mb-3 mt-8 text-lg font-bold">{t('admin.latest', 'Latest bookings')}</h2>
        <div className="card divide-y divide-line">{d.recentBookings.map((b) => (
          <div key={b._id} className="flex flex-wrap items-center gap-3 p-4 text-sm"><span className="font-semibold">{b.trackingNumber}</span><span className="flex-1 text-ink/60">{loc(b.category)} · {b.city}</span><span className="text-xs text-ink/40">{fmtDateTime(b.createdAt, lang)}</span><span className="font-semibold">{money(b.price)}</span><StatusBadge status={b.status} /></div>))}</div>
      </>)}
    </>
  );
}
