import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

// The JWT lives in an httpOnly cookie (JavaScript can't read it). Only the CSRF token is kept in memory.
const api = axios.create({ baseURL: API_URL, withCredentials: true });
let csrfToken = null;
export const setCsrfToken = (t) => { csrfToken = t; };

api.interceptors.request.use((cfg) => {
  if (csrfToken && !['get', 'head', 'options'].includes((cfg.method || 'get').toLowerCase())) cfg.headers['X-CSRF-Token'] = csrfToken;
  return cfg;
});
api.interceptors.response.use((r) => r, (err) => {
  if (err.response?.status === 401 && !String(err.config?.url).startsWith('/auth/')) window.dispatchEvent(new Event('sahulat:unauthorized'));
  return Promise.reject(err);
});

export const errMsg = (e) => e?.response?.data?.errors?.[0]?.message || e?.response?.data?.message || (e?.code === 'ERR_NETWORK' ? 'Cannot reach the server. Check your connection.' : e?.message) || 'Something went wrong';

// Every helper resolves to { data, meta } from the API's { success, data, meta } envelope.
const unwrap = (p) => p.then((r) => ({ data: r.data.data, meta: r.data.meta }));
export const get = (url, params) => unwrap(api.get(url, { params }));
export const post = (url, body, config) => unwrap(api.post(url, body, config));
export const put = (url, body) => unwrap(api.put(url, body));
export const patch = (url, body) => unwrap(api.patch(url, body));
export const download = async (url, filename) => {
  const r = await api.get(url, { responseType: 'blob' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(r.data); a.download = filename; a.click(); URL.revokeObjectURL(a.href);
};
export default api;
