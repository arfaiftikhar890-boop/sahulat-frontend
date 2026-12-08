import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ServiceIcon, ProviderCard, Skeleton, EmptyState, ErrorState } from '../../components/common/ui.jsx';
import ProviderModal from '../../components/common/ProviderModal.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useBookProvider } from '../../hooks/useBookProvider.js';
import { useLang } from '../../context/LangContext.jsx';
import { get } from '../../services/api.js';
import { UserX } from 'lucide-react';

export default function ServiceDetail() {
  const { id } = useParams(); const { t, loc } = useLang(); const book = useBookProvider(); const [open, setOpen] = useState(null);
  const { data, loading, error, reload } = useFetch(() => get(`/services/${id}`), [id]);
  if (error) return <div className="mx-auto max-w-3xl px-4 py-16"><ErrorState message={error} onRetry={reload} /></div>;
  if (loading) return <div className="mx-auto max-w-7xl space-y-4 px-4 py-10"><Skeleton className="h-40" /><Skeleton className="h-56" /></div>;
  const { service: s, providers } = data;
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Link to="/services" className="text-sm font-semibold text-brand">← {t('services.back', 'All services')}</Link>
      <div className="card mt-4 flex flex-wrap items-center gap-5 p-6">
        <div className="grid h-16 w-16 place-items-center rounded-2xl bg-brand text-white"><ServiceIcon name={s.icon} className="h-8 w-8" /></div>
        <div className="min-w-0 flex-1"><h1 className="text-2xl font-bold">{loc(s, 'name')}</h1><p className="mt-1 text-sm text-ink/60">{loc(s, 'description')}</p><p className="mt-2 text-sm font-semibold">{t('common.from', 'From')} PKR {s.basePrice.toLocaleString()}</p></div>
        <button className="btn-primary" onClick={() => book({ categoryId: s._id })}>{t('services.bookAny', 'Book any available provider')}</button>
      </div>
      <h2 className="mb-4 mt-10 text-xl font-bold">{t('services.providers', 'Verified providers')}</h2>
      {!providers.length ? <EmptyState icon={UserX} title={t('services.empty', 'No providers found')} text={t('services.noneYet', 'No verified provider yet. You can still post a request and the first available provider will accept it.')} /> : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{providers.map((p) => <ProviderCard key={p.id} p={p} onOpen={setOpen} onBook={(x) => book({ provider: x, categoryId: s._id })} />)}</div>)}
      {open && <ProviderModal provider={open} onClose={() => setOpen(null)} onBook={(x) => book({ provider: x, categoryId: s._id })} />}
    </div>
  );
}
