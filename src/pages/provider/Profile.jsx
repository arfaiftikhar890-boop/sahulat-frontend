import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Loader2, FileText } from 'lucide-react';
import { PageHeader, Field, Skeleton, ErrorState, VerifiedBadge, StatusBadge } from '../../components/common/ui.jsx';
import { ProfileForm } from '../../components/common/shared.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useLang } from '../../context/LangContext.jsx';
import { get, put, errMsg } from '../../services/api.js';
import { CITIES } from '../../utils/format.js';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function ProviderSettings() {
  const { t, loc } = useLang(); const [busy, setBusy] = useState(false);
  const { data: p, loading, error, reload } = useFetch(() => get('/providers/profile'), []);
  const { data: services } = useFetch(() => get('/services'), []);
  const [f, setF] = useState(null); const [avail, setAvail] = useState(DAYS.map((_, day) => ({ day, on: false, start: '09:00', end: '18:00' })));
  useEffect(() => {
    if (!p) return;
    setF({ city: p.city, area: p.area, bio: p.bio || '', experienceYears: p.experienceYears || 0, rate: p.rate || '', categoryIds: p.categoryIds.map((c) => c._id) });
    setAvail(DAYS.map((_, day) => { const a = p.availability?.find((x) => x.day === day); return { day, on: !!a, start: a?.start || '09:00', end: a?.end || '18:00' }; }));
  }, [p]);
  if (error) return <ErrorState message={error.includes('apply') || error.includes('No provider') ? t('provider.needApply', 'Complete your application to start receiving bookings.') : error} onRetry={reload} />;
  if (loading || !f) return <Skeleton className="h-72" />;
  const toggleCat = (id) => setF((s) => ({ ...s, categoryIds: s.categoryIds.includes(id) ? s.categoryIds.filter((x) => x !== id) : [...s.categoryIds, id] }));
  const save = async (e) => {
    e.preventDefault();
    if (!f.categoryIds.length) return toast.error(t('provider.pickCat', 'Choose at least one service category'));
    setBusy(true);
    try {
      await put('/providers/profile', { ...f, rate: f.rate === '' ? null : Number(f.rate), experienceYears: Number(f.experienceYears), availability: avail.filter((a) => a.on).map(({ day, start, end }) => ({ day, start, end })) });
      toast.success(t('profile.saved', 'Profile updated')); reload();
    } catch (er) { toast.error(errMsg(er)); } finally { setBusy(false); }
  };
  return (
    <form onSubmit={save} className="card mt-6 space-y-5 p-6">
      <div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-bold">{t('provider.settings', 'Provider settings')}</h2><StatusBadge status={p.status} />{p.status === 'VERIFIED' && <VerifiedBadge />}</div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t('common.city', 'City')}><select className="input" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })}>{CITIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
        <Field label={t('common.area', 'Area')}><input className="input" value={f.area} onChange={(e) => setF({ ...f, area: e.target.value })} /></Field>
        <Field label={t('provider.experience', 'Years of experience')}><input type="number" min="0" className="input" value={f.experienceYears} onChange={(e) => setF({ ...f, experienceYears: e.target.value })} /></Field>
        <Field label={t('provider.rate', 'Your price per job (PKR)')} hint={t('provider.rateHint', 'Leave empty to use the standard category price.')}><input type="number" min="0" className="input" value={f.rate} onChange={(e) => setF({ ...f, rate: e.target.value })} /></Field>
      </div>
      <Field label={t('provider.bio', 'Short bio')}><textarea rows="3" maxLength="600" className="input" value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} /></Field>
      <div><p className="mb-2 text-sm font-medium">{t('provider.services', 'Services you offer')}</p><div className="flex flex-wrap gap-2">{services?.map((s) => <button type="button" key={s._id} onClick={() => toggleCat(s._id)} className={`rounded-full border px-3 py-1.5 text-sm ${f.categoryIds.includes(s._id) ? 'border-brand bg-brand text-white' : 'border-line bg-white'}`}>{loc(s)}</button>)}</div></div>
      <div><p className="mb-1 text-sm font-medium">{t('provider.availability', 'Weekly availability')}</p><p className="mb-3 text-xs text-ink/50">{t('provider.availHint', 'Leave all days off to accept bookings at any time. Overlapping bookings are blocked automatically.')}</p>
        <div className="space-y-2">{avail.map((a, i) => (
          <div key={a.day} className="flex flex-wrap items-center gap-3 text-sm"><label className="flex w-20 items-center gap-2"><input type="checkbox" checked={a.on} onChange={(e) => setAvail(avail.map((x, j) => (j === i ? { ...x, on: e.target.checked } : x)))} />{DAYS[a.day]}</label>
            <input type="time" disabled={!a.on} className="input w-auto" value={a.start} onChange={(e) => setAvail(avail.map((x, j) => (j === i ? { ...x, start: e.target.value } : x)))} /><span>–</span>
            <input type="time" disabled={!a.on} className="input w-auto" value={a.end} onChange={(e) => setAvail(avail.map((x, j) => (j === i ? { ...x, end: e.target.value } : x)))} /></div>))}</div></div>
      {p.documents?.length > 0 && <div><p className="mb-2 text-sm font-medium">{t('provider.docs', 'Submitted documents')}</p><ul className="space-y-1 text-sm text-ink/70">{p.documents.map((d) => <li key={d._id} className="flex items-center gap-2"><FileText className="h-4 w-4 text-brand" />{d.kind}: {d.originalName}</li>)}</ul></div>}
      <button className="btn-primary" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{t('common.save', 'Save changes')}</button>
    </form>
  );
}

export default function ProviderProfilePage() {
  const { t } = useLang();
  return <><PageHeader title={t('nav.profile', 'Profile')} /><ProfileForm /><ProviderSettings /></>;
}
