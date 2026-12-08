import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Loader2, Info } from 'lucide-react';
import { Field, PageHeader } from '../../components/common/ui.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLang } from '../../context/LangContext.jsx';
import { get, post, errMsg } from '../../services/api.js';
import { CITIES, SLOTS, today, money } from '../../utils/format.js';

export default function Book() {
  const { t, loc } = useLang(); const { user } = useAuth(); const nav = useNavigate(); const [params] = useSearchParams(); const [busy, setBusy] = useState(false);
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({ defaultValues: { categoryId: params.get('category') || '', providerId: params.get('provider') || '', city: user.city || 'Karachi', area: user.area || '', address: user.address || '', preferredDate: today(), timeSlot: SLOTS[0] } });
  const categoryId = watch('categoryId'); const providerId = watch('providerId'); const city = watch('city');
  const { data: services } = useFetch(() => get('/services'), []);
  const { data: detail } = useFetch(() => (categoryId ? get(`/services/${categoryId}`, { city }) : Promise.resolve({ data: null })), [categoryId, city]);
  const service = services?.find((s) => s._id === categoryId); const providers = detail?.providers || [];
  const chosen = providers.find((p) => p.userId === providerId);
  useEffect(() => { if (providerId && detail && !chosen) setValue('providerId', ''); }, [detail]); // eslint-disable-line
  const req = t('val.required', 'This field is required');

  const submit = async (v) => {
    setBusy(true);
    try { const { data } = await post('/bookings', { ...v, providerId: v.providerId || undefined }); toast.success(t('booking.created', 'Booking placed! Tracking number {n}', { n: data.trackingNumber })); nav(`/customer/bookings/${data._id}`); }
    catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };
  return (
    <>
      <PageHeader title={t('booking.new', 'Book a service')} subtitle={t('booking.newSub', 'Tell us what you need. We will notify verified providers right away.')} />
      <form onSubmit={handleSubmit(submit)} className="grid gap-6 lg:grid-cols-3" noValidate>
        <div className="card space-y-5 p-6 lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('provider.category', 'Service category')} error={errors.categoryId?.message}><select className="input" {...register('categoryId', { required: req })}><option value="">—</option>{services?.map((s) => <option key={s._id} value={s._id}>{loc(s)}</option>)}</select></Field>
            <Field label={t('booking.providerOpt', 'Provider (optional)')} hint={t('booking.providerHint', 'Leave empty and the first available provider accepts.')}><select className="input" disabled={!categoryId} {...register('providerId')}><option value="">{t('booking.anyProvider', 'Any available provider')}</option>{providers.map((p) => <option key={p.userId} value={p.userId}>{p.name} · ★ {p.ratingAvg || 'New'} · {p.area}</option>)}</select></Field>
          </div>
          <Field label={t('booking.issue', 'Describe the issue')} error={errors.description?.message}><textarea rows="3" maxLength="1000" className="input" {...register('description', { required: req, minLength: { value: 10, message: t('val.min10', 'Please write at least 10 characters') } })} /></Field>
          <Field label={t('booking.address', 'Address')} error={errors.address?.message}><input className="input" {...register('address', { required: req, minLength: { value: 5, message: t('val.short', 'Too short') } })} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('common.city', 'City')}><select className="input" {...register('city', { required: req })}>{CITIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
            <Field label={t('common.area', 'Area')} error={errors.area?.message}><input className="input" {...register('area', { required: req })} /></Field>
            <Field label={t('booking.date', 'Preferred date')} error={errors.preferredDate?.message}><input type="date" min={today()} className="input" {...register('preferredDate', { required: req })} /></Field>
            <Field label={t('booking.slot', 'Time slot')}><select className="input" {...register('timeSlot', { required: req })}>{SLOTS.map((s) => <option key={s}>{s}</option>)}</select></Field>
          </div>
          <Field label={t('booking.notes', 'Notes')}><textarea rows="2" maxLength="500" className="input" {...register('notes')} /></Field>
        </div>
        <div className="space-y-4">
          <div className="card p-6">
            <h3 className="font-semibold">{t('booking.summary', 'Summary')}</h3>
            <p className="mt-3 text-sm text-ink/60">{t('booking.estimate', 'Estimated price')}</p>
            <p className="text-3xl font-bold">{service ? money(chosen?.rate ?? service.basePrice) : '—'}</p>
            <p className="mt-3 flex gap-2 rounded-xl bg-surface p-3 text-xs text-ink/60"><Info className="h-4 w-4 shrink-0" />{t('booking.priceNote', 'The final price is set by Sahulat when you book. You pay from your wallet after a provider accepts.')}</p>
            <button className="btn-primary mt-5 w-full" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{t('booking.confirm', 'Confirm booking')}</button>
          </div>
        </div>
      </form>
    </>
  );
}
