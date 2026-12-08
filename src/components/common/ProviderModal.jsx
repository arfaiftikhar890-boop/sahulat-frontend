import { Modal, Stars, VerifiedBadge, Skeleton } from './ui.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { get } from '../../services/api.js';
import { useLang } from '../../context/LangContext.jsx';
import { fmtDate } from '../../utils/format.js';

// Public provider profile with reviews. Shows only public fields (no phone, CNIC or documents).
export default function ProviderModal({ provider, onClose, onBook }) {
  const { t, lang, loc } = useLang();
  const { data: reviews, loading } = useFetch(() => (provider ? get(`/reviews/provider/${provider.id}`, { limit: 5 }) : Promise.resolve({ data: [] })), [provider?.id]);
  if (!provider) return null;
  return (
    <Modal open onClose={onClose} title={provider.name}>
      <div className="flex flex-wrap items-center gap-2"><Stars value={provider.ratingAvg} count={provider.ratingCount} />{provider.verified && <VerifiedBadge />}</div>
      <p className="mt-1 text-sm text-ink/60">{provider.categories?.map((c) => loc(c)).join(', ')} · {provider.area}, {provider.city} · {provider.experienceYears} {t('provider.yrs', 'yrs exp.')}</p>
      <p className="mt-4 text-sm">{provider.bio || t('provider.noBio', 'Trusted local professional.')}</p>
      <p className="mt-4 text-sm font-semibold">{provider.rate ? `PKR ${provider.rate.toLocaleString()}` : t('provider.askPrice', 'Standard rate')}</p>
      <h3 className="mb-2 mt-6 font-semibold">{t('provider.reviews', 'Reviews')}</h3>
      {loading ? <Skeleton className="h-16" /> : !reviews?.length ? <p className="text-sm text-ink/50">{t('provider.noReviews', 'No reviews yet.')}</p> : (
        <ul className="space-y-3">{reviews.map((r) => (
          <li key={r.id} className="rounded-xl bg-surface p-3 text-sm"><div className="flex items-center justify-between"><span className="font-medium">{r.customerName}</span><Stars value={r.rating} /></div>
            {r.comment && <p className="mt-1 text-ink/70">{r.comment}</p>}<p className="mt-1 text-xs text-ink/40">{fmtDate(r.createdAt, lang)}</p></li>))}</ul>)}
      <button className="btn-primary mt-6 w-full" onClick={() => onBook(provider)}>{t('provider.bookThis', 'Book this provider')}</button>
    </Modal>
  );
}
