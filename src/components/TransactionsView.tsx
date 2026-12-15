import { useMemo, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { useBanking } from '../context/BankingContext';
import { Transaction, TransactionCategory } from '../types/banking';
import { formatCurrency, formatShortDate } from '../utils/formatters';

interface TransactionsViewProps {
  onSelectTransaction: (tx: Transaction) => void;
}

const CATEGORIES: ('All' | TransactionCategory)[] = [
  'All',
  'Income',
  'Housing',
  'Dining',
  'Groceries',
  'Travel',
  'Utilities',
  'Software',
  'Retail',
  'Transfer',
];

export function TransactionsView({ onSelectTransaction }: TransactionsViewProps) {
  const { state } = useBanking();

  const [queryText, setQueryText] = useState('');
  const [accountFilter, setAccountFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | TransactionCategory>('All');
  const [typeFilter, setTypeFilter] = useState<'all' | 'credit' | 'debit'>('all');

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return state.transactions.filter((tx) => {
      if (accountFilter !== 'All' && tx.accountId !== accountFilter) return false;
      if (categoryFilter !== 'All' && tx.category !== categoryFilter) return false;
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (q) {
        const matchMerchant = tx.merchant.toLowerCase().includes(q);
        const matchRef = tx.reference.toLowerCase().includes(q);
        const matchMemo = tx.memo.toLowerCase().includes(q);
        if (!matchMerchant && !matchRef && !matchMemo) return false;
      }
      return true;
    });
  }, [state.transactions, queryText, accountFilter, categoryFilter, typeFilter]);

  const totals = useMemo(() => {
    let credits = 0;
    let debits = 0;
    for (const tx of filtered) {
      if (tx.type === 'credit') credits += tx.amount;
      else debits += tx.amount;
    }
    return { credits, debits, net: credits - debits };
  }, [filtered]);

  const handleExportCsv = () => {
    const header = 'Date,Merchant,Category,Account,Type,Amount,Status,Reference,Memo';
    const rows = filtered.map((tx) => {
      const acc = state.accounts.find((a) => a.id === tx.accountId);
      const signed = tx.type === 'credit' ? tx.amount : -tx.amount;
      const escape = (s: string) => `"${s.replace(/"/g, '""')}"`;
      return [
        tx.date,
        escape(tx.merchant),
        tx.category,
        escape(acc ? acc.name : tx.accountId),
        tx.type,
        signed.toFixed(2),
        tx.status,
        tx.reference,
        escape(tx.memo),
      ].join(',');
    });
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'meridian-transactions-ledger.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Filter Toolbar */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              placeholder="Search by merchant, memo, or reference ID..."
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              aria-label="Search transactions"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filter by account"
              value={accountFilter}
              onChange={(e) => setAccountFilter(e.target.value)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              <option value="All">All Accounts</option>
              {state.accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name} (•••• {acc.accountMask})
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as 'All' | TransactionCategory)
              }
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>

            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {(['all', 'credit', 'debit'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    typeFilter === t
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {t === 'all' ? 'All' : t === 'credit' ? 'Credits' : 'Debits'}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        {/* Summary Line */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span>
            Showing <strong className="text-slate-900 dark:text-slate-100">{filtered.length}</strong>{' '}
            transactions
          </span>
          <div className="flex flex-wrap items-center gap-5 font-mono tabular-nums">
            <span>
              Credits:{' '}
              <strong className="text-emerald-700 dark:text-emerald-400">
                {formatCurrency(totals.credits)}
              </strong>
            </span>
            <span>
              Debits:{' '}
              <strong className="text-slate-900 dark:text-slate-100">
                {formatCurrency(totals.debits)}
              </strong>
            </span>
            <span>
              Net:{' '}
              <strong
                className={
                  totals.net >= 0
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-red-600 dark:text-red-400'
                }
              >
                {formatCurrency(totals.net, true)}
              </strong>
            </span>
          </div>
        </div>
      </section>

      {/* Ledger Table */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              No matching transactions
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Adjust your search terms or clear active filters to view entries.
            </p>
            <button
              type="button"
              onClick={() => {
                setQueryText('');
                setAccountFilter('All');
                setCategoryFilter('All');
                setTypeFilter('all');
              }}
              className="mt-2 inline-flex px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 pl-6 pr-3">Date</th>
                  <th className="py-3 px-3">Merchant / Memo</th>
                  <th className="py-3 px-3 hidden md:table-cell">Category</th>
                  <th className="py-3 px-3 hidden sm:table-cell">Account</th>
                  <th className="py-3 px-3 hidden lg:table-cell">Status</th>
                  <th className="py-3 pl-3 pr-6 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                {filtered.map((tx) => {
                  const acc = state.accounts.find((a) => a.id === tx.accountId);
                  const isCredit = tx.type === 'credit';
                  return (
                    <tr
                      key={tx.id}
                      onClick={() => onSelectTransaction(tx)}
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectTransaction(tx);
                        }
                      }}
                      className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <td className="py-3.5 pl-6 pr-3 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {formatShortDate(tx.date)}
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="font-medium text-slate-900 dark:text-slate-100">
                          {tx.merchant}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[260px] sm:max-w-[360px]">
                          {tx.memo} · {tx.reference}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 hidden md:table-cell text-xs text-slate-600 dark:text-slate-300">
                        {tx.category}
                      </td>
                      <td className="py-3.5 px-3 hidden sm:table-cell text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {acc ? `${acc.name} · ${acc.accountMask}` : tx.accountId}
                      </td>
                      <td className="py-3.5 px-3 hidden lg:table-cell text-xs whitespace-nowrap">
                        <span
                          className={
                            tx.status === 'Completed'
                              ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                              : 'text-amber-700 dark:text-amber-400 font-medium'
                          }
                        >
                          {tx.status}
                        </span>
                      </td>
                      <td
                        className={`py-3.5 pl-3 pr-6 text-right font-mono tabular-nums font-medium whitespace-nowrap ${
                          isCredit
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {formatCurrency(isCredit ? tx.amount : -tx.amount, true)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
