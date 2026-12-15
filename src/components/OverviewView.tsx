import { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, Search } from 'lucide-react';
import { useBanking } from '../context/BankingContext';
import { ActiveNavView, Transaction } from '../types/banking';
import { formatCurrency, formatShortDate, maskCardNumber } from '../utils/formatters';
import { CashFlowChart } from './CashFlowChart';

interface OverviewViewProps {
  onNavigate: (view: ActiveNavView) => void;
  onSelectTransaction: (tx: Transaction) => void;
  onOpenTransferModal: (fromAccountId?: string) => void;
  onOpenKeyLock: (accountId: string) => void;
}

export function OverviewView({
  onNavigate,
  onSelectTransaction,
  onOpenTransferModal,
  onOpenKeyLock,
}: OverviewViewProps) {
  const { state, totalNetWorth } = useBanking();
  const [quickSearch, setQuickSearch] = useState('');

  const checkingAccount = state.accounts.find((a) => a.type === 'Checking') ?? state.accounts[0];
  const savingsAccount =
    state.accounts.find((a) => a.type === 'High-Yield Savings') ?? state.accounts[1];
  const primaryCard = state.cards[0];

  const decStats = useMemo(() => {
    let inflow = 0;
    let outflow = 0;
    const categoryTotals: Record<string, number> = {};

    for (const tx of state.transactions) {
      if (tx.category === 'Transfer') continue;
      if (tx.date.startsWith('2026-12')) {
        if (tx.type === 'credit') {
          inflow += tx.amount;
        } else {
          outflow += tx.amount;
          categoryTotals[tx.category] = (categoryTotals[tx.category] ?? 0) + tx.amount;
        }
      }
    }

    const categories = Object.entries(categoryTotals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    return { inflow, outflow, net: inflow - outflow, categories };
  }, [state.transactions]);

  const recentTransactions = useMemo(() => {
    const q = quickSearch.trim().toLowerCase();
    const list = q
      ? state.transactions.filter(
          (tx) =>
            tx.merchant.toLowerCase().includes(q) ||
            tx.category.toLowerCase().includes(q) ||
            tx.reference.toLowerCase().includes(q)
        )
      : state.transactions;
    return list.slice(0, 8);
  }, [state.transactions, quickSearch]);

  const annualInterestProjection = useMemo(
    () =>
      state.accounts.reduce(
        (sum, acc) => sum + (acc.balance * acc.apy) / 100,
        0
      ),
    [state.accounts]
  );

  const savingsRatioPct =
    totalNetWorth > 0 && savingsAccount
      ? Math.round((savingsAccount.balance / totalNetWorth) * 1000) / 10
      : 0;

  return (
    <div className="space-y-6">
      {/* Private Wealth Portfolio Header Card */}
      <section
        aria-label="Consolidated Liquidity Overview"
        className="bg-slate-950 text-white rounded-2xl border border-slate-800 overflow-hidden relative"
      >
        <svg
          aria-hidden="true"
          className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
          viewBox="0 0 1200 320"
          fill="none"
          preserveAspectRatio="none"
        >
          <circle cx="1080" cy="40" r="220" stroke="#14B8A6" strokeWidth="0.75" />
          <circle cx="1080" cy="40" r="140" stroke="#64748B" strokeWidth="0.75" />
          <line x1="0" y1="260" x2="1200" y2="120" stroke="#1E293B" strokeWidth="0.75" />
        </svg>

        <div className="relative p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 border-b border-slate-800/80">
          <div>
            <p className="text-xs font-medium text-teal-400">
              {state.clientName} · {state.clientTier}
            </p>
            <p className="mt-2 text-3xl sm:text-4xl font-semibold font-mono tabular-nums tracking-tight text-white">
              {formatCurrency(totalNetWorth)}
            </p>
            <p className="mt-1.5 text-xs text-slate-400">
              Consolidated liquid balances across {state.accounts.length} active accounts
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenTransferModal()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-medium transition-colors whitespace-nowrap"
            >
              Transfer Between Accounts
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('accounts')}
              className="inline-flex items-center px-4 py-2.5 rounded-lg border border-slate-700 hover:bg-slate-900 text-slate-200 text-xs font-medium transition-colors whitespace-nowrap"
            >
              View Statements
            </button>
          </div>
        </div>

        {/* 4-column Liquidity Breakdown Strip */}
        <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-800/80">
          {checkingAccount && (
            <div className="p-5 sm:px-6">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                <span>{checkingAccount.name}</span>
                <span className="font-mono tabular-nums">•••• {checkingAccount.accountMask}</span>
              </div>
              <p className="mt-1.5 text-xl font-semibold font-mono tabular-nums text-white">
                {formatCurrency(checkingAccount.balance)}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                Available liquidity · {checkingAccount.apy.toFixed(2)}% APY
              </p>
            </div>
          )}

          {savingsAccount && (
            <div className="p-5 sm:px-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <span>{savingsAccount.name}</span>
                    {savingsAccount.isLocked && (
                      <span role="img" aria-label="Locked with security key">
                        🔐
                      </span>
                    )}
                  </span>
                  <span className="font-mono tabular-nums">•••• {savingsAccount.accountMask}</span>
                </div>
                <p className="mt-1.5 text-xl font-semibold font-mono tabular-nums text-white">
                  {formatCurrency(savingsAccount.balance)}
                </p>
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                {savingsAccount.isLocked ? (
                  <span className="text-[11px] text-amber-300 font-medium">
                    Fix Deposit
                  </span>
                ) : (
                  <span className="text-[11px] text-teal-400 font-medium">
                    {savingsAccount.apy.toFixed(2)}% APY · {savingsRatioPct}%
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onOpenKeyLock(savingsAccount.id)}
                  className="text-[11px] font-medium text-amber-300 hover:text-white underline underline-offset-2 whitespace-nowrap shrink-0"
                >
                  🔐 Fix Deposit
                </button>
              </div>
            </div>
          )}

          <div className="p-5 sm:px-6">
            <p className="text-xs text-slate-400">Projected Annual Yield</p>
            <p className="mt-1.5 text-xl font-semibold font-mono tabular-nums text-teal-400">
              {formatCurrency(annualInterestProjection, true)}
            </p>
            <p className="mt-1 text-[11px] text-slate-400 font-mono tabular-nums">
              {formatCurrency(annualInterestProjection / 12)} monthly dividend pace
            </p>
          </div>

          <div className="p-5 sm:px-6">
            <p className="text-xs text-slate-400">December Net Flow</p>
            <p
              className={`mt-1.5 text-xl font-semibold font-mono tabular-nums ${
                decStats.net >= 0 ? 'text-white' : 'text-red-400'
              }`}
            >
              {formatCurrency(decStats.net, true)}
            </p>
            <p className="mt-1 text-[11px] text-slate-400 font-mono tabular-nums">
              In {formatCurrency(decStats.inflow)} · Out {formatCurrency(decStats.outflow)}
            </p>
          </div>
        </div>
      </section>

      {/* Main 12-column Workspace Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 8 columns: Cash Flow Chart + Recent Activity */}
        <div className="lg:col-span-8 space-y-6">
          <CashFlowChart transactions={state.transactions} />

          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Recent Transactions
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Select any row for receipt details and reference codes
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={quickSearch}
                    onChange={(e) => setQuickSearch(e.target.value)}
                    placeholder="Filter recent..."
                    aria-label="Filter recent transactions"
                    className="w-40 sm:w-48 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 pl-8 pr-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-700"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('transactions')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap shrink-0"
                >
                  View All
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {recentTransactions.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                No recent transactions match &ldquo;{quickSearch}&rdquo;.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      <th className="py-3 pl-6 pr-3">Date</th>
                      <th className="py-3 px-3">Merchant / Category</th>
                      <th className="py-3 px-3 hidden sm:table-cell">Account</th>
                      <th className="py-3 px-3 hidden md:table-cell">Status</th>
                      <th className="py-3 pl-3 pr-6 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                    {recentTransactions.map((tx) => {
                      const account = state.accounts.find((a) => a.id === tx.accountId);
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
                          className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors focus-visible:outline-none focus-visible:bg-slate-50 dark:focus-visible:bg-slate-800/50"
                        >
                          <td className="py-3.5 pl-6 pr-3 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            {formatShortDate(tx.date)}
                          </td>
                          <td className="py-3.5 px-3">
                            <div className="font-medium text-slate-900 dark:text-slate-100 truncate max-w-[220px] sm:max-w-[260px]">
                              {tx.merchant}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              {tx.category} · {tx.reference}
                            </div>
                          </td>
                          <td className="py-3.5 px-3 hidden sm:table-cell text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                            {account ? `${account.name} · ${account.accountMask}` : tx.accountId}
                          </td>
                          <td className="py-3.5 px-3 hidden md:table-cell text-xs whitespace-nowrap">
                            <span
                              className={
                                tx.status === 'Completed'
                                  ? 'text-teal-700 dark:text-teal-400 font-medium'
                                  : 'text-amber-700 dark:text-amber-400 font-medium'
                              }
                            >
                              {tx.status}
                            </span>
                          </td>
                          <td
                            className={`py-3.5 pl-3 pr-6 text-right font-mono tabular-nums font-medium whitespace-nowrap ${
                              isCredit
                                ? 'text-teal-700 dark:text-teal-400'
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

        {/* Right 4 columns: Accounts + Interactive Card Preview + December Spending Breakdown */}
        <div className="lg:col-span-4 space-y-6">
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Accounts
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('accounts')}
                className="text-xs font-medium text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap shrink-0"
              >
                Manage
              </button>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {state.accounts.map((acc) => (
                <div
                  key={acc.id}
                  className="px-6 py-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {acc.name}
                      </p>
                      {acc.isLocked && (
                        <span
                          className="text-sm leading-none"
                          role="img"
                          aria-label="Locked"
                        >
                          🔐
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums mt-0.5">
                      •••• {acc.accountMask} ·{' '}
                      {acc.isLocked ? (
                        <span className="font-sans text-amber-700 dark:text-amber-400 font-medium">
                          Fix Deposit
                        </span>
                      ) : (
                        `${acc.apy.toFixed(2)}% APY`
                      )}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {formatCurrency(acc.balance)}
                    </p>
                    {acc.isLocked ? (
                      <button
                        type="button"
                        onClick={() => onOpenKeyLock(acc.id)}
                        className="text-[11px] font-medium text-amber-700 dark:text-amber-400 hover:underline whitespace-nowrap"
                      >
                        🔐 Fix Deposit
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onOpenTransferModal(acc.id)}
                        className="text-[11px] font-medium text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap"
                      >
                        Transfer
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Compact Obsidian Card Preview */}
          {primaryCard && (
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Primary Card
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('cards')}
                  className="text-xs font-medium text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap"
                >
                  Card Controls
                </button>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('cards')}
                className="w-full text-left rounded-xl p-5 bg-gradient-to-br from-slate-900 via-slate-800 to-teal-950 text-white relative overflow-hidden hover:opacity-95 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-medium">{primaryCard.label}</span>
                  <span
                    className={
                      primaryCard.status === 'Active'
                        ? 'text-teal-300 font-medium'
                        : 'text-amber-300 font-medium'
                    }
                  >
                    {primaryCard.status}
                  </span>
                </div>
                <p className="mt-5 text-base font-mono tabular-nums tracking-wider">
                  {maskCardNumber(primaryCard.fullNumber, false)}
                </p>
                <div className="mt-4 flex items-center justify-between text-[11px] text-slate-300">
                  <span className="font-medium tracking-wide">{primaryCard.cardholderName}</span>
                  <span className="font-mono tabular-nums">EXP {primaryCard.expiry}</span>
                </div>
              </button>
            </section>
          )}

          {/* December Spending by Category */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                December Outflow Breakdown
              </h2>
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {formatCurrency(decStats.outflow)}
              </span>
            </div>

            {decStats.categories.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No December spending recorded yet.
              </p>
            ) : (
              <div className="space-y-3">
                {decStats.categories.map(([cat, amount]) => {
                  const pct = Math.min(
                    100,
                    Math.round((amount / Math.max(1, decStats.outflow)) * 100)
                  );
                  return (
                    <div key={cat} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-700 dark:text-slate-300 font-medium">
                          {cat}
                        </span>
                        <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                          {formatCurrency(amount)} · {pct}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-teal-700 dark:bg-teal-400 rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
