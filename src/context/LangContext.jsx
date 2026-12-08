import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import ur from '../utils/ur.js';

const LangContext = createContext(null);
export const useLang = () => useContext(LangContext);

// t(key, englishDefault). English text lives next to the code, Urdu in utils/ur.js.
// If an Urdu string is missing the English default is shown, so the UI never breaks.
export function LangProvider({ children }) {
  const [lang, setLangState] = useState(() => localStorage.getItem('sahulat_lang') || 'en'); // UI preference only
  const setLang = useCallback((l) => { setLangState(l); localStorage.setItem('sahulat_lang', l); }, []);
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr'; }, [lang]);
  const value = useMemo(() => ({
    lang, setLang, isRtl: lang === 'ur',
    t: (key, fallback = key, vars) => {
      let s = (lang === 'ur' && ur[key]) || fallback;
      if (vars) Object.entries(vars).forEach(([k, v]) => { s = s.replace(`{${k}}`, v); });
      return s;
    },
    // Pick the Urdu or English version of a DB field pair (nameEn / nameUr).
    loc: (obj, base = 'name') => (obj ? (lang === 'ur' ? obj[`${base}Ur`] : obj[`${base}En`]) || obj[`${base}En`] || '' : ''),
  }), [lang, setLang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}
