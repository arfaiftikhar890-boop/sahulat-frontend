import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Briefcase } from 'lucide-react';
import { PageHeader, EmptyState, ErrorState, SkeletonList, Pagination, ConfirmDialog, StatusBadge } from '../../components/common/ui.jsx';
import BookingView from '../../components/common/BookingView.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useLang } from '../../context/LangContext.jsx';
import { get, patch, errMsg } from '../../services/api.js';
import { fmtDate, money } from '../../utils/format.js';

export function ProviderJobs() {
  const { t, lang, loc } = useLang(); const [scope, setScope] = useState('requests'); const [page, setPage] = useState(1); const [accept, setAccept] = useState(null); const [busy, setBusy] = useState(false);
  const { data, meta, loading, error, reload } = useFetch(() => get('/providers/jobs', { scope, page, limit: 8 }), [scope, page], { live: true });
  const TABS = [['requests', t('jobs.requests', 'Requests')], ['active', t('jobs.active', 'Active')], ['history', t('jobs.history', 'History')]];
  const doAccept = async () => { setBusy(true); try { await patch(`/bookings/${accept._id}/status`, { status: 'ACCEPTED' }); toast.success(t('jobs.accepted', 'Job accepted')); setAccept(null); reload(); } catch (e) { toast.error(errMsg(e)); setAccept(null); reload(); } finally { setBusy(false); } };
  return (
    <>
      <PageHeader title={t('nav.jobs', 'Jobs')} />
      <div className="mb-5 flex gap-2">{TABS.map(([k, l]) => <button key={k} onClick={() => { setScope(k); setPage(1); }} className={`rounded-full border px-4 py-2 text-sm font-medium ${scope === k ? 'border-brand bg-brand text-white' : 'border-line bg-white hover:bg-brand-light'}`}>{l}</button>)}</div>
      {error ? <ErrorState message={error} onRetry={reload} /> : loading ? <SkeletonList /> : !data.length ? <EmptyState icon={Briefcase} title={t('jobs.none', 'No jobs yet')} text={t('jobs.noneText', 'New requests that match your category and city will show up here.')} /> : (
        <div className="space-y-3">{data.map((b) => (
          <div key={b._id} className="card flex flex-wrap items-center gap-4 p-4">
            <Link to={`/provider/jobs/${b._id}`} className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-ink/50">{b.trackingNumber}</p><p className="truncate font-semibold">{loc(b.category)}</p>
              <p className="truncate text-sm text-ink/60">{fmtDate(b.preferredDate, lang)} · {b.timeSlot} · {b.area}, {b.city}</p>
            </Link>
            <span className="font-semibold">{money(b.price)}</span><StatusBadge status={b.status} />
            {scope === 'requests' && <button className="btn-primary px-4 py-2" onClick={() => setAccept(b)}>{t('act.accept', 'Accept job')}</button>}
            <Link to={`/provider/jobs/${b._id}`} className="btn-outline px-4 py-2">{t('common.view', 'View')}</Link>
          </div>))}<Pagination meta={meta} onPage={setPage} /></div>)}
      <ConfirmDialog open={!!accept} busy={busy} title={t('act.accept', 'Accept job')} message={t('jobs.acceptMsg', 'You commit to this time slot. The customer is notified immediately.')} onClose={() => setAccept(null)} onConfirm={doAccept} />
    </>
  );
}

export function ProviderJobDetail() {
  const { id } = useParams(); const { t } = useLang();
  return <><Link to="/provider/jobs" className="mb-4 inline-block text-sm font-semibold text-brand">← {t('nav.jobs', 'Jobs')}</Link><BookingView id={id} /></>;
}
