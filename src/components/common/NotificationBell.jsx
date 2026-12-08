import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext.jsx';
import { useLang } from '../../context/LangContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { timeAgo } from '../../utils/format.js';

export default function NotificationBell() {
  const { items, unread, markRead, markAll } = useNotifications();
  const { t, lang, isRtl } = useLang();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const h = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h);
  }, []);
  const all = `/${user.role.toLowerCase()}/notifications`;
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} className="relative rounded-xl border border-line bg-white p-2.5 hover:bg-brand-light" aria-label={t('notifications.title', 'Notifications')}>
        <Bell className="h-5 w-5" />
        {unread > 0 && <span className="absolute -end-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-bold text-ink">{unread > 9 ? '9+' : unread}</span>}
      </button>
      {open && (
        <div className={`absolute z-40 mt-2 w-80 max-w-[90vw] overflow-hidden rounded-2xl border border-line bg-white shadow-2xl ${isRtl ? 'left-0' : 'right-0'}`}>
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <span className="font-semibold">{t('notifications.title', 'Notifications')}</span>
            <button onClick={markAll} disabled={!unread} className="inline-flex items-center gap-1 text-xs font-semibold text-brand disabled:opacity-40"><CheckCheck className="h-4 w-4" />{t('notifications.markAll', 'Mark all read')}</button>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {items.length === 0 && <p className="px-4 py-8 text-center text-sm text-ink/50">{t('notifications.empty', 'You are all caught up.')}</p>}
            {items.map((n) => (
              <button key={n._id} onClick={() => markRead(n._id)} className={`block w-full border-b border-line/60 px-4 py-3 text-start hover:bg-surface ${n.isRead ? '' : 'bg-brand-light/40'}`}>
                <p className="text-sm font-semibold">{lang === 'ur' && n.titleUr ? n.titleUr : n.title}</p>
                <p className="mt-0.5 text-xs text-ink/70">{lang === 'ur' && n.messageUr ? n.messageUr : n.message}</p>
                <p className="mt-1 text-[11px] text-ink/40">{timeAgo(n.createdAt)}</p>
              </button>
            ))}
          </div>
          <Link to={all} onClick={() => setOpen(false)} className="block border-t border-line px-4 py-3 text-center text-sm font-semibold text-brand hover:bg-surface">{t('notifications.viewAll', 'View all')}</Link>
        </div>
      )}
    </div>
  );
}
