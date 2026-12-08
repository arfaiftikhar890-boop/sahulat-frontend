import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShieldCheck, Wallet, Radio, Languages, CheckCircle2, ArrowRight, ArrowLeft, Quote, MapPin, Clock } from 'lucide-react';
import { ServiceIcon, Skeleton, Stars, VerifiedBadge } from '../../components/common/ui.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { get } from '../../services/api.js';
import { useLang } from '../../context/LangContext.jsx';

function TrackingPreview() {
  const { t } = useLang();
  const steps = [t('status.REQUESTED', 'Requested'), t('status.ACCEPTED', 'Accepted'), t('status.ON_THE_WAY', 'On the way'), t('status.IN_PROGRESS', 'In progress'), t('status.COMPLETED', 'Completed')];
  return (
    <div className="card relative mx-auto w-full max-w-md p-6 shadow-lift">
      <div className="flex items-center justify-between"><span className="text-sm font-semibold text-ink/60">SH-2026-0001</span><span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-800 ring-1 ring-inset ring-indigo-200">{steps[2]}</span></div>
      <p className="mt-3 text-lg font-bold">{t('landing.previewTitle', 'Kitchen tap repair')}</p>
      <p className="mt-1 flex items-center gap-1.5 text-sm text-ink/60"><MapPin className="h-4 w-4" />Gulshan-e-Iqbal, Karachi <Clock className="ms-2 h-4 w-4" />11:00–13:00</p>
      <ol className="mt-6 space-y-4">
        {steps.map((s, i) => (
          <li key={s} className="flex items-center gap-3">
            <span className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${i <= 2 ? 'bg-brand text-white' : 'bg-slate-100 text-slate-400'}`}>{i < 2 ? <CheckCircle2 className="h-4 w-4" /> : i + 1}</span>
            <span className={`text-sm ${i <= 2 ? 'font-semibold' : 'text-ink/40'}`}>{s}</span>
            {i === 2 && <span className="ms-auto flex items-center gap-1.5 text-xs font-medium text-brand"><span className="relative flex h-2 w-2"><span className="absolute h-2 w-2 animate-ping rounded-full bg-brand opacity-70" /><span className="h-2 w-2 rounded-full bg-brand" /></span>{t('landing.live', 'Live')}</span>}
          </li>))}
      </ol>
    </div>
  );
}

export default function Landing() {
  const { t, loc } = useLang(); const nav = useNavigate(); const [q, setQ] = useState('');
  const { data: services, loading } = useFetch(() => get('/services'), []);
  const { data: pros } = useFetch(() => get('/providers', { sort: 'rating', limit: 4 }), []);
  const Arrow = document.documentElement.dir === 'rtl' ? ArrowLeft : ArrowRight;
  const go = (e) => { e.preventDefault(); nav(`/services${q ? `?q=${encodeURIComponent(q)}` : ''}`); };

  const how = [
    [Search, t('landing.how1', 'Find a service'), t('landing.how1d', 'Search or browse verified providers near you.')],
    [Radio, t('landing.how2', 'Book and track live'), t('landing.how2d', 'Pick a time slot and watch your booking move in real time.')],
    [Wallet, t('landing.how3', 'Pay when it is done'), t('landing.how3d', 'Pay through your Sahulat Wallet and get a receipt with QR.')],
  ];
  const why = [
    [ShieldCheck, t('landing.why1', 'Verified professionals'), t('landing.why1d', 'Every provider submits CNIC and certificates that our team reviews.')],
    [Radio, t('landing.why2', 'Live updates'), t('landing.why2d', 'Instant notifications at each step, from acceptance to completion.')],
    [Wallet, t('landing.why3', 'Simple, safe payments'), t('landing.why3d', 'Prices are fixed up front and payments are protected by refunds on cancellation.')],
    [Languages, t('landing.why4', 'English and Urdu'), t('landing.why4d', 'The whole app works in both languages, right-to-left included.')],
  ];
  const reviews = [
    ['Ayesha K.', 'Karachi', t('landing.rev1', 'The plumber arrived within the hour and I could see exactly when he was on the way. No more phone tag.')],
    ['Bilal A.', 'Lahore', t('landing.rev2', 'I booked an AC technician for the next morning. The price was clear before I confirmed.')],
    ['Sana M.', 'Islamabad', t('landing.rev3', 'Finding a trustworthy tutor for my son took two minutes. The verified badge made the choice easy.')],
  ];

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-light/60 to-surface">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div>
            <p className="mb-4 inline-block rounded-full bg-white px-3 py-1 text-sm font-medium text-brand-dark shadow-card">{t('brand.tagline', 'Har Zaroorat, Aik Jagah.')}</p>
            <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">{t('landing.title', 'Everyday Services, Made Simple.')}</h1>
            <p className="mt-5 max-w-xl text-lg text-ink/70">{t('landing.subtitle', 'Book trusted home services, healthcare, and everyday help — all in one place.')}</p>
            <form onSubmit={go} className="mt-8 flex max-w-xl items-center gap-2 rounded-2xl border border-line bg-white p-2 shadow-card">
              <Search className="ms-3 h-5 w-5 shrink-0 text-ink/40" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('landing.search', 'Try “plumber”, “AC repair” or “tutor”')} className="min-w-0 flex-1 bg-transparent px-2 py-2.5 text-sm outline-none" aria-label="Search services" />
              <button className="btn-primary">{t('common.search', 'Search')}</button>
            </form>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink/60">
              {[t('landing.pill1', 'Verified providers'), t('landing.pill2', 'Fixed prices'), t('landing.pill3', 'Live tracking')].map((x) => <span key={x} className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-brand" />{x}</span>)}
            </div>
          </div>
          <TrackingPreview />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex items-end justify-between"><h2 className="text-2xl font-bold sm:text-3xl">{t('landing.popular', 'Popular services')}</h2><Link to="/services" className="flex items-center gap-1 text-sm font-semibold text-brand">{t('common.seeAll', 'See all')}<Arrow className="h-4 w-4" /></Link></div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {loading ? Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-32" />) : services?.slice(0, 8).map((s) => (
            <Link key={s._id} to={`/services/${s._id}`} className="card group p-5 transition hover:-translate-y-1 hover:shadow-lift">
              <div className="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-brand-light text-brand transition group-hover:bg-brand group-hover:text-white"><ServiceIcon name={s.icon} /></div>
              <p className="font-semibold">{loc(s, 'name')}</p><p className="mt-0.5 text-sm text-ink/60">{t('common.from', 'From')} PKR {s.basePrice.toLocaleString()}</p>
            </Link>))}
        </div>
      </section>

      <section id="how" className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold sm:text-3xl">{t('landing.how', 'How Sahulat works')}</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {how.map(([Icon, title, text], i) => (
              <li key={title} className="flex gap-4"><div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand text-white"><Icon className="h-6 w-6" /></div>
                <div><p className="text-xs font-semibold text-brand">{t('landing.step', 'Step')} {i + 1}</p><h3 className="font-semibold">{title}</h3><p className="mt-1 text-sm text-ink/60">{text}</p></div></li>))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <h2 className="text-2xl font-bold sm:text-3xl">{t('landing.why', 'Why choose Sahulat')}</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {why.map(([Icon, title, text]) => <div key={title} className="card p-6"><Icon className="mb-4 h-7 w-7 text-brand" /><h3 className="font-semibold">{title}</h3><p className="mt-2 text-sm text-ink/60">{text}</p></div>)}
        </div>
      </section>

      {pros?.length > 0 && (
        <section className="bg-white py-16"><div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold sm:text-3xl">{t('landing.pros', 'Top-rated verified professionals')}</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {pros.map((p) => (
              <Link key={p.id} to={`/services/${p.categories?.[0]?._id}`} className="card p-5 transition hover:-translate-y-0.5 hover:shadow-lift">
                <div className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-light text-xl font-bold text-brand">{p.name?.[0]}</div>
                <p className="mt-3 font-semibold">{p.name}</p><p className="text-sm text-ink/60">{p.categories?.map((c) => loc(c)).join(', ')}</p>
                <div className="mt-2 flex items-center gap-2"><Stars value={p.ratingAvg} count={p.ratingCount} /><VerifiedBadge /></div>
              </Link>))}
          </div></div></section>)}

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <h2 className="text-2xl font-bold sm:text-3xl">{t('landing.testimonials', 'Households that book with Sahulat')}</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {reviews.map(([name, city, text]) => <figure key={name} className="card p-6"><Quote className="mb-3 h-6 w-6 text-accent" /><blockquote className="text-sm text-ink/80">{text}</blockquote><figcaption className="mt-4 text-sm font-semibold">{name} <span className="font-normal text-ink/50">· {city}</span></figcaption></figure>)}
        </div>
      </section>

      <section className="px-4 sm:px-6"><div className="mx-auto max-w-7xl rounded-3xl bg-brand px-6 py-14 text-center text-white sm:px-12">
        <h2 className="text-2xl font-bold sm:text-3xl">{t('landing.ctaTitle', 'Ready to get things done?')}</h2>
        <p className="mx-auto mt-3 max-w-xl text-white/80">{t('landing.ctaText', 'Create a free account and book your first service in under two minutes. Professionals can join and start earning.')}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3"><Link to="/register" className="btn bg-white text-brand-dark hover:bg-brand-light">{t('landing.ctaBook', 'Book a service')}</Link><Link to="/register?role=PROVIDER" className="btn border border-white/40 text-white hover:bg-white/10">{t('landing.ctaJoin', 'Join as a provider')}</Link></div>
      </div></section>
    </div>
  );
}
