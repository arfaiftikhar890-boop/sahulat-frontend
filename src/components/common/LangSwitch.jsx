import { Languages } from 'lucide-react';
import { useLang } from '../../context/LangContext.jsx';

export default function LangSwitch({ className = '' }) {
  const { lang, setLang } = useLang();
  return (
    <button onClick={() => setLang(lang === 'en' ? 'ur' : 'en')} className={`inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-2 text-sm font-semibold hover:bg-brand-light ${className}`} aria-label="Switch language">
      <Languages className="h-4 w-4 text-brand" />{lang === 'en' ? 'اردو' : 'English'}
    </button>
  );
}
