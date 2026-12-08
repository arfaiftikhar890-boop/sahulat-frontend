import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ShieldQuestion, FileText, ExternalLink } from 'lucide-react';
import { PageHeader, EmptyState, ErrorState, SkeletonList, Pagination, StatusBadge, ConfirmDialog, Field, Skeleton, Stars } from '../../components/common/ui.jsx';
import { useFetch, useDebounce } from '../../hooks/useFetch.js';
import { useLang } from '../../context/LangContext.jsx';
import { get, patch, errMsg } from '../../services/api.js';
import { fmtDate } from '../../utils/format.js';

export function AdminProviders() {
  const { t, loc } = useLang(); const nav = useNavigate(); const [params, setParams] = useSearchParams();
  const [status, setStatus] = useState(params.get('status') || ''); const [q, setQ] = useState(''); const [page, setPage] = useState(1); const dq = useDebounce(q);
  const { data, meta, loading, error, reload } = useFetch(() => get('/admin/providers', { status: status || undefined, q: dq || undefined, page, limit: 10 }), [status, dq, page], { live: true });
  const TABS = [['', t('common.all', 'All')], ['PENDING', t('status.PENDING', 'Pending')], ['VERIFIED', t('status.VERIFIED', 'Verified')], ['REJECTED', t('status.REJECTED', 'Rejected')]];
  return (
    <>
      <PageHeader title={t('nav.providers', 'Providers')} subtitle={t('admin.provSub', 'Review applications and manage providers.')} />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="flex gap-2">{TABS.map(([k, l]) => <button key={k} onClick={() => { setStatus(k); setPage(1); setParams(k ? { status: k } : {}); }} className={`rounded-full border px-4 py-2 text-sm font-medium ${status === k ? 'border-brand bg-brand text-white' : 'border-line bg-white hover:bg-brand-light'}`}>{l}</button>)}</div>
        <input className="input max-w-xs" placeholder={t('admin.searchProv', 'Search name or email')} value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
      </div>
      {error ? <ErrorState message={error} onRetry={reload} /> : loading ? <SkeletonList /> : !data.length ? <EmptyState icon={ShieldQuestion} title={t('admin.noProv', 'No providers match')} /> : (
        <div className="card overflow-x-auto"><table className="w-full min-w-[640px] text-sm">
          <thead className="border-b border-line text-start text-xs text-ink/50"><tr>{[t('booking.provider', 'Provider'), t('provider.category', 'Service category'), t('common.city', 'City'), t('admin.applied', 'Applied'), t('common.status', 'Status')].map((h) => <th key={h} className="px-4 py-3 text-start font-medium">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-line">{data.map((p) => (
            <tr key={p.id} className="cursor-pointer hover:bg-surface" onClick={() => nav(`/admin/providers/${p.id}`)}>
              <td className="px-4 py-3"><p className="font-semibold">{p.user?.name}</p><p className="text-xs text-ink/50">{p.user?.email}</p></td>
              <td className="px-4 py-3">{p.categories?.map((c) => loc(c)).join(', ')}</td><td className="px-4 py-3">{p.area}, {p.city}</td><td className="px-4 py-3">{fmtDate(p.createdAt)}</td>
              <td className="px-4 py-3"><div className="flex flex-wrap gap-1"><StatusBadge status={p.status} />{p.isSuspended && <StatusBadge status="SUSPENDED" />}</div></td></tr>))}</tbody></table></div>)}
      <Pagination meta={meta} onPage={setPage} />
    </>
  );
}

export function AdminProviderDetail() {
  const { id } = useParams(); const { t, loc } = useLang(); const [dlg, setDlg] = useState(null); const [reason, setReason] = useState(''); const [busy, setBusy] = useState(false);
  const { data: p, loading, error, reload } = useFetch(() => get(`/admin/providers/${id}`), [id]);
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading) return <Skeleton className="h-96" />;
  const act = async (fn, msg) => { setBusy(true); try { await fn(); toast.success(msg); setDlg(null); setReason(''); reload(); } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); } };
  return (
    <>
      <Link to="/admin/providers" className="mb-4 inline-block text-sm font-semibold text-brand">← {t('nav.providers', 'Providers')}</Link>
      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div><h1 className="text-2xl font-bold">{p.userId.name}</h1><p className="text-sm text-ink/60">{p.userId.email} · {p.userId.phone}</p><p className="mt-1 text-sm text-ink/60">{p.categoryIds.map((c) => loc(c)).join(', ')} · {p.area}, {p.city} · {p.experienceYears} {t('provider.yrs', 'yrs exp.')}</p><div className="mt-2 flex items-center gap-2"><StatusBadge status={p.status} />{p.isSuspended && <StatusBadge status="SUSPENDED" />}<Stars value={p.ratingAvg} count={p.ratingCount} /></div></div>
          <div className="flex flex-wrap gap-2">
            {p.status !== 'VERIFIED' && <button className="btn-primary" onClick={() => setDlg('verify')}>{t('admin.verify', 'Verify provider')}</button>}
            {p.status !== 'REJECTED' && <button className="btn border border-rose-200 text-rose-700 hover:bg-rose-50" onClick={() => setDlg('reject')}>{t('admin.reject', 'Reject')}</button>}
            <button className="btn-outline" onClick={() => setDlg(p.isSuspended ? 'unsuspend' : 'suspend')}>{p.isSuspended ? t('admin.unsuspend', 'Lift suspension') : t('admin.suspend', 'Suspend')}</button>
          </div>
        </div>
        {p.bio && <p className="mt-4 rounded-xl bg-surface p-3 text-sm">{p.bio}</p>}
        {p.status === 'REJECTED' && p.rejectionReason && <p className="mt-3 text-sm text-rose-700">{t('admin.reason', 'Rejection reason')}: {p.rejectionReason}</p>}
      </div>
      <h2 className="mb-3 mt-8 text-lg font-bold">{t('admin.docs', 'Uploaded documents')}</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{p.documents.map((d) => (
        <div key={d._id} className="card overflow-hidden">
          {d.mimeType?.startsWith('image') ? <a href={d.viewUrl} target="_blank" rel="noreferrer"><img src={d.viewUrl} alt={d.kind} className="h-40 w-full object-cover" loading="lazy" /></a> : <div className="grid h-40 place-items-center bg-surface"><FileText className="h-10 w-10 text-ink/30" /></div>}
          <div className="flex items-center justify-between gap-2 p-4 text-sm"><div className="min-w-0"><p className="font-semibold">{d.kind}</p><p className="truncate text-xs text-ink/50">{d.originalName}</p></div><a href={d.viewUrl} target="_blank" rel="noreferrer" className="btn-outline px-3 py-2"><ExternalLink className="h-4 w-4" /></a></div>
        </div>))}</div>
      <ConfirmDialog open={dlg === 'verify'} busy={busy} title={t('admin.verify', 'Verify provider')} message={t('admin.verifyMsg', 'The provider will get a Verified badge and can receive bookings.')} onClose={() => setDlg(null)} onConfirm={() => act(() => patch(`/admin/providers/${id}/verify`), t('admin.verifiedToast', 'Provider verified'))} />
      <ConfirmDialog open={dlg === 'reject'} busy={busy} danger title={t('admin.reject', 'Reject')} onClose={() => setDlg(null)} onConfirm={() => (reason.trim().length >= 5 ? act(() => patch(`/admin/providers/${id}/reject`, { reason }), t('admin.rejected', 'Application rejected')) : toast.error(t('admin.needReason', 'Add a reason (at least 5 characters)')))}>
        <Field label={t('admin.reason', 'Rejection reason')}><textarea rows="3" maxLength="300" className="input mt-2" value={reason} onChange={(e) => setReason(e.target.value)} /></Field></ConfirmDialog>
      <ConfirmDialog open={dlg === 'suspend' || dlg === 'unsuspend'} busy={busy} danger={dlg === 'suspend'} title={dlg === 'suspend' ? t('admin.suspend', 'Suspend') : t('admin.unsuspend', 'Lift suspension')} onClose={() => setDlg(null)} onConfirm={() => act(() => patch(`/admin/providers/${id}/suspend`, { suspend: dlg === 'suspend', reason: reason || undefined }), t('common.done', 'Done'))}>
        {dlg === 'suspend' && <Field label={t('admin.reasonOpt', 'Reason (optional)')}><input className="input mt-2" value={reason} onChange={(e) => setReason(e.target.value)} /></Field>}</ConfirmDialog>
    </>
  );
}
