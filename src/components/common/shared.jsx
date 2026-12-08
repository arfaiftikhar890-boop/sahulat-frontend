import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Bell, CheckCheck, Loader2, ChevronRight } from 'lucide-react';
import { StatusBadge, EmptyState, ErrorState, Pagination, SkeletonList, PageHeader, Field } from './ui.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLang } from '../../context/LangContext.jsx';
import { useNotifications } from '../../context/NotificationContext.jsx';
import { get, patch, put, errMsg } from '../../services/api.js';
import { fmtDate, fmtDateTime, money, CITIES } from '../../utils/format.js';

// A single booking row, used in several lists. `base` is the route prefix for the detail page.
export function BookingRow({ b, base }) {
  const { lang, loc } = useLang();
  return (
    <Link to={`${base}/${b._id}`} className="card flex items-center gap-4 p-4 transition hover:shadow-lift">
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-ink/50">{b.trackingNumber}</p>
        <p className="truncate font-semibold">{loc(b.category)}</p>
        <p className="truncate text-sm text-ink/60">{fmtDate(b.preferredDate, lang)} · {b.timeSlot} · {b.area}</p>
      </div>
      <div className="hidden text-end sm:block"><p className="font-semibold">{money(b.price)}</p></div>
      <StatusBadge status={b.status} /><ChevronRight className="h-4 w-4 text-ink/30 rtl:rotate-180" />
    </Link>
  );
}

// Full notifications page (all roles). Server-side pagination; marks read in MongoDB.
export function NotificationsPage() {
  const { t, lang } = useLang(); const ctx = useNotifications(); const [page, setPage] = useState(1);
  const { data, meta, loading, error, reload, refresh } = useFetch(() => get('/notifications', { page, limit: 15 }), [page]);
  const read = async (id) => { await ctx.markRead(id); refresh(); };
  const all = async () => { await ctx.markAll(); refresh(); };
  return (
    <>
      <PageHeader title={t('notifications.title', 'Notifications')} action={<button className="btn-outline" onClick={all}><CheckCheck className="h-4 w-4" />{t('notifications.markAll', 'Mark all read')}</button>} />
      {error ? <ErrorState message={error} onRetry={reload} /> : loading ? <SkeletonList /> : !data.length ? <EmptyState icon={Bell} title={t('notifications.empty', 'You are all caught up.')} text={t('notifications.emptyText', 'New updates will appear here instantly.')} /> : (
        <div className="space-y-2">{data.map((n) => (
          <button key={n._id} onClick={() => !n.isRead && read(n._id)} className={`card block w-full p-4 text-start ${n.isRead ? '' : 'border-brand/40 bg-brand-light/30'}`}>
            <div className="flex items-start justify-between gap-3"><p className="font-semibold">{lang === 'ur' && n.titleUr ? n.titleUr : n.title}</p>{!n.isRead && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent" />}</div>
            <p className="mt-1 text-sm text-ink/70">{lang === 'ur' && n.messageUr ? n.messageUr : n.message}</p><p className="mt-1 text-xs text-ink/40">{fmtDateTime(n.createdAt, lang)}</p>
          </button>))}
          <Pagination meta={meta} onPage={setPage} /></div>)}
    </>
  );
}

// Basic profile form shared by every role. Role/email/wallet can't be changed here (server whitelist).
export function ProfileForm() {
  const { user, setUser } = useAuth(); const { t } = useLang(); const [busy, setBusy] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: { name: user.name, phone: user.phone || '', city: user.city || '', area: user.area || '', address: user.address || '' } });
  const save = async (v) => { setBusy(true); try { const { data } = await put('/users/profile', v); setUser(data); toast.success(t('profile.saved', 'Profile updated')); } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); } };
  return (
    <form onSubmit={handleSubmit(save)} className="card space-y-4 p-6" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t('auth.name', 'Full name')} error={errors.name?.message}><input className="input" {...register('name', { required: t('val.required', 'This field is required'), minLength: 2 })} /></Field>
        <Field label={t('auth.email', 'Email')}><input className="input bg-slate-50" value={user.email} disabled /></Field>
        <Field label={t('auth.phone', 'Mobile number')} error={errors.phone?.message}><input className="input" {...register('phone', { pattern: { value: /^(\+?92|0)?3\d{9}$/, message: t('val.phone', 'Enter a valid Pakistani mobile number') } })} /></Field>
        <Field label={t('common.city', 'City')}><select className="input" {...register('city')}><option value="">—</option>{CITIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
        <Field label={t('common.area', 'Area')}><input className="input" {...register('area')} /></Field>
        <Field label={t('booking.address', 'Address')}><input className="input" {...register('address')} /></Field>
      </div>
      <button className="btn-primary" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{t('common.save', 'Save changes')}</button>
    </form>
  );
}

export const ProfilePage = () => { const { t } = useLang(); return <><PageHeader title={t('nav.profile', 'Profile')} /><ProfileForm /></>; };
