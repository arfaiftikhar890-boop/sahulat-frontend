import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Loader2 } from 'lucide-react';
import { Field, PageHeader } from '../../components/common/ui.jsx';
import { ProfileStatusBanner } from './Dashboard.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLang } from '../../context/LangContext.jsx';
import { get, post, errMsg } from '../../services/api.js';
import { CITIES } from '../../utils/format.js';

export default function Apply() {
  const { t, loc } = useLang(); const { providerProfile, user, refresh } = useAuth(); const nav = useNavigate(); const [busy, setBusy] = useState(false);
  const { data: services } = useFetch(() => get('/services'), []);
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: { city: user.city || 'Karachi', area: user.area || '' } });
  const req = t('val.required', 'This field is required');
  const canApply = !providerProfile || providerProfile.status === 'REJECTED';
  const submit = async (v) => {
    setBusy(true);
    try {
      const fd = new FormData();
      ['categoryId', 'city', 'area', 'experienceYears', 'bio'].forEach((k) => v[k] !== undefined && v[k] !== '' && fd.append(k, v[k]));
      fd.append('cnic', v.cnic[0]); Array.from(v.certificates || []).slice(0, 5).forEach((f) => fd.append('certificates', f)); if (v.profileImage?.[0]) fd.append('profileImage', v.profileImage[0]);
      await post('/providers/apply', fd); await refresh(); toast.success(t('provider.applied', 'Application submitted. We will review your documents shortly.')); nav('/provider/dashboard');
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };
  return (
    <>
      <PageHeader title={t('provider.applyTitle', 'Provider application')} />
      <ProfileStatusBanner status={providerProfile?.status} reason={providerProfile?.rejectionReason} suspended={providerProfile?.isSuspended} />
      {canApply && (
        <form onSubmit={handleSubmit(submit)} className="card space-y-5 p-6" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('provider.category', 'Service category')} error={errors.categoryId?.message}><select className="input" {...register('categoryId', { required: req })}><option value="">—</option>{services?.map((s) => <option key={s._id} value={s._id}>{loc(s)}</option>)}</select></Field>
            <Field label={t('provider.experience', 'Years of experience')}><input type="number" min="0" max="60" className="input" {...register('experienceYears')} /></Field>
            <Field label={t('common.city', 'City')}><select className="input" {...register('city', { required: req })}>{CITIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
            <Field label={t('common.area', 'Area')} error={errors.area?.message}><input className="input" {...register('area', { required: req })} /></Field>
          </div>
          <Field label={t('provider.bio', 'Short bio')}><textarea rows="3" maxLength="600" className="input" {...register('bio')} /></Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label={t('provider.cnic', 'CNIC (photo or PDF)')} error={errors.cnic?.message}><input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="input p-2 text-xs" {...register('cnic', { required: req })} /></Field>
            <Field label={t('provider.certs', 'Certificates')}><input type="file" multiple accept="image/jpeg,image/png,image/webp,application/pdf" className="input p-2 text-xs" {...register('certificates')} /></Field>
            <Field label={t('provider.photo', 'Profile photo')}><input type="file" accept="image/jpeg,image/png,image/webp" className="input p-2 text-xs" {...register('profileImage')} /></Field>
          </div>
          <p className="text-xs text-ink/50">{t('provider.fileHint', 'JPG, PNG, WEBP or PDF, max 5 MB each. Only verified providers receive bookings.')}</p>
          <button className="btn-primary" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{t('provider.submitApp', 'Submit application')}</button>
        </form>)}
    </>
  );
}
