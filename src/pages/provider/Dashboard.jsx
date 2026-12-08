import { Link } from 'react-router-dom';
import { Briefcase, Inbox, PlayCircle, CheckCircle2, Banknote, Star, AlertTriangle, ShieldCheck, Clock } from 'lucide-react';
import { PageHeader, StatCard, Skeleton, ErrorState, EmptyState } from '../../components/common/ui.jsx';
import { BookingRow } from '../../components/common/shared.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLang } from '../../context/LangContext.jsx';
import { get } from '../../services/api.js';
import { money } from '../../utils/format.js';

export function ProfileStatusBanner({ status, reason, suspended }) {
  const { t } = useLang();
  if (suspended) return <div className="mb-6 flex gap-3 rounded-2xl bg-rose-50 p-4 text-rose-800"><AlertTriangle className="h-5 w-5 shrink-0" /><p className="text-sm">{t('provider.suspended', 'Your provider profile is suspended. Contact support to resume receiving bookings.')}</p></div>;
  if (!status) return <div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl bg-amber-50 p-4 text-amber-900"><AlertTriangle className="h-5 w-5" /><p className="flex-1 text-sm">{t('provider.needApply', 'Complete your application to start receiving bookings.')}</p><Link to="/provider/apply" className="btn-primary">{t('provider.applyNow', 'Apply now')}</Link></div>;
  if (status === 'PENDING') return <div className="mb-6 flex gap-3 rounded-2xl bg-amber-50 p-4 text-amber-900"><Clock className="h-5 w-5 shrink-0" /><p className="text-sm">{t('provider.pendingMsg', 'Your documents are under review. You will be notified as soon as you are verified.')}</p></div>;
  if (status === 'REJECTED') return <div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl bg-rose-50 p-4 text-rose-800"><AlertTriangle className="h-5 w-5" /><p className="flex-1 text-sm">{t('provider.rejectedMsg', 'Your application was rejected.')} {reason}</p><Link to="/provider/apply" className="btn-primary">{t('provider.reapply', 'Re-apply')}</Link></div>;
  return <div className="mb-6 flex gap-3 rounded-2xl bg-brand-light p-4 text-brand-dark"><ShieldCheck className="h-5 w-5 shrink-0" /><p className="text-sm font-medium">{t('provider.verifiedMsg', 'You are verified. New jobs in your area appear instantly.')}</p></div>;
}

export default function ProviderDashboard() {
  const { user, providerProfile } = useAuth(); const { t } = useLang();
  const { data: d, loading, error, reload } = useFetch(() => get('/providers/dashboard'), [], { live: true });
  return (
    <>
      <PageHeader title={t('dash.welcome', 'Welcome, {name}', { name: user.name.split(' ')[0] })} subtitle={t('dash.providerSub', 'Your jobs and earnings at a glance.')} action={<Link to="/provider/jobs" className="btn-primary">{t('dash.viewJobs', 'View jobs')}</Link>} />
      <ProfileStatusBanner status={providerProfile?.status} reason={providerProfile?.rejectionReason} suspended={providerProfile?.isSuspended} />
      {error ? <ErrorState message={error} onRetry={reload} /> : loading ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-24" />)}</div> : (<>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard icon={Briefcase} label={t('dash.totalJobs', 'Total jobs')} value={d.totalJobs} />
          <StatCard icon={Inbox} label={t('dash.pending', 'Pending requests')} value={d.pendingRequests} tone="gold" />
          <StatCard icon={CheckCircle2} label={t('dash.accepted', 'Accepted jobs')} value={d.accepted} tone="sky" />
          <StatCard icon={PlayCircle} label={t('dash.activeJobs', 'Active jobs')} value={d.active} tone="violet" />
          <StatCard icon={CheckCircle2} label={t('dash.completed', 'Completed')} value={d.completed} />
          <StatCard icon={Banknote} label={t('dash.earnings', 'Total earnings (simulated)')} value={money(d.earnings)} tone="gold" />
        </div>
        <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm shadow-card"><Star className="h-4 w-4 fill-accent text-accent" /><span className="font-semibold">{d.ratingAvg ? d.ratingAvg.toFixed(1) : '—'}</span><span className="text-ink/50">{t('dash.avgRating', 'average rating')} ({d.ratingCount})</span></div>
        <h2 className="mb-3 mt-8 text-lg font-bold">{t('dash.activity', 'Recent activity')}</h2>
        {!d.recent.length ? <EmptyState icon={Inbox} title={t('jobs.none', 'No jobs yet')} text={t('jobs.noneText', 'New requests that match your category and city will show up here.')} /> : <div className="space-y-3">{d.recent.map((b) => <BookingRow key={b._id} b={b} base="/provider/jobs" />)}</div>}
      </>)}
    </>
  );
}
