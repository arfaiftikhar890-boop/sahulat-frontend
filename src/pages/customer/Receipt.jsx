import { useParams, Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { Printer } from 'lucide-react';
import { Logo, Skeleton, ErrorState, StatusBadge } from '../../components/common/ui.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useLang } from '../../context/LangContext.jsx';
import { get } from '../../services/api.js';
import { money, fmtDateTime } from '../../utils/format.js';

export default function Receipt() {
  const { id } = useParams(); const { t, lang, loc } = useLang();
  const { data: r, loading, error, reload } = useFetch(() => get(`/payments/${id}/receipt`), [id]);
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading) return <Skeleton className="mx-auto h-96 max-w-xl" />;
  const rows = [
    [t('receipt.no', 'Receipt number'), r.receiptNumber], [t('receipt.tracking', 'Booking tracking number'), r.trackingNumber], [t('booking.customer', 'Customer'), r.customerName],
    [t('receipt.service', 'Service'), loc(r.service)], [t('booking.provider', 'Provider'), r.providerName], [t('receipt.method', 'Payment method'), r.method],
    [t('receipt.date', 'Payment date'), fmtDateTime(r.paidAt, lang)], [t('receipt.ref', 'Transaction reference'), r.transactionRef],
  ];
  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-4 flex items-center justify-between print:hidden"><Link to="/customer/bookings" className="text-sm font-semibold text-brand">← {t('nav.bookings', 'My bookings')}</Link><button className="btn-primary" onClick={() => window.print()}><Printer className="h-4 w-4" />{t('receipt.print', 'Print receipt')}</button></div>
      <div className="card overflow-hidden print:rounded-none print:border-0 print:shadow-none">
        <div className="flex items-center justify-between bg-brand p-6 text-white"><Logo light /><div className="text-end"><p className="text-xs text-white/70">{t('receipt.title', 'Payment receipt')}</p><StatusBadge status={r.status} className="mt-1" /></div></div>
        <div className="p-6">
          <p className="text-sm text-ink/60">{t('receipt.amount', 'Amount')}</p><p className="text-4xl font-extrabold">{money(r.amount)}</p>
          <dl className="mt-6 divide-y divide-line text-sm">{rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-3"><dt className="text-ink/60">{k}</dt><dd className="text-end font-medium">{v}</dd></div>)}</dl>
          <div className="mt-6 flex items-center gap-4 rounded-2xl bg-surface p-4"><QRCodeSVG value={r.trackUrl} size={96} fgColor="#087F5B" /><p className="text-xs text-ink/60">{t('receipt.qr', 'Scan to open the public tracking page for this booking. It shows only the status, never your details.')}</p></div>
          <p className="mt-6 text-center text-xs text-ink/40">{t('footer.rights', 'Hackathon prototype — payments are simulated.')}</p>
        </div>
      </div>
    </div>
  );
}
