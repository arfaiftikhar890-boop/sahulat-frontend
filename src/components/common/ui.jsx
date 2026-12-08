// Small reusable building blocks shared by every page.
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import * as Lucide from 'lucide-react';
import { X, Star, Inbox, ChevronLeft, ChevronRight, BadgeCheck, Loader2 } from 'lucide-react';
import { useLang } from '../../context/LangContext.jsx';
import { STATUS_STYLE } from '../../utils/format.js';

export const Spinner = ({ className = '' }) => <Loader2 className={`h-6 w-6 animate-spin text-brand ${className}`} />;

export function Logo({ to = '/', light = false }) {
  const { t } = useLang();
  return (
    <Link to={to} className="flex items-center gap-2.5">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-lg font-bold text-white shadow-lift">س</span>
      <span className="leading-tight">
        <span className={`block text-lg font-bold ${light ? 'text-white' : 'text-ink'}`}>{t('brand.name', 'Sahulat')}</span>
        <span className={`hidden text-[11px] sm:block ${light ? 'text-brand-light' : 'text-ink/60'}`}>{t('brand.tagline', 'Har Zaroorat, Aik Jagah.')}</span>
      </span>
    </Link>
  );
}

// Service icon from the lucide name stored in MongoDB (falls back to a wrench).
export function ServiceIcon({ name, className = 'h-6 w-6' }) {
  const I = Lucide[name] || Lucide.Wrench;
  return <I className={className} />;
}

export function StatusBadge({ status, className = '' }) {
  const { t } = useLang();
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${STATUS_STYLE[status] || 'bg-slate-100 text-slate-700 ring-slate-200'} ${className}`}>{t(`status.${status}`, String(status).replace(/_/g, ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase()))}</span>;
}

export const VerifiedBadge = () => {
  const { t } = useLang();
  return <span className="inline-flex items-center gap-1 rounded-full bg-brand-light px-2 py-0.5 text-xs font-semibold text-brand-dark"><BadgeCheck className="h-3.5 w-3.5" />{t('common.verified', 'Verified')}</span>;
};

export const Skeleton = ({ className = '' }) => <div className={`animate-pulse rounded-xl bg-slate-200/70 ${className}`} />;
export const SkeletonList = ({ rows = 4, h = 'h-20' }) => <div className="space-y-3">{Array.from({ length: rows }).map((_, i) => <Skeleton key={i} className={h} />)}</div>;

export function EmptyState({ icon: Icon = Inbox, title, text, action }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-brand-light text-brand"><Icon className="h-7 w-7" /></div>
      <h3 className="text-base font-semibold">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-sm text-ink/60">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  const { t } = useLang();
  return (
    <div className="card border-rose-200 bg-rose-50/50 p-6 text-center">
      <p className="text-sm font-medium text-rose-800">{message}</p>
      {onRetry && <button className="btn-outline mt-3" onClick={onRetry}>{t('common.retry', 'Try again')}</button>}
    </div>
  );
}

export function Stars({ value = 0, count, size = 'h-4 w-4' }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm">
      <Star className={`${size} fill-accent text-accent`} />
      <span className="font-semibold">{value ? Number(value).toFixed(1) : 'New'}</span>
      {count !== undefined && value > 0 && <span className="text-ink/50">({count})</span>}
    </span>
  );
}

export function StarPicker({ value, onChange }) {
  return (
    <div className="flex gap-1" role="radiogroup">
      {[1, 2, 3, 4, 5].map((n) => (
        <button type="button" key={n} onClick={() => onChange(n)} aria-label={`${n} stars`} className="p-0.5">
          <Star className={`h-7 w-7 ${n <= value ? 'fill-accent text-accent' : 'text-slate-300'}`} />
        </button>
      ))}
    </div>
  );
}

export function Field({ label, error, hint, children }) {
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-sm font-medium">{label}</span>}
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-ink/50">{hint}</span>}
      {error && <span className="mt-1 block text-xs font-medium text-rose-600">{error}</span>}
    </label>
  );
}

export function Modal({ open, onClose, title, children, wide = false }) {
  useEffect(() => {
    if (!open) return undefined;
    const h = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', h); document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', h); document.body.style.overflow = ''; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" className={`max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl ${wide ? 'sm:max-w-3xl' : 'sm:max-w-md'}`}>
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-lg font-bold">{title}</h2>
          <button onClick={onClose} className="rounded-lg p-1 hover:bg-slate-100" aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

// Confirmation dialog used before cancel / reject / suspend / pay.
export function ConfirmDialog({ open, title, message, confirmLabel, danger = false, busy = false, onConfirm, onClose, children }) {
  const { t } = useLang();
  return (
    <Modal open={open} onClose={busy ? () => {} : onClose} title={title}>
      {message && <p className="text-sm text-ink/70">{message}</p>}
      {children}
      <div className="mt-6 flex justify-end gap-3">
        <button className="btn-outline" onClick={onClose} disabled={busy}>{t('common.cancel', 'Cancel')}</button>
        <button className={danger ? 'btn bg-rose-600 text-white hover:bg-rose-700' : 'btn-primary'} onClick={onConfirm} disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{confirmLabel || t('common.confirm', 'Confirm')}</button>
      </div>
    </Modal>
  );
}

export function Pagination({ meta, onPage }) {
  const { t, isRtl } = useLang();
  if (!meta || meta.pages <= 1) return null;
  const Prev = isRtl ? ChevronRight : ChevronLeft; const Next = isRtl ? ChevronLeft : ChevronRight;
  return (
    <div className="mt-6 flex items-center justify-between gap-3 text-sm">
      <span className="text-ink/60">{t('common.pageOf', 'Page {p} of {n}', { p: meta.page, n: meta.pages })}</span>
      <div className="flex gap-2">
        <button className="btn-outline px-3 py-2" disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)} aria-label="Previous"><Prev className="h-4 w-4" /></button>
        <button className="btn-outline px-3 py-2" disabled={meta.page >= meta.pages} onClick={() => onPage(meta.page + 1)} aria-label="Next"><Next className="h-4 w-4" /></button>
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="text-2xl font-bold tracking-tight">{title}</h1>{subtitle && <p className="mt-1 text-sm text-ink/60">{subtitle}</p>}</div>
      {action}
    </div>
  );
}

export function StatCard({ icon: Icon, label, value, tone = 'brand' }) {
  const tones = { brand: 'bg-brand-light text-brand', gold: 'bg-amber-50 text-amber-600', sky: 'bg-sky-50 text-sky-600', rose: 'bg-rose-50 text-rose-600', violet: 'bg-violet-50 text-violet-600' };
  return (
    <div className="card flex items-center gap-4 p-5">
      <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${tones[tone]}`}><Icon className="h-6 w-6" /></div>
      <div className="min-w-0"><p className="truncate text-2xl font-bold">{value}</p><p className="truncate text-sm text-ink/60">{label}</p></div>
    </div>
  );
}

export function ProviderCard({ p, onOpen, onBook }) {
  const { t, loc } = useLang();
  return (
    <div className="card flex flex-col p-5 transition hover:-translate-y-0.5 hover:shadow-lift">
      <div className="flex items-start gap-3">
        {p.avatarUrl ? <img src={p.avatarUrl} alt="" className="h-14 w-14 rounded-2xl object-cover" /> : <div className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-light text-xl font-bold text-brand">{p.name?.[0]}</div>}
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{p.name}</p>
          <p className="truncate text-sm text-ink/60">{p.categories?.map((c) => loc(c)).join(', ')}</p>
          <div className="mt-1 flex flex-wrap items-center gap-2"><Stars value={p.ratingAvg} count={p.ratingCount} />{p.verified && <VerifiedBadge />}</div>
        </div>
      </div>
      <p className="mt-3 line-clamp-2 text-sm text-ink/70">{p.bio || t('provider.noBio', 'Trusted local professional.')}</p>
      <div className="mt-3 flex items-center justify-between text-sm text-ink/60">
        <span>{p.area}, {p.city}</span><span>{p.experienceYears} {t('provider.yrs', 'yrs exp.')}</span>
      </div>
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-4">
        <span className="text-sm font-semibold">{p.rate ? `PKR ${p.rate.toLocaleString()}` : t('provider.askPrice', 'Standard rate')}</span>
        <div className="flex gap-2">
          <button className="btn-outline px-3 py-2" onClick={() => onOpen(p)}>{t('common.view', 'View')}</button>
          <button className="btn-primary px-3 py-2" onClick={() => onBook(p)}>{t('common.book', 'Book')}</button>
        </div>
      </div>
    </div>
  );
}
