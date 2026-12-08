import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { MapPin, Phone, CalendarDays, Clock, Receipt, Star } from 'lucide-react';
import { StatusBadge, Skeleton, ErrorState, ConfirmDialog, StarPicker, Field, ServiceIcon } from './ui.jsx';
import StatusTimeline from './StatusTimeline.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLang } from '../../context/LangContext.jsx';
import { get, post, patch, errMsg } from '../../services/api.js';
import { fmtDate, fmtDateTime, money } from '../../utils/format.js';

const PAYABLE = ['ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS', 'COMPLETED'];

// One component for customer, provider and admin. The server decides what each role may do (allowedActions).
export default function BookingView({ id }) {
  const { user } = useAuth(); const { t, lang, loc } = useLang();
  const { data: b, loading, error, reload } = useFetch(() => get(`/bookings/${id}`), [id], { live: true });
  const [dlg, setDlg] = useState(null); const [note, setNote] = useState(''); const [busy, setBusy] = useState(false);
  const [rating, setRating] = useState(0); const [comment, setComment] = useState('');
  const payKey = useRef('');

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading || !b) return <div className="space-y-4"><Skeleton className="h-32" /><Skeleton className="h-64" /></div>;

  const run = async (fn, okMsg) => {
    setBusy(true);
    try { await fn(); toast.success(okMsg); setDlg(null); setNote(''); await reload(); } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };
  const setStatus = (status, text) => run(() => patch(`/bookings/${id}/status`, { status, note: note || undefined }), text);
  const LABEL = {
    ACCEPTED: t('act.accept', 'Accept job'), ON_THE_WAY: t('act.onTheWay', 'I am on the way'), IN_PROGRESS: t('act.start', 'Start work'), COMPLETED: t('act.complete', 'Mark as completed'),
    CANCELLED: user.role === 'PROVIDER' ? t('act.reject', 'Reject job') : t('act.cancel', 'Cancel booking'),
  };
  const canDecline = user.role === 'PROVIDER' && !b.providerId && b.status === 'REQUESTED';
  const canPay = user.role === 'CUSTOMER' && b.paymentStatus === 'UNPAID' && PAYABLE.includes(b.status) && b.provider;
  const openPay = () => { payKey.current = crypto.randomUUID(); setDlg({ type: 'pay' }); }; // new idempotency key per attempt

  return (
    <div className="space-y-6">
      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-4">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-light text-brand"><ServiceIcon name={b.category?.icon} className="h-7 w-7" /></div>
            <div><p className="text-sm font-semibold text-ink/50">{b.trackingNumber}</p><h2 className="text-xl font-bold">{loc(b.category)}</h2></div>
          </div>
          <div className="flex items-center gap-2"><StatusBadge status={b.paymentStatus} /><StatusBadge status={b.status} /></div>
        </div>
        <div className="mt-8"><StatusTimeline status={b.status} history={b.history} /></div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card space-y-4 p-6 lg:col-span-2">
          <h3 className="font-semibold">{t('booking.details', 'Booking details')}</h3>
          <p className="rounded-xl bg-surface p-3 text-sm">{b.description}</p>
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div className="flex gap-2"><CalendarDays className="h-4 w-4 text-brand" /><div><dt className="text-ink/50">{t('booking.date', 'Preferred date')}</dt><dd className="font-medium">{fmtDate(b.preferredDate, lang)}</dd></div></div>
            <div className="flex gap-2"><Clock className="h-4 w-4 text-brand" /><div><dt className="text-ink/50">{t('booking.slot', 'Time slot')}</dt><dd className="font-medium">{b.timeSlot}</dd></div></div>
            <div className="flex gap-2 sm:col-span-2"><MapPin className="h-4 w-4 text-brand" /><div><dt className="text-ink/50">{t('booking.address', 'Address')}</dt><dd className="font-medium">{b.address}, {b.area}, {b.city}</dd></div></div>
            {b.notes && <div className="sm:col-span-2"><dt className="text-ink/50">{t('booking.notes', 'Notes')}</dt><dd>{b.notes}</dd></div>}
            {b.customer && user.role !== 'CUSTOMER' && <div><dt className="text-ink/50">{t('booking.customer', 'Customer')}</dt><dd className="font-medium">{b.customer.name}</dd>{b.customer.phone && <dd className="flex items-center gap-1 text-ink/70"><Phone className="h-3.5 w-3.5" />{b.customer.phone}</dd>}</div>}
            {b.provider && user.role !== 'PROVIDER' && <div><dt className="text-ink/50">{t('booking.provider', 'Provider')}</dt><dd className="font-medium">{b.provider.name}</dd>{b.provider.phone && <dd className="flex items-center gap-1 text-ink/70"><Phone className="h-3.5 w-3.5" />{b.provider.phone}</dd>}</div>}
            <div><dt className="text-ink/50">{user.role === 'CUSTOMER' ? t('booking.price', 'Price') : t('booking.amount', 'Job value')}</dt><dd className="text-lg font-bold">{money(b.price)}</dd></div>
          </dl>
        </div>

        <div className="space-y-4">
          <div className="card space-y-3 p-6">
            <h3 className="font-semibold">{t('booking.actions', 'Actions')}</h3>
            {b.allowedActions.filter((a) => a !== 'CANCELLED').map((a) => <button key={a} className="btn-primary w-full" onClick={() => setDlg({ type: 'status', status: a })}>{LABEL[a]}</button>)}
            {canDecline && <button className="btn-outline w-full" onClick={() => setDlg({ type: 'decline' })}>{t('act.decline', 'Not interested')}</button>}
            {canPay && <button className="btn-primary w-full" onClick={openPay}>{t('act.pay', 'Pay {amount}', { amount: money(b.price) })}</button>}
            {b.payment && user.role === 'CUSTOMER' && <Link to={`/customer/receipt/${b.payment._id}`} className="btn-outline w-full"><Receipt className="h-4 w-4" />{t('act.receipt', 'View receipt')}</Link>}
            {b.allowedActions.includes('CANCELLED') && <button className="btn w-full border border-rose-200 text-rose-700 hover:bg-rose-50" onClick={() => setDlg({ type: 'status', status: 'CANCELLED' })}>{LABEL.CANCELLED}</button>}
            {!b.allowedActions.length && !canPay && !b.payment && !canDecline && <p className="text-sm text-ink/50">{t('booking.noActions', 'No actions available right now.')}</p>}
          </div>

          {user.role === 'CUSTOMER' && b.status === 'COMPLETED' && (
            <div className="card space-y-3 p-6">
              <h3 className="font-semibold">{t('review.title', 'Rate this service')}</h3>
              {b.review ? <div><div className="flex gap-0.5">{Array.from({ length: b.review.rating }).map((_, i) => <Star key={i} className="h-5 w-5 fill-accent text-accent" />)}</div>{b.review.comment && <p className="mt-2 text-sm text-ink/70">{b.review.comment}</p>}</div> : (<>
                <StarPicker value={rating} onChange={setRating} />
                <Field><textarea rows="3" className="input" maxLength="500" value={comment} onChange={(e) => setComment(e.target.value)} placeholder={t('review.placeholder', 'Share a few words (optional)')} /></Field>
                <button className="btn-primary w-full" disabled={!rating || busy} onClick={() => run(() => post('/reviews', { bookingId: id, rating, comment }), t('review.thanks', 'Thanks for your review!'))}>{t('review.submit', 'Submit review')}</button></>)}
            </div>)}
        </div>
      </div>

      <div className="card p-6">
        <h3 className="mb-4 font-semibold">{t('booking.history', 'Status history')}</h3>
        <ul className="space-y-3">
          {b.history.map((h) => (
            <li key={h._id} className="flex gap-3 text-sm"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand" />
              <div><p><StatusBadge status={h.toStatus} className="me-2" /><span className="text-ink/60">{h.actor?.name} ({t(`role.${h.actorRole}`, h.actorRole?.toLowerCase())})</span></p>
                {h.note && <p className="mt-0.5 text-ink/70">“{h.note}”</p>}<p className="text-xs text-ink/40">{fmtDateTime(h.createdAt, lang)}</p></div></li>))}
        </ul>
      </div>

      <ConfirmDialog open={dlg?.type === 'status'} busy={busy} danger={dlg?.status === 'CANCELLED'} title={dlg?.status ? LABEL[dlg.status] : ''} message={t('booking.confirmStatus', 'Are you sure? Customers and providers are notified instantly.')} onClose={() => setDlg(null)}
        onConfirm={() => setStatus(dlg.status, t('booking.updated', 'Booking updated'))}>
        {(dlg?.status === 'CANCELLED' || dlg?.status === 'COMPLETED') && <Field label={t('booking.note', 'Note (optional)')}><textarea rows="2" maxLength="300" className="input mt-3" value={note} onChange={(e) => setNote(e.target.value)} /></Field>}
        {dlg?.status === 'CANCELLED' && b.paymentStatus === 'PAID' && <p className="mt-3 rounded-xl bg-sky-50 p-3 text-sm text-sky-800">{t('booking.refundNote', 'This booking is paid. The amount is refunded to the wallet automatically.')}</p>}
      </ConfirmDialog>
      <ConfirmDialog open={dlg?.type === 'decline'} busy={busy} title={t('act.decline', 'Not interested')} message={t('booking.declineMsg', 'This request will be hidden from you. Other providers can still accept it.')} onClose={() => setDlg(null)}
        onConfirm={() => run(() => post(`/bookings/${id}/decline`), t('booking.declined', 'Request hidden'))} />
      <ConfirmDialog open={dlg?.type === 'pay'} busy={busy} title={t('pay.title', 'Pay from Sahulat Wallet')} message={t('pay.msg', 'You will pay {amount} from your wallet. This is a simulated payment.', { amount: money(b.price) })} confirmLabel={t('pay.confirm', 'Pay now')} onClose={() => setDlg(null)}
        onConfirm={() => run(() => post('/payments', { bookingId: id }, { headers: { 'Idempotency-Key': payKey.current } }), t('pay.success', 'Payment successful'))} />
    </div>
  );
}
