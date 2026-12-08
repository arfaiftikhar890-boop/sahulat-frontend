import { ClipboardList, UserCheck, Car, Wrench, CheckCheck, Ban } from 'lucide-react';
import { useLang } from '../../context/LangContext.jsx';
import { STATUS_FLOW, fmtDateTime } from '../../utils/format.js';

const ICONS = { REQUESTED: ClipboardList, ACCEPTED: UserCheck, ON_THE_WAY: Car, IN_PROGRESS: Wrench, COMPLETED: CheckCheck };

// Visual progress tracker. `history` (optional) adds a timestamp under each reached step.
export default function StatusTimeline({ status, history = [] }) {
  const { t, lang } = useLang();
  if (status === 'CANCELLED') {
    const h = history.find((x) => x.toStatus === 'CANCELLED');
    return <div className="flex items-center gap-3 rounded-2xl bg-rose-50 p-4 text-rose-800"><Ban className="h-6 w-6" /><div><p className="font-semibold">{t('status.CANCELLED', 'Cancelled')}</p>{h && <p className="text-xs">{fmtDateTime(h.createdAt, lang)}{h.note ? ` · ${h.note}` : ''}</p>}</div></div>;
  }
  const current = STATUS_FLOW.indexOf(status);
  return (
    <ol className="grid grid-cols-5 gap-1">
      {STATUS_FLOW.map((s, i) => {
        const Icon = ICONS[s]; const done = i <= current; const h = history.find((x) => x.toStatus === s);
        return (
          <li key={s} className="relative flex flex-col items-center text-center">
            {i > 0 && <span className={`absolute end-1/2 top-5 h-0.5 w-full ${i <= current ? 'bg-brand' : 'bg-slate-200'}`} />}
            <span className={`relative z-10 grid h-10 w-10 place-items-center rounded-full ring-4 ring-white ${done ? 'bg-brand text-white' : 'bg-slate-100 text-slate-400'} ${i === current && s !== 'COMPLETED' ? 'shadow-lift' : ''}`}><Icon className="h-5 w-5" /></span>
            <span className={`mt-2 text-[11px] leading-tight sm:text-xs ${done ? 'font-semibold' : 'text-ink/40'}`}>{t(`status.${s}`, s.replace(/_/g, ' '))}</span>
            {h && <span className="mt-0.5 hidden text-[10px] text-ink/40 sm:block">{fmtDateTime(h.createdAt, lang)}</span>}
          </li>);
      })}
    </ol>
  );
}
