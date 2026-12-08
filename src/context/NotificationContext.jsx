import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext.jsx';
import { useLang } from './LangContext.jsx';
import { get, patch, SOCKET_URL } from '../services/api.js';

const Ctx = createContext(null);
export const useNotifications = () => useContext(Ctx);

// Persistent notifications come from MongoDB; the Socket.IO connection only pushes new ones live.
export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const { lang } = useLang();
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const langRef = useRef(lang); langRef.current = lang;

  const load = useCallback(async () => {
    try { const { data, meta } = await get('/notifications', { limit: 10 }); setItems(data); setUnread(meta.unread); } catch { /* bell stays empty */ }
  }, []);

  useEffect(() => {
    if (!user) { setItems([]); setUnread(0); return undefined; }
    load();
    const socket = io(SOCKET_URL, {
      // fresh short-lived token on every (re)connect; the server decides which rooms we join
      auth: (cb) => get('/auth/socket-token').then(({ data }) => cb({ token: data.token })).catch(() => cb({})),
    });
    socket.on('notification:new', (n) => {
      setItems((prev) => [n, ...prev].slice(0, 10)); setUnread((u) => u + 1);
      toast(langRef.current === 'ur' && n.titleUr ? n.titleUr : n.title, { icon: '🔔' });
    });
    socket.on('booking:updated', (detail) => window.dispatchEvent(new CustomEvent('sahulat:booking', { detail })));
    socket.on('marketplace:activity', (detail) => window.dispatchEvent(new CustomEvent('sahulat:booking', { detail })));
    return () => socket.disconnect();
  }, [user, load]);

  const markRead = async (id) => {
    setItems((p) => p.map((n) => (n._id === id ? { ...n, isRead: true } : n))); setUnread((u) => Math.max(0, u - 1));
    try { await patch(`/notifications/${id}/read`); } catch { load(); }
  };
  const markAll = async () => { setItems((p) => p.map((n) => ({ ...n, isRead: true }))); setUnread(0); try { await patch('/notifications/read-all'); } catch { load(); } };

  return <Ctx.Provider value={{ items, unread, markRead, markAll, reload: load }}>{children}</Ctx.Provider>;
}
