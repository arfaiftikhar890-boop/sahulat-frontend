import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Search, PackageSearch, Loader2 } from 'lucide-react';
import { StatusBadge, Skeleton, EmptyState } from '../../components/common/ui.jsx';
import StatusTimeline from '../../components/common/StatusTimeline.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useLang } from '../../context/LangContext.jsx';
import { get } from '../../services/api.js';
import { fmtDate } from '../../utils/format.js';

// PUBLIC page (opened from the receipt QR code). The API returns only 4 non-sensitive fields.
export default function Track() {
  const { trackingNumber } = useParams(); const nav = useNavigate(); const { t, lang, loc } = useLang();
  const [input, setInput] = useState(trackingNumber && trackingNumber !== 'lookup' ? trackingNumber : '');
  const isLookup = !trackingNumber || trackingNumber === 'lookup';
  const { data, loading, error } = useFetch(() => (isLookup ? Promise.resolve({ data: null }) : get(`/bookings/track/${trackingNumber}`)), [trackingNumber], { live: false });
  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-bold">{t('track.title', 'Track a booking')}</h1>
      <p className="mt-2 text-ink/60">{t('track.sub', 'Enter the tracking number from your receipt (for example SH-2026-0001).')}</p>
      <form onSubmit={(e) => { e.preventDefault(); input.trim() && nav(`/track/${encodeURIComponent(input.trim())}`); }} className="mt-6 flex gap-2">
        <input className="input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="SH-2026-0001" aria-label="Tracking number" />
        <button className="btn-primary"><Search className="h-4 w-4" />{t('track.go', 'Track')}</button>
      </form>
      <div className="mt-8">
        {isLookup ? null : loading ? <Skeleton className="h-48" /> : error ? <EmptyState icon={PackageSearch} title={t('track.notFound', 'Booking not found')} text={error} /> : (
          <div className="card p-6">
            <div className="flex items-center justify-between"><p className="text-lg font-bold">{data.trackingNumber}</p><StatusBadge status={data.status} /></div>
            <p className="mt-1 text-sm text-ink/60">{loc(data.category)} · {t('track.created', 'Booked on')} {fmtDate(data.createdAt, lang)}</p>
            <div className="mt-6"><StatusTimeline status={data.status} /></div>
            <p className="mt-6 text-xs text-ink/40">{t('track.privacy', 'For privacy, addresses, contact details and payment information are not shown here.')}</p>
          </div>)}
      </div>
    </div>
  );
}
