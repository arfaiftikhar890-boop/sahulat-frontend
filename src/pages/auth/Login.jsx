import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Loader2 } from 'lucide-react';
import { Field, Logo } from '../../components/common/ui.jsx';
import LangSwitch from '../../components/common/LangSwitch.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLang } from '../../context/LangContext.jsx';
import { errMsg } from '../../services/api.js';
import { dashboardPath } from '../../utils/format.js';

const DEMOS = [['customer@sahulat.demo', 'Customer'], ['provider@sahulat.demo', 'Provider'], ['admin@sahulat.demo', 'Admin']];

export default function Login() {
  const { t } = useLang(); const { login } = useAuth(); const nav = useNavigate(); const loc = useLocation();
  const { register, handleSubmit, setValue, formState: { errors } } = useForm(); const [busy, setBusy] = useState(false);
  const submit = async (v) => {
    setBusy(true);
    try { const u = await login(v.email, v.password); toast.success(t('auth.welcomeBack', 'Welcome back, {name}!', { name: u.name.split(' ')[0] })); nav(loc.state?.from && u.role === 'CUSTOMER' ? loc.state.from : dashboardPath(u.role), { replace: true }); }
    catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };
  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-b from-brand-light/60 to-surface px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-between"><Logo /><LangSwitch /></div>
        <form onSubmit={handleSubmit(submit)} className="card space-y-5 p-8" noValidate>
          <div><h1 className="text-2xl font-bold">{t('auth.loginTitle', 'Welcome back')}</h1><p className="mt-1 text-sm text-ink/60">{t('auth.loginSub', 'Log in to book and track your services.')}</p></div>
          <Field label={t('auth.email', 'Email')} error={errors.email?.message}><input type="email" autoComplete="email" className="input" {...register('email', { required: t('val.required', 'This field is required') })} /></Field>
          <Field label={t('auth.password', 'Password')} error={errors.password?.message}><input type="password" autoComplete="current-password" className="input" {...register('password', { required: t('val.required', 'This field is required') })} /></Field>
          <button className="btn-primary w-full" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{t('nav.login', 'Log in')}</button>
          <p className="text-center text-sm text-ink/60">{t('auth.noAccount', 'New to Sahulat?')} <Link to="/register" className="font-semibold text-brand">{t('nav.register', 'Sign up')}</Link></p>
        </form>
        {import.meta.env.VITE_DEMO_HINTS === 'true' && (
          <div className="mt-4 rounded-2xl border border-dashed border-brand/40 bg-white/70 p-4 text-center text-sm">
            <p className="mb-2 font-medium text-ink/70">{t('auth.demo', 'Demo accounts (password set during seeding)')}</p>
            <div className="flex flex-wrap justify-center gap-2">{DEMOS.map(([e, l]) => <button key={e} type="button" className="btn-outline px-3 py-1.5" onClick={() => setValue('email', e)}>{l}</button>)}</div>
          </div>)}
      </div>
    </div>
  );
}
