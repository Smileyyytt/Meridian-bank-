import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  EyeOff,
  Landmark,
  AlertCircle,
} from 'lucide-react';
import { useBanking } from '../context/BankingContext';
import { Transaction } from '../types/banking';
import { formatCurrency, formatShortDate } from '../utils/formatters';

interface AccountsViewProps {
  onSelectTransaction: (tx: Transaction) => void;
  onOpenKeyLock: (accountId: string) => void;
}

export function AccountsView({ onSelectTransaction, onOpenKeyLock }: AccountsViewProps) {
  const { state, depositCheck } = useBanking();
  const [selectedId, setSelectedId] = useState(state.accounts[0]?.id ?? '');
  const [revealNumber, setRevealNumber] = useState(false);
  const [copiedField, setCopiedField] = useState<'routing' | 'account' | null>(null);

  // Remote Check Deposit state
  const [checkAmount, setCheckAmount] = useState('');
  const [checkNumber, setCheckNumber] = useState('');
  const [checkMemo, setCheckMemo] = useState('');
  const [depositMsg, setDepositMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const activeAccount =
    state.accounts.find((a) => a.id === selectedId) ?? state.accounts[0];

  const accountTransactions = useMemo(
    () => state.transactions.filter((tx) => tx.accountId === activeAccount?.id),
    [state.transactions, activeAccount?.id]
  );

  const handleCopy = async (value: string, field: 'routing' | 'account') => {
    try {
      await navigator.clipboard.writeText(value.replace(/\s+/g, ''));
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleExportCsv = () => {
    if (!activeAccount) return;
    const header = 'Date,Merchant,Category,Type,Amount,Status,Reference,Memo';
    const rows = accountTransactions.map((tx) => {
      const signed = tx.type === 'credit' ? tx.amount : -tx.amount;
      const escape = (s: string) => `"${s.replace(/"/g, '""')}"`;
      return [
        tx.date,
        escape(tx.merchant),
        tx.category,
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
    const a = document.createElement('a');
    a.href = url;
    a.download = `meridian-${activeAccount.accountMask}-statement.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCheckDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAccount) return;
    const amt = parseFloat(checkAmount);
    const res = depositCheck({
      toAccountId: activeAccount.id,
      amount: amt,
      checkNumber,
      memo: checkMemo,
    });
    setDepositMsg({ ok: res.ok, text: res.message });
    if (res.ok) {
      setCheckAmount('');
      setCheckNumber('');
      setCheckMemo('');
    }
  };

  if (!activeAccount) return null;

  return (
    <div className="space-y-6">
      {/* Account selector tabs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {state.accounts.map((acc) => {
          const isSelected = acc.id === activeAccount.id;
          return (
            <button
              key={acc.id}
              type="button"
              onClick={() => {
                setSelectedId(acc.id);
                setRevealNumber(false);
                setDepositMsg(null);
              }}
              className={`text-left p-5 rounded-xl border transition-colors ${
                isSelected
                  ? 'bg-white dark:bg-slate-900 border-slate-900 dark:border-slate-100'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {acc.type}
                </span>
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {acc.isLocked ? '🔐 ' : ''}•••• {acc.accountMask}
                </span>
              </div>
              <p className="mt-1.5 text-base font-semibold text-slate-900 dark:text-slate-100">
                {acc.name}
              </p>
              <p className="mt-3 text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {formatCurrency(acc.balance)}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {acc.apy.toFixed(2)}% APY ·{' '}
                <span
                  className={
                    acc.isLocked
                      ? 'text-amber-700 dark:text-amber-400 font-medium'
                      : 'text-teal-700 dark:text-teal-400 font-medium'
                  }
                >
                  {acc.isLocked ? 'Fix Deposit' : acc.status}
                </span>
              </p>
            </button>
          );
        })}
      </div>

      {/* Account Details & Deposit Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300">
                <Landmark className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {activeAccount.name} Details
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {activeAccount.isLocked
                    ? '🔐 Fix Deposit · FDIC Insured'
                    : `Opened ${formatShortDate(activeAccount.openedDate)} · FDIC Insured`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              {activeAccount.isLocked && (
                <button
                  type="button"
                  onClick={() => onOpenKeyLock(activeAccount.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-medium transition-colors whitespace-nowrap"
                >
                  🔐 Fix Deposit
                </button>
              )}

              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV Statement
              </button>
            </div>
          </div>

          {activeAccount.isLocked && (
            <div className="rounded-xl border border-amber-200 dark:border-amber-900/70 bg-amber-50/70 dark:bg-amber-950/30 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="text-lg leading-none mt-0.5" role="img" aria-label="Locked">
                  🔐
                </span>
                <div>
                  <p className="text-xs font-semibold text-amber-950 dark:text-amber-200">
                    Fix Deposit — Account Locked
                  </p>
                  <p className="text-xs text-amber-800 dark:text-amber-300 mt-0.5">
                    This balance is locked as a Fix Deposit. Transfers, withdrawals, and credential
                    disclosure are restricted.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenKeyLock(activeAccount.id)}
                className="px-3.5 py-2 rounded-lg bg-slate-900 text-white dark:bg-slate-800 text-xs font-medium hover:opacity-90 whitespace-nowrap shrink-0"
              >
                🔐 Fix Deposit
              </button>
            </div>
          )}

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Routing Number (ABA)
              </dt>
              <dd className="mt-1.5 flex items-center gap-2">
                <span className="text-base font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                  {activeAccount.isLocked ? '•••••••••' : activeAccount.routingNumber}
                </span>
                {!activeAccount.isLocked && (
                  <button
                    type="button"
                    onClick={() => handleCopy(activeAccount.routingNumber, 'routing')}
                    className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors"
                    aria-label="Copy routing number"
                  >
                    {copiedField === 'routing' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                )}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Account Number
              </dt>
              <dd className="mt-1.5 flex items-center gap-2">
                <span className="text-base font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                  {revealNumber && !activeAccount.isLocked
                    ? activeAccount.accountNumberFull
                    : `•••• •••• •••• ${activeAccount.accountMask}`}
                </span>
                {!activeAccount.isLocked && (
                  <>
                    <button
                      type="button"
                      onClick={() => setRevealNumber((v) => !v)}
                      className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors"
                      aria-label={revealNumber ? 'Hide account number' : 'Reveal account number'}
                    >
                      {revealNumber ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(activeAccount.accountNumberFull, 'account')}
                      className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors"
                      aria-label="Copy account number"
                    >
                      {copiedField === 'account' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </>
                )}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Annual Percentage Yield
              </dt>
              <dd className="mt-1.5 text-base font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                {activeAccount.apy.toFixed(2)}% APY
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Projected Annual Interest
              </dt>
              <dd className="mt-1.5 text-base font-mono tabular-nums font-medium text-emerald-700 dark:text-emerald-400">
                {formatCurrency((activeAccount.balance * activeAccount.apy) / 100)}
              </dd>
            </div>
          </dl>
        </section>

        {/* Remote Check Deposit */}
        <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Remote Check Deposit
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-4">
            Credit funds directly into {activeAccount.name} (up to $25,000.00 per item)
          </p>

          {activeAccount.isLocked ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-6 text-center space-y-2.5">
              <div className="text-2xl" role="img" aria-label="Fix Deposit Locked">
                🔐
              </div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Fix Deposit
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                This balance is locked under Fix Deposit. Deposits and withdrawals are disabled.
              </p>
            </div>
          ) : (
            <form onSubmit={handleCheckDeposit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="deposit-amount"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Check Amount (USD)
                </label>
                <input
                  id="deposit-amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  max="25000"
                  placeholder="0.00"
                  value={checkAmount}
                  onChange={(e) => setCheckAmount(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label
                  htmlFor="deposit-check-num"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Check Number
                </label>
                <input
                  id="deposit-check-num"
                  type="text"
                  maxLength={12}
                  placeholder="1048"
                  value={checkNumber}
                  onChange={(e) => setCheckNumber(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="deposit-memo"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Endorsement Note (Optional)
              </label>
              <input
                id="deposit-memo"
                type="text"
                maxLength={80}
                placeholder="Client retainer reimbursement"
                value={checkMemo}
                onChange={(e) => setCheckMemo(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            {depositMsg && (
              <div
                role="status"
                className={`flex items-start gap-2 rounded-lg p-3 text-xs border ${
                  depositMsg.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-900 dark:text-emerald-300'
                    : 'bg-red-50 border-red-200 text-red-800 dark:bg-red-950/40 dark:border-red-900 dark:text-red-300'
                }`}
              >
                {depositMsg.ok ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{depositMsg.text}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white text-sm font-medium transition-colors whitespace-nowrap"
            >
              Deposit Check
            </button>
          </form>
          )}
        </section>
      </div>

      {/* Account-Scoped Ledger */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {activeAccount.name} Ledger ({accountTransactions.length})
          </h2>
        </div>

        {accountTransactions.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No transactions recorded for this account yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 pl-6 pr-3">Date</th>
                  <th className="py-3 px-3">Description</th>
                  <th className="py-3 px-3 hidden sm:table-cell">Category</th>
                  <th className="py-3 px-3 hidden md:table-cell">Status</th>
                  <th className="py-3 pl-3 pr-6 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                {accountTransactions.map((tx) => {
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
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {tx.memo}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 hidden sm:table-cell text-xs text-slate-600 dark:text-slate-300">
                        {tx.category}
                      </td>
                      <td className="py-3.5 px-3 hidden md:table-cell text-xs">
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
