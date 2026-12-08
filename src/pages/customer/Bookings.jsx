import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CalendarX, PlusCircle } from 'lucide-react';
import { PageHeader, EmptyState, ErrorState, SkeletonList, Pagination } from '../../components/common/ui.jsx';
import { BookingRow } from '../../components/common/shared.jsx';
import BookingView from '../../components/common/BookingView.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useLang } from '../../context/LangContext.jsx';
import { get } from '../../services/api.js';

const TABS = ['', 'REQUESTED', 'ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];

export function CustomerBookings() {
  const { t } = useLang(); const [status, setStatus] = useState(''); const [page, setPage] = useState(1);
  const { data, meta, loading, error, reload } = useFetch(() => get('/bookings/my', { status: status || undefined, page, limit: 8 }), [status, page], { live: true });
  return (
    <>
      <PageHeader title={t('nav.bookings', 'My bookings')} action={<Link to="/customer/book" className="btn-primary"><PlusCircle className="h-4 w-4" />{t('nav.newBooking', 'New booking')}</Link>} />
      <div className="mb-5 flex gap-2 overflow-x-auto pb-1">{TABS.map((s) => <button key={s} onClick={() => { setStatus(s); setPage(1); }} className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium ${status === s ? 'border-brand bg-brand text-white' : 'border-line bg-white hover:bg-brand-light'}`}>{s ? t(`status.${s}`, s.replace(/_/g, ' ')) : t('common.all', 'All')}</button>)}</div>
      {error ? <ErrorState message={error} onRetry={reload} /> : loading ? <SkeletonList /> : !data.length ? <EmptyState icon={CalendarX} title={t('booking.none', 'No bookings yet')} text={t('booking.noneText', 'Book your first service and track it here.')} action={<Link to="/customer/book" className="btn-primary">{t('nav.newBooking', 'New booking')}</Link>} /> : (
        <div className="space-y-3">{data.map((b) => <BookingRow key={b._id} b={b} base="/customer/bookings" />)}<Pagination meta={meta} onPage={setPage} /></div>)}
    </>
  );
}

export function CustomerBookingDetail() {
  const { id } = useParams(); const { t } = useLang();
  return <><Link to="/customer/bookings" className="mb-4 inline-block text-sm font-semibold text-brand">← {t('nav.bookings', 'My bookings')}</Link><BookingView id={id} /></>;
}
