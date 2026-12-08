import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { PageHeader, Skeleton, ErrorState, EmptyState } from '../../components/common/ui.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useLang } from '../../context/LangContext.jsx';
import { get } from '../../services/api.js';
import { money } from '../../utils/format.js';
import { BarChart3 } from 'lucide-react';

const COLORS = ['#087F5B', '#F4B942', '#38A89D', '#6C8EAD', '#C9694B', '#8E7CC3'];
const Box = ({ title, children }) => <div className="card p-5"><h3 className="mb-4 font-semibold">{title}</h3><div className="h-72" dir="ltr">{children}</div></div>;

// All numbers come from MongoDB aggregation pipelines (/api/admin/analytics): nothing is hard-coded.
export default function Analytics() {
  const { t, loc } = useLang();
  const { data: a, loading, error, reload } = useFetch(() => get('/admin/analytics', { days: 30 }), [], { live: true });
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading) return <div className="grid gap-5 lg:grid-cols-2">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-80" />)}</div>;
  if (!a.byStatus.length) return <EmptyState icon={BarChart3} title={t('admin.noData', 'No data yet')} text={t('admin.noDataText', 'Charts appear once bookings exist. Run the seed script for demo data.')} />;
  const status = a.byStatus.map((s) => ({ name: t(`status.${s.status}`, s.status), value: s.count }));
  const cats = a.byCategory.map((c) => ({ name: loc(c, 'name'), count: c.count }));
  const loc2 = a.byLocation.map((l) => ({ name: `${l.area}, ${l.city}`, count: l.count }));
  return (
    <>
      <PageHeader title={t('nav.analytics', 'Analytics')} subtitle={t('admin.analyticsSub', 'Live data from MongoDB.')} />
      <div className="grid gap-5 lg:grid-cols-2">
        <Box title={t('admin.byStatus', 'Bookings by status')}><ResponsiveContainer><PieChart><Pie data={status} dataKey="value" nameKey="name" innerRadius={55} outerRadius={95} paddingAngle={3}>{status.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /><Legend /></PieChart></ResponsiveContainer></Box>
        <Box title={t('admin.byCategory', 'Bookings by category')}><ResponsiveContainer><BarChart data={cats}><CartesianGrid strokeDasharray="3 3" stroke="#E4E9E6" /><XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-25} textAnchor="end" height={60} /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="count" fill="#087F5B" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></Box>
        <Box title={t('admin.byLocation', 'Bookings by city / area')}><ResponsiveContainer><BarChart data={loc2} layout="vertical" margin={{ left: 40 }}><CartesianGrid strokeDasharray="3 3" stroke="#E4E9E6" /><XAxis type="number" allowDecimals={false} /><YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={120} /><Tooltip /><Bar dataKey="count" fill="#F4B942" radius={[0, 6, 6, 0]} /></BarChart></ResponsiveContainer></Box>
        <Box title={t('admin.revenueTime', 'Revenue over time (30 days)')}><ResponsiveContainer><LineChart data={a.revenueOverTime}><CartesianGrid strokeDasharray="3 3" stroke="#E4E9E6" /><XAxis dataKey="date" tick={{ fontSize: 10 }} /><YAxis /><Tooltip formatter={(v) => money(v)} /><Line type="monotone" dataKey="revenue" stroke="#087F5B" strokeWidth={3} dot={{ r: 3 }} /></LineChart></ResponsiveContainer></Box>
      </div>
      <div className="card mt-5 overflow-x-auto p-5"><h3 className="mb-4 font-semibold">{t('admin.perf', 'Provider performance')}</h3>
        <table className="w-full min-w-[520px] text-sm"><thead className="text-xs text-ink/50"><tr>{[t('booking.provider', 'Provider'), t('admin.jobs', 'Jobs'), t('dash.completed', 'Completed'), t('admin.rating', 'Rating'), t('admin.revenueCol', 'Revenue')].map((h) => <th key={h} className="py-2 text-start font-medium">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-line">{a.providerPerformance.map((p) => <tr key={p.providerId}><td className="py-3 font-semibold">{p.name}</td><td>{p.jobs}</td><td>{p.completed}</td><td>{p.rating ? `★ ${p.rating}` : '—'}</td><td>{money(p.revenue)}</td></tr>)}</tbody></table></div>
    </>
  );
}
