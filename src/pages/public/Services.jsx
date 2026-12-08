import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SearchX } from 'lucide-react';
import { ServiceIcon, ProviderCard, Skeleton, EmptyState, Pagination, PageHeader, ErrorState } from '../../components/common/ui.jsx';
import ProviderModal from '../../components/common/ProviderModal.jsx';
import { useFetch, useDebounce } from '../../hooks/useFetch.js';
import { useBookProvider } from '../../hooks/useBookProvider.js';
import { useLang } from '../../context/LangContext.jsx';
import { get } from '../../services/api.js';
import { CITIES } from '../../utils/format.js';

export default function Services() {
  const { t, loc } = useLang(); const [params, setParams] = useSearchParams(); const book = useBookProvider();
  const [q, setQ] = useState(params.get('q') || ''); const [city, setCity] = useState(''); const [area, setArea] = useState(''); const [cat, setCat] = useState(params.get('category') || ''); const [page, setPage] = useState(1); const [open, setOpen] = useState(null);
  const dq = useDebounce(q); const darea = useDebounce(area);
  const { data: services } = useFetch(() => get('/services'), []);
  // Search by service name: matches the typed text against categories to narrow providers.
  const matched = dq && services ? services.filter((s) => [s.nameEn, s.nameUr, s.key].some((n) => n.toLowerCase().includes(dq.toLowerCase()))) : [];
  const categoryId = cat || (matched.length === 1 ? matched[0]._id : '');
  const nameQuery = dq && !matched.length ? dq : ''; // no service match -> treat the text as a provider name
  const { data: providers, meta, loading, error, reload } = useFetch(() => get('/providers', { category: categoryId || undefined, city: city || undefined, area: darea || undefined, q: nameQuery || undefined, page, limit: 9 }), [categoryId, city, darea, nameQuery, page, !!services]);
  const reset = (fn) => (v) => { fn(v); setPage(1); };
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader title={t('services.title', 'Find a service')} subtitle={t('services.sub', 'Search by service, then narrow by city and area.')} />
      <div className="card grid gap-3 p-4 md:grid-cols-4">
        <div className="relative md:col-span-2"><Search className="pointer-events-none absolute start-3 top-3 h-4 w-4 text-ink/40" /><input className="input ps-9" value={q} onChange={(e) => { setQ(e.target.value); setCat(''); setPage(1); setParams(e.target.value ? { q: e.target.value } : {}); }} placeholder={t('services.search', 'Service or provider name')} aria-label="Search" /></div>
        <select className="input" value={city} onChange={(e) => reset(setCity)(e.target.value)}><option value="">{t('common.allCities', 'All cities')}</option>{CITIES.map((c) => <option key={c}>{c}</option>)}</select>
        <input className="input" value={area} onChange={(e) => reset(setArea)(e.target.value)} placeholder={t('common.area', 'Area')} />
      </div>
      <div className="mt-5 flex gap-2 overflow-x-auto pb-2">
        <button onClick={() => { setCat(''); setQ(''); setPage(1); }} className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium ${!categoryId ? 'border-brand bg-brand text-white' : 'border-line bg-white hover:bg-brand-light'}`}>{t('common.all', 'All')}</button>
        {services?.map((s) => <button key={s._id} onClick={() => { setCat(s._id); setPage(1); }} className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium ${categoryId === s._id ? 'border-brand bg-brand text-white' : 'border-line bg-white hover:bg-brand-light'}`}><ServiceIcon name={s.icon} className="h-4 w-4" />{loc(s)}</button>)}
      </div>
      <div className="mt-6">
        {error ? <ErrorState message={error} onRetry={reload} /> : loading ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-56" />)}</div>
          : !providers?.length ? <EmptyState icon={SearchX} title={t('services.empty', 'No providers found')} text={t('services.emptyText', 'Try a different service, city or area.')} />
          : <><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{providers.map((p) => <ProviderCard key={p.id} p={p} onOpen={setOpen} onBook={(x) => book({ provider: x })} />)}</div><Pagination meta={meta} onPage={setPage} /></>}
      </div>
      {open && <ProviderModal provider={open} onClose={() => setOpen(null)} onBook={(x) => book({ provider: x })} />}
    </div>
  );
}
