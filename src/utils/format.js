export const money = (n) => `PKR ${Number(n || 0).toLocaleString('en-PK')}`;
export const fmtDate = (d, lang = 'en') => d ? new Date(d).toLocaleDateString(lang === 'ur' ? 'ur-PK' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '';
export const fmtDateTime = (d, lang = 'en') => d ? new Date(d).toLocaleString(lang === 'ur' ? 'ur-PK' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
export const timeAgo = (d) => {
  const s = Math.floor((Date.now() - new Date(d)) / 1000);
  if (s < 60) return 'just now'; if (s < 3600) return `${Math.floor(s / 60)}m ago`; if (s < 86400) return `${Math.floor(s / 3600)}h ago`; return `${Math.floor(s / 86400)}d ago`;
};
export const SLOTS = ['09:00-11:00', '11:00-13:00', '14:00-16:00', '16:00-18:00', '18:00-20:00'];
export const CITIES = ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar', 'Quetta'];
export const STATUS_FLOW = ['REQUESTED', 'ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS', 'COMPLETED'];
export const STATUS_STYLE = {
  REQUESTED: 'bg-amber-50 text-amber-800 ring-amber-200', ACCEPTED: 'bg-sky-50 text-sky-800 ring-sky-200', ON_THE_WAY: 'bg-indigo-50 text-indigo-800 ring-indigo-200',
  IN_PROGRESS: 'bg-violet-50 text-violet-800 ring-violet-200', COMPLETED: 'bg-emerald-50 text-emerald-800 ring-emerald-200', CANCELLED: 'bg-rose-50 text-rose-800 ring-rose-200',
  PENDING: 'bg-amber-50 text-amber-800 ring-amber-200', VERIFIED: 'bg-emerald-50 text-emerald-800 ring-emerald-200', REJECTED: 'bg-rose-50 text-rose-800 ring-rose-200',
  PAID: 'bg-emerald-50 text-emerald-800 ring-emerald-200', UNPAID: 'bg-slate-100 text-slate-700 ring-slate-200', REFUNDED: 'bg-sky-50 text-sky-800 ring-sky-200',
  SUCCESSFUL: 'bg-emerald-50 text-emerald-800 ring-emerald-200', SUSPENDED: 'bg-rose-50 text-rose-800 ring-rose-200', ACTIVE: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
};
export const dashboardPath = (role) => (role === 'ADMIN' ? '/admin/dashboard' : role === 'PROVIDER' ? '/provider/dashboard' : '/customer/dashboard');
export const today = () => new Date().toISOString().slice(0, 10);
