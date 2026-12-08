import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Line, LineChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Banknote } from 'lucide-react';
import { PageHeader, EmptyState, ErrorState, Skeleton, Pagination, StatusBadge } from '../../components/common/ui.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useLang } from '../../context/LangContext.jsx';
import { get } from '../../services/api.js';
import { money, fmtDateTime } from '../../utils/format.js';

export default function Earnings() {
  const { t, lang, loc } = useLang(); const [page, setPage] = useState(1);
  const { data, meta, loading, error, reload } = useFetch(() => get('/providers/earnings', { page, limit: 8 }), [page], { live: true });
  return (
    <>
      <PageHeader title={t('nav.earnings', 'Earnings')} subtitle={t('earn.sub', 'Simulated earnings from paid bookings.')} />
      {error ? <ErrorState message={error} onRetry={reload} /> : loading ? <Skeleton className="h-64" /> : (<>
        <div className="card p-6"><p className="text-sm text-ink/60">{t('earn.total', 'Total earned')}</p><p className="text-4xl font-extrabold">{money(data.total)}</p>
          {data.daily.length > 0 && <div className="mt-6 h-56" dir="ltr"><ResponsiveContainer><LineChart data={data.daily}><CartesianGrid strokeDasharray="3 3" stroke="#E4E9E6" /><XAxis dataKey="date" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} /><Tooltip formatter={(v) => money(v)} /><Line type="monotone" dataKey="amount" stroke="#087F5B" strokeWidth={3} dot={false} /></LineChart></ResponsiveContainer></div>}</div>
        <h2 className="mb-3 mt-8 text-lg font-bold">{t('earn.payments', 'Payments')}</h2>
        {!data.payments.length ? <EmptyState icon={Banknote} title={t('earn.none', 'No payments yet')} text={t('earn.noneText', 'You will see payments here once customers pay for completed jobs.')} /> : (
          <div className="card divide-y divide-line">{data.payments.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center gap-3 p-4"><div className="min-w-0 flex-1"><p className="font-medium">{p.trackingNumber} · {loc(p.category)}</p><p className="text-xs text-ink/50">{p.receiptNumber} · {fmtDateTime(p.paidAt, lang)}</p></div><StatusBadge status={p.status} /><p className="w-28 text-end font-semibold">{money(p.amount)}</p></div>))}</div>)}
        <Pagination meta={meta} onPage={setPage} />
      </>)}
    </>
  );
}
