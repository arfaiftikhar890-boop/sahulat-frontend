import { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, WalletCards } from 'lucide-react';
import { PageHeader, EmptyState, ErrorState, SkeletonList, Pagination } from '../../components/common/ui.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { useLang } from '../../context/LangContext.jsx';
import { get } from '../../services/api.js';
import { money, fmtDateTime } from '../../utils/format.js';

export default function Wallet() {
  const { t, lang } = useLang(); const [page, setPage] = useState(1);
  const w = useFetch(() => get('/wallet'), [], { live: true });
  const tx = useFetch(() => get('/wallet/transactions', { page, limit: 8 }), [page], { live: true });
  return (
    <>
      <PageHeader title={t('wallet.title', 'Sahulat Wallet')} subtitle={t('wallet.sub', 'Simulated wallet for the demo. No real money is involved.')} />
      <div className="card bg-gradient-to-br from-brand to-brand-dark p-8 text-white"><p className="text-sm text-white/70">{t('wallet.balance', 'Available balance')}</p><p className="mt-1 text-4xl font-extrabold">{w.data ? money(w.data.balance) : '…'}</p></div>
      <h2 className="mb-3 mt-8 text-lg font-bold">{t('wallet.history', 'Transaction history')}</h2>
      {tx.error ? <ErrorState message={tx.error} onRetry={tx.reload} /> : tx.loading ? <SkeletonList rows={4} h="h-16" /> : !tx.data.length ? <EmptyState icon={WalletCards} title={t('wallet.none', 'No transactions yet')} /> : (
        <div className="card divide-y divide-line">{tx.data.map((x) => (
          <div key={x._id} className="flex items-center gap-4 p-4">
            <span className={`grid h-10 w-10 place-items-center rounded-full ${x.type === 'CREDIT' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>{x.type === 'CREDIT' ? <ArrowDownLeft className="h-5 w-5" /> : <ArrowUpRight className="h-5 w-5" />}</span>
            <div className="min-w-0 flex-1"><p className="font-medium">{t(`wallet.reason.${x.reason}`, x.reason.replace(/_/g, ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase()))}</p><p className="truncate text-xs text-ink/50">{x.reference} · {fmtDateTime(x.createdAt, lang)}</p></div>
            <div className="text-end"><p className={`font-semibold ${x.type === 'CREDIT' ? 'text-emerald-600' : ''}`}>{x.type === 'CREDIT' ? '+' : '−'}{money(x.amount)}</p><p className="text-xs text-ink/40">{t('wallet.after', 'Balance')} {money(x.balanceAfter)}</p></div>
          </div>))}</div>)}
      <Pagination meta={tx.meta} onPage={setPage} />
    </>
  );
}
