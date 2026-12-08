import { useState } from 'react';
import toast from 'react-hot-toast';
import { UserX } from 'lucide-react';
import { PageHeader, EmptyState, ErrorState, SkeletonList, Pagination, StatusBadge, ConfirmDialog, Field } from '../../components/common/ui.jsx';
import { useFetch, useDebounce } from '../../hooks/useFetch.js';
import { useLang } from '../../context/LangContext.jsx';
import { get, patch, post, errMsg } from '../../services/api.js';
import { fmtDate } from '../../utils/format.js';

export default function AdminUsers() {
  const { t, lang } = useLang(); const [role, setRole] = useState('CUSTOMER'); const [q, setQ] = useState(''); const [page, setPage] = useState(1); const dq = useDebounce(q);
  const [target, setTarget] = useState(null); const [reason, setReason] = useState(''); const [busy, setBusy] = useState(false); const [topup, setTopup] = useState(null); const [amount, setAmount] = useState('5000');
  const { data, meta, loading, error, reload } = useFetch(() => get('/admin/users', { role, q: dq || undefined, page, limit: 10 }), [role, dq, page]);
  const toggle = async () => {
    setBusy(true);
    try { await patch(`/admin/users/${target._id}/status`, { suspend: target.isActive, reason: reason || undefined }); toast.success(t('common.done', 'Done')); setTarget(null); setReason(''); reload(); } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };
  const doTopup = async () => {
    setBusy(true);
    try { const { data: r } = await post(`/admin/users/${topup._id}/wallet-topup`, { amount: Number(amount) }); toast.success(`${t('admin.topupDone', 'Wallet topped up. New balance:')} PKR ${r.balance}`); setTopup(null); } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };
  return (
    <>
      <PageHeader title={t('nav.users', 'Users')} />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="flex gap-2">{[['CUSTOMER', t('admin.customers', 'Customers')], ['PROVIDER', t('admin.providers', 'Providers')]].map(([k, l]) => <button key={k} onClick={() => { setRole(k); setPage(1); }} className={`rounded-full border px-4 py-2 text-sm font-medium ${role === k ? 'border-brand bg-brand text-white' : 'border-line bg-white hover:bg-brand-light'}`}>{l}</button>)}</div>
        <input className="input max-w-xs" placeholder={t('admin.searchUsers', 'Search name, email or phone')} value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
      </div>
      {error ? <ErrorState message={error} onRetry={reload} /> : loading ? <SkeletonList /> : !data.length ? <EmptyState icon={UserX} title={t('admin.noUsers', 'No users found')} /> : (
        <div className="card overflow-x-auto"><table className="w-full min-w-[640px] text-sm">
          <thead className="border-b border-line text-xs text-ink/50"><tr>{[t('common.name', 'Name'), t('common.phone', 'Phone'), t('common.city', 'City'), t('admin.joined', 'Joined'), t('common.status', 'Status'), ''].map((h, i) => <th key={i} className="px-4 py-3 text-start font-medium">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-line">{data.map((u) => (
            <tr key={u._id}><td className="px-4 py-3"><p className="font-semibold">{u.name}</p><p className="text-xs text-ink/50">{u.email}</p></td><td className="px-4 py-3">{u.phone || '—'}</td><td className="px-4 py-3">{u.city || '—'}</td><td className="px-4 py-3">{fmtDate(u.createdAt, lang)}</td>
              <td className="px-4 py-3"><StatusBadge status={u.isActive ? 'ACTIVE' : 'SUSPENDED'} /></td>
              <td className="space-x-2 px-4 py-3 text-end rtl:space-x-reverse">{role === 'CUSTOMER' && <button className="btn-outline px-3 py-1.5" onClick={() => setTopup(u)}>{t('admin.topup', 'Top up')}</button>}<button className={u.isActive ? 'btn border border-rose-200 px-3 py-1.5 text-rose-700 hover:bg-rose-50' : 'btn-outline px-3 py-1.5'} onClick={() => setTarget(u)}>{u.isActive ? t('admin.suspend', 'Suspend') : t('admin.reactivate', 'Reactivate')}</button></td></tr>))}</tbody></table></div>)}
      <Pagination meta={meta} onPage={setPage} />
      <ConfirmDialog open={!!target} busy={busy} danger={target?.isActive} title={target?.isActive ? t('admin.suspend', 'Suspend') : t('admin.reactivate', 'Reactivate')} message={target?.name} onClose={() => setTarget(null)} onConfirm={toggle}>
        {target?.isActive && <Field label={t('admin.reasonOpt', 'Reason (optional)')}><input className="input mt-2" value={reason} onChange={(e) => setReason(e.target.value)} /></Field>}</ConfirmDialog>
      <ConfirmDialog open={!!topup} busy={busy} title={t('admin.topup', 'Top up')} message={topup?.name} onClose={() => setTopup(null)} onConfirm={doTopup}><Field label="PKR"><input type="number" min="1" className="input mt-2" value={amount} onChange={(e) => setAmount(e.target.value)} /></Field></ConfirmDialog>
    </>
  );
}
