import { useCallback, useEffect, useRef, useState } from 'react';
import { errMsg } from '../services/api.js';

// useFetch(() => get('/x'), [deps], { live: true })  ->  { data, meta, loading, error, reload }
// With live:true the data refetches silently when a Socket.IO "booking:updated" event arrives.
export function useFetch(fn, deps = [], { live = false } = {}) {
  const [state, setState] = useState({ data: null, meta: null, loading: true, error: null });
  const fnRef = useRef(fn); fnRef.current = fn;
  const run = useCallback(async (silent) => {
    if (!silent) setState((s) => ({ ...s, loading: true, error: null }));
    try { const r = await fnRef.current(); setState({ data: r.data, meta: r.meta, loading: false, error: null }); }
    catch (e) { setState((s) => ({ ...s, loading: false, error: errMsg(e) })); }
  }, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { run(false); }, deps);
  useEffect(() => {
    if (!live) return undefined;
    const h = () => run(true);
    window.addEventListener('sahulat:booking', h);
    return () => window.removeEventListener('sahulat:booking', h);
  }, [live, run]);
  return { ...state, reload: () => run(false), refresh: () => run(true) };
}

export function useDebounce(value, ms = 400) {
  const [v, setV] = useState(value);
  useEffect(() => { const t = setTimeout(() => setV(value), ms); return () => clearTimeout(t); }, [value, ms]);
  return v;
}
