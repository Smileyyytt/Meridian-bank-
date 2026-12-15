import { ArrowDownLeft, ArrowUpRight, CheckCircle2, Clock, Download, X } from 'lucide-react';
import { BankAccount, Transaction } from '../types/banking';
import { formatCurrency, formatShortDate } from '../utils/formatters';

interface TransactionDetailDrawerProps {
  transaction: Transaction | null;
  accounts: BankAccount[];
  onClose: () => void;
  onRepeatTransfer?: () => void;
}

export function TransactionDetailDrawer({
  transaction,
  accounts,
  onClose,
  onRepeatTransfer,
}: TransactionDetailDrawerProps) {
  if (!transaction) return null;

  const account = accounts.find((a) => a.id === transaction.accountId);
  const isCredit = transaction.type === 'credit';

  const handleDownloadReceipt = () => {
    const lines = [
      'MERIDIAN BANK — TRANSACTION RECEIPT',
      '========================================',
      `Reference ID:   ${transaction.reference}`,
      `Date:           ${formatShortDate(transaction.date)}`,
      `Merchant:       ${transaction.merchant}`,
      `Account:        ${account ? `${account.name} (•••• ${account.accountMask})` : transaction.accountId}`,
      `Category:       ${transaction.category}`,
      `Type:           ${isCredit ? 'Credit' : 'Debit'}`,
      `Amount:         ${formatCurrency(isCredit ? transaction.amount : -transaction.amount, true)}`,
      `Status:         ${transaction.status}`,
      `Memo:           ${transaction.memo}`,
      '========================================',
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${transaction.reference}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-drawer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 h-full border-l border-slate-200 dark:border-slate-800 flex flex-col justify-between overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200 dark:border-slate-800">
            <h2
              id="tx-drawer-title"
              className="text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              Transaction Details
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close transaction details"
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            <div className="pb-6 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                {isCredit ? (
                  <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                )}
                <span>{isCredit ? 'Incoming Credit' : 'Outgoing Debit'}</span>
                <span aria-hidden="true">·</span>
                <span>{transaction.category}</span>
              </div>

              <div
                className={`text-3xl font-semibold font-mono tabular-nums tracking-tight ${
                  isCredit
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-slate-900 dark:text-slate-100'
                }`}
              >
                {formatCurrency(isCredit ? transaction.amount : -transaction.amount, true)}
              </div>

              <p className="text-sm font-medium text-slate-900 dark:text-slate-100 mt-2">
                {transaction.merchant}
              </p>
            </div>

            <dl className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
              <div className="py-3 flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Status</dt>
                <dd className="flex items-center gap-1.5 font-medium">
                  {transaction.status === 'Completed' ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-emerald-700 dark:text-emerald-400">Completed</span>
                    </>
                  ) : (
                    <>
                      <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      <span className="text-amber-700 dark:text-amber-400">Pending</span>
                    </>
                  )}
                </dd>
              </div>

              <div className="py-3 flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Posting Date</dt>
                <dd className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {formatShortDate(transaction.date)}
                </dd>
              </div>

              <div className="py-3 flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Account</dt>
                <dd className="text-slate-900 dark:text-slate-100 text-right">
                  {account ? `${account.name} · •••• ${account.accountMask}` : transaction.accountId}
                </dd>
              </div>

              <div className="py-3 flex items-center justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Reference ID</dt>
                <dd className="font-mono tabular-nums text-xs text-slate-700 dark:text-slate-300">
                  {transaction.reference}
                </dd>
              </div>

              <div className="py-3 flex flex-col gap-1">
                <dt className="text-slate-500 dark:text-slate-400">Memo</dt>
                <dd className="text-slate-900 dark:text-slate-100">{transaction.memo}</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="p-6 border-t border-slate-200 dark:border-slate-800 flex items-center gap-3">
          <button
            type="button"
            onClick={handleDownloadReceipt}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            Download Receipt
          </button>
          {onRepeatTransfer && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onRepeatTransfer();
              }}
              className="flex-1 inline-flex items-center justify-center px-4 py-2.5 text-sm font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white transition-colors whitespace-nowrap"
            >
              Send Again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
