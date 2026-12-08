import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Loader2, User, Wrench } from 'lucide-react';
import { Field, Logo } from '../../components/common/ui.jsx';
import LangSwitch from '../../components/common/LangSwitch.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLang } from '../../context/LangContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { get, post, errMsg } from '../../services/api.js';
import { CITIES, dashboardPath } from '../../utils/format.js';

export default function Register() {
  const { t, loc } = useLang(); const { register: signUp } = useAuth(); const nav = useNavigate(); const [params] = useSearchParams();
  const [role, setRole] = useState(params.get('role') === 'PROVIDER' ? 'PROVIDER' : 'CUSTOMER'); const [busy, setBusy] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: { city: 'Karachi' } });
  const { data: services } = useFetch(() => get('/services'), []);
  const req = t('val.required', 'This field is required');

  const submit = async (v) => {
    setBusy(true);
    try {
      const user = await signUp({ name: v.name, email: v.email, phone: v.phone, password: v.password, city: v.city, area: v.area, role });
      if (role === 'PROVIDER') {
        // Step 2: upload documents (multipart) to /providers/apply -> Cloudinary
        const fd = new FormData();
        ['categoryId', 'city', 'area', 'experienceYears', 'bio'].forEach((k) => v[k] !== undefined && v[k] !== '' && fd.append(k, v[k]));
        fd.append('cnic', v.cnic[0]);
        Array.from(v.certificates || []).slice(0, 5).forEach((f) => fd.append('certificates', f));
        if (v.profileImage?.[0]) fd.append('profileImage', v.profileImage[0]);
        try { await post('/providers/apply', fd); toast.success(t('provider.applied', 'Application submitted. We will review your documents shortly.')); }
        catch (e) { toast.error(errMsg(e)); nav('/provider/apply'); return; }
      } else toast.success(t('auth.created', 'Account created. Welcome to Sahulat!'));
      nav(dashboardPath(user.role), { replace: true });
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-b from-brand-light/60 to-surface px-4 py-10">
      <div className="w-full max-w-2xl">
        <div className="mb-6 flex items-center justify-between"><Logo /><LangSwitch /></div>
        <form onSubmit={handleSubmit(submit)} className="card space-y-5 p-6 sm:p-8" noValidate>
          <div><h1 className="text-2xl font-bold">{t('auth.registerTitle', 'Create your account')}</h1></div>
          <div className="grid grid-cols-2 gap-3">
            {[['CUSTOMER', User, t('auth.roleCustomer', 'I need a service')], ['PROVIDER', Wrench, t('auth.roleProvider', 'I offer a service')]].map(([r, Icon, label]) => (
              <button type="button" key={r} onClick={() => setRole(r)} className={`flex items-center gap-3 rounded-2xl border p-4 text-start text-sm font-semibold transition ${role === r ? 'border-brand bg-brand-light text-brand-dark' : 'border-line bg-white hover:bg-surface'}`}><Icon className="h-5 w-5" />{label}</button>))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('auth.name', 'Full name')} error={errors.name?.message}><input className="input" {...register('name', { required: req, minLength: { value: 2, message: t('val.short', 'Too short') } })} /></Field>
            <Field label={t('auth.phone', 'Mobile number')} error={errors.phone?.message} hint="03XXXXXXXXX"><input className="input" inputMode="tel" {...register('phone', { required: req, pattern: { value: /^(\+?92|0)?3\d{9}$/, message: t('val.phone', 'Enter a valid Pakistani mobile number') } })} /></Field>
            <Field label={t('auth.email', 'Email')} error={errors.email?.message}><input type="email" className="input" {...register('email', { required: req, pattern: { value: /^\S+@\S+\.\S+$/, message: t('val.email', 'Enter a valid email') } })} /></Field>
            <Field label={t('auth.password', 'Password')} error={errors.password?.message} hint={t('val.passHint', 'At least 8 characters, with a letter and a number')}><input type="password" autoComplete="new-password" className="input" {...register('password', { required: req, minLength: { value: 8, message: t('val.passHint', 'At least 8 characters, with a letter and a number') }, validate: (x) => (/[A-Za-z]/.test(x) && /\d/.test(x)) || t('val.passHint', 'At least 8 characters, with a letter and a number') })} /></Field>
            <Field label={t('common.city', 'City')} error={errors.city?.message}><select className="input" {...register('city', { required: req })}>{CITIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
            <Field label={t('common.area', 'Area')} error={errors.area?.message}><input className="input" placeholder="e.g. Gulshan-e-Iqbal" {...register('area', { required: role === 'PROVIDER' ? req : false })} /></Field>
          </div>
          {role === 'PROVIDER' && (
            <div className="space-y-4 rounded-2xl bg-surface p-4">
              <p className="text-sm font-semibold">{t('provider.details', 'Your professional details')}</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t('provider.category', 'Service category')} error={errors.categoryId?.message}><select className="input" {...register('categoryId', { required: req })}><option value="">—</option>{services?.map((s) => <option key={s._id} value={s._id}>{loc(s)}</option>)}</select></Field>
                <Field label={t('provider.experience', 'Years of experience')}><input type="number" min="0" max="60" className="input" {...register('experienceYears')} /></Field>
              </div>
              <Field label={t('provider.bio', 'Short bio')}><textarea rows="3" maxLength="600" className="input" {...register('bio')} /></Field>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label={t('provider.cnic', 'CNIC (photo or PDF)')} error={errors.cnic?.message}><input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="input p-2 text-xs" {...register('cnic', { required: req })} /></Field>
                <Field label={t('provider.certs', 'Certificates')}><input type="file" multiple accept="image/jpeg,image/png,image/webp,application/pdf" className="input p-2 text-xs" {...register('certificates')} /></Field>
                <Field label={t('provider.photo', 'Profile photo')}><input type="file" accept="image/jpeg,image/png,image/webp" className="input p-2 text-xs" {...register('profileImage')} /></Field>
              </div>
              <p className="text-xs text-ink/50">{t('provider.fileHint', 'JPG, PNG, WEBP or PDF, max 5 MB each. Only verified providers receive bookings.')}</p>
            </div>)}
          <button className="btn-primary w-full" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{t('nav.register', 'Sign up')}</button>
          <p className="text-center text-sm text-ink/60">{t('auth.haveAccount', 'Already have an account?')} <Link to="/login" className="font-semibold text-brand">{t('nav.login', 'Log in')}</Link></p>
        </form>
      </div>
    </div>
  );
}
