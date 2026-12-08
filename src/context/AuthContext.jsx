import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { get, post, setCsrfToken } from '../services/api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [providerProfile, setProviderProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const { data } = await get('/auth/me');
      setCsrfToken(data.csrfToken); setUser(data.user); setProviderProfile(data.providerProfile);
      return data.user;
    } catch { setCsrfToken(null); setUser(null); setProviderProfile(null); return null; }
  }, []);

  useEffect(() => { refresh().finally(() => setLoading(false)); }, [refresh]);
  useEffect(() => {
    const onUnauthorized = () => { setCsrfToken(null); setUser(null); };
    window.addEventListener('sahulat:unauthorized', onUnauthorized);
    return () => window.removeEventListener('sahulat:unauthorized', onUnauthorized);
  }, []);

  const startSession = async (path, body) => {
    const { data } = await post(path, body);
    setCsrfToken(data.csrfToken); setUser(data.user);
    if (data.user.role === 'PROVIDER') await refresh();
    return data.user;
  };
  const login = (email, password) => startSession('/auth/login', { email, password });
  const register = (payload) => startSession('/auth/register', payload);
  const logout = async () => { try { await post('/auth/logout'); } finally { setCsrfToken(null); setUser(null); setProviderProfile(null); } };

  return <AuthContext.Provider value={{ user, setUser, providerProfile, loading, login, register, logout, refresh }}>{children}</AuthContext.Provider>;
}
