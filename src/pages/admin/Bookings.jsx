import { useState } from 'react';
import { ClipboardX } from 'lucide-react';
import { PageHeader, EmptyState, ErrorState, SkeletonList, Pagination, StatusBadge, Modal } from '../../components/common/ui.jsx';
import BookingView from '../../components/common/BookingView.jsx';
import { useFetch, useDebounce } from '../../hooks/useFetch.js';
import { useLang } from '../../context/LangContext.jsx';
import { get } from '../../services/api.js';
import { fmtDate, money, CITIES } from '../../utils/format.js';

const STATUSES = ['REQUESTED', 'ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];

export default function AdminBookings() {
  const { t, lang, loc } = useLang();
  const [f, setF] = useState({ tracking: '', status: '', category: '', city: '', area: '' }); const [page, setPage] = useState(1); const [open, setOpen] = useState(null);
  const dt = useDebounce(f.tracking); const da = useDebounce(f.area);
  const { data: services } = useFetch(() => get('/services'), []);
  const { data, meta, loading, error, reload } = useFetch(() => get('/admin/bookings', { tracking: dt || undefined, status: f.status || undefined, category: f.category || undefined, city: f.city || undefined, area: da || undefined, page, limit: 10 }), [dt, f.status, f.category, f.city, da, page], { live: true });
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setPage(1); };
  return (
    <>
      <PageHeader title={t('nav.allBookings', 'Bookings')} />
      <div className="card mb-5 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <input className="input" placeholder={t('admin.trackingSearch', 'Tracking number')} value={f.tracking} onChange={set('tracking')} />
        <select className="input" value={f.status} onChange={set('status')}><option value="">{t('admin.anyStatus', 'Any status')}</option>{STATUSES.map((s) => <option key={s} value={s}>{t(`status.${s}`, s)}</option>)}</select>
        <select className="input" value={f.category} onChange={set('category')}><option value="">{t('admin.anyCategory', 'Any category')}</option>{services?.map((s) => <option key={s._id} value={s._id}>{loc(s)}</option>)}</select>
        <select className="input" value={f.city} onChange={set('city')}><option value="">{t('common.allCities', 'All cities')}</option>{CITIES.map((c) => <option key={c}>{c}</option>)}</select>
        <input className="input" placeholder={t('common.area', 'Area')} value={f.area} onChange={set('area')} />
      </div>
      {error ? <ErrorState message={error} onRetry={reload} /> : loading ? <SkeletonList /> : !data.length ? <EmptyState icon={ClipboardX} title={t('booking.none', 'No bookings yet')} text={t('admin.noMatch', 'No bookings match these filters.')} /> : (
        <div className="card overflow-x-auto"><table className="w-full min-w-[760px] text-sm">
          <thead className="border-b border-line text-xs text-ink/50"><tr>{[t('common.tracking', 'Tracking'), t('receipt.service', 'Service'), t('booking.customer', 'Customer'), t('booking.provider', 'Provider'), t('common.city', 'City'), t('common.date', 'Date'), t('booking.price', 'Price'), t('common.status', 'Status')].map((h) => <th key={h} className="px-4 py-3 text-start font-medium">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-line">{data.map((b) => (
            <tr key={b._id} className="cursor-pointer hover:bg-surface" onClick={() => setOpen(b._id)}>
              <td className="px-4 py-3 font-semibold">{b.trackingNumber}</td><td className="px-4 py-3">{loc(b.category)}</td><td className="px-4 py-3">{b.customer?.name}</td><td className="px-4 py-3">{b.provider?.name || '—'}</td>
              <td className="px-4 py-3">{b.area}, {b.city}</td><td className="px-4 py-3">{fmtDate(b.preferredDate, lang)}</td><td className="px-4 py-3">{money(b.price)}</td><td className="px-4 py-3"><StatusBadge status={b.status} /></td></tr>))}</tbody></table></div>)}
      <Pagination meta={meta} onPage={setPage} />
      <Modal open={!!open} onClose={() => { setOpen(null); reload(); }} title={t('booking.details', 'Booking details')} wide>{open && <BookingView id={open} />}</Modal>
    </>
  );
}
