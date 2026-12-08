import { useState } from 'react';
import toast from 'react-hot-toast';
import { FileDown, Loader2 } from 'lucide-react';
import { PageHeader } from '../../components/common/ui.jsx';
import { useLang } from '../../context/LangContext.jsx';
import { download, errMsg } from '../../services/api.js';

export default function Reports() {
  const { t } = useLang(); const [busy, setBusy] = useState('');
  const items = [['bookings', t('reports.bookings', 'Bookings CSV'), t('reports.bookingsD', 'Every booking with status, location and price.')], ['revenue', t('reports.revenue', 'Revenue CSV'), t('reports.revenueD', 'All successful and refunded payments.')], ['providers', t('reports.providers', 'Provider performance CSV'), t('reports.providersD', 'Jobs, ratings and revenue per provider.')]];
  const go = async (type) => { setBusy(type); try { await download(`/admin/reports/${type}`, `sahulat-${type}.csv`); toast.success(t('reports.done', 'Report downloaded')); } catch (e) { toast.error(errMsg(e)); } finally { setBusy(''); } };
  return (
    <>
      <PageHeader title={t('nav.reports', 'Reports')} subtitle={t('reports.sub', 'Export data as CSV for spreadsheets.')} />
      <div className="grid gap-5 md:grid-cols-3">{items.map(([k, title, text]) => (
        <div key={k} className="card flex flex-col p-6"><FileDown className="mb-3 h-7 w-7 text-brand" /><h3 className="font-semibold">{title}</h3><p className="mt-1 flex-1 text-sm text-ink/60">{text}</p>
          <button className="btn-primary mt-5" disabled={!!busy} onClick={() => go(k)}>{busy === k && <Loader2 className="h-4 w-4 animate-spin" />}{t('reports.download', 'Download')}</button></div>))}</div>
    </>
  );
}
