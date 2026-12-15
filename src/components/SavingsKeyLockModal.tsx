import { Lock, X } from 'lucide-react';
import { useBanking } from '../context/BankingContext';
import { formatCurrency } from '../utils/formatters';

interface SavingsKeyLockModalProps {
  accountId: string | null;
  onClose: () => void;
}

export function SavingsKeyLockModal({ accountId, onClose }: SavingsKeyLockModalProps) {
  const { state } = useBanking();
  const account = state.accounts.find((a) => a.id === accountId);

  if (!accountId || !account) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fix-deposit-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top dark security header */}
        <div className="bg-slate-950 text-white px-6 py-5 border-b border-slate-800 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-xl shrink-0">
              <span role="img" aria-label="Fix Deposit Locked">
                🔐
              </span>
            </div>
            <div>
              <h2 id="fix-deposit-modal-title" className="text-base font-semibold text-white">
                Fix Deposit
              </h2>
              <p className="text-xs text-slate-400 mt-0.5 font-mono tabular-nums">
                {account.name} · •••• {account.accountMask}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Fix Deposit details"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Locked balance & status strip */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
              Locked Principal
            </span>
            <span className="text-xs font-semibold text-amber-700 dark:text-amber-400 mt-0.5 inline-flex items-center gap-1">
              🔐 Fix Deposit
            </span>
          </div>
          <span className="text-xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {formatCurrency(account.balance)}
          </span>
        </div>

        <div className="p-6 space-y-5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 flex items-start gap-3">
            <Lock className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              This account is locked as a <strong className="text-slate-900 dark:text-slate-100">Fix Deposit</strong>.
              Outbound transfers, withdrawals, deposits, and credential disclosure are restricted.
            </p>
          </div>

          <dl className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
            <div className="py-2.5 flex items-center justify-between">
              <dt className="text-slate-500 dark:text-slate-400">Account Classification</dt>
              <dd className="font-medium text-slate-900 dark:text-slate-100">Fix Deposit</dd>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <dt className="text-slate-500 dark:text-slate-400">Access Status</dt>
              <dd className="font-medium text-amber-700 dark:text-amber-400">🔐 Locked</dd>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <dt className="text-slate-500 dark:text-slate-400">Yield Rate</dt>
              <dd className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                {account.apy.toFixed(2)}% APY
              </dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 px-4 rounded-lg bg-slate-900 text-white hover:bg-slate-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-xs font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
