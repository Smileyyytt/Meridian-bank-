import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowUpDown, CheckCircle2, X } from 'lucide-react';
import { useBanking } from '../context/BankingContext';
import { formatCurrency } from '../utils/formatters';

interface FundTransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialFromId?: string;
  onOpenKeyLock?: (accountId: string) => void;
}

export function FundTransferModal({
  isOpen,
  onClose,
  initialFromId,
  onOpenKeyLock,
}: FundTransferModalProps) {
  const { state, executeInternalTransfer } = useBanking();

  const [fromId, setFromId] = useState(
    initialFromId ?? state.accounts[0]?.id ?? ''
  );
  const [toId, setToId] = useState(state.accounts[1]?.id ?? '');
  const [amountInput, setAmountInput] = useState('');
  const [memoInput, setMemoInput] = useState('');
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    text: string;
    reference?: string;
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (initialFromId) {
        setFromId(initialFromId);
        const other = state.accounts.find((a) => a.id !== initialFromId);
        if (other) setToId(other.id);
      }
      setFeedback(null);
    }
  }, [isOpen, initialFromId, state.accounts]);

  if (!isOpen) return null;

  const sourceAccount = state.accounts.find((a) => a.id === fromId);
  const destAccount = state.accounts.find((a) => a.id === toId);
  const lockedAccount = sourceAccount?.isLocked
    ? sourceAccount
    : destAccount?.isLocked
      ? destAccount
      : null;

  const handleSwap = () => {
    const prevFrom = fromId;
    setFromId(toId);
    setToId(prevFrom);
    setFeedback(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFloat(amountInput);
    const result = executeInternalTransfer({
      fromAccountId: fromId,
      toAccountId: toId,
      amount: numericAmount,
      memo: memoInput,
    });
    setFeedback({
      ok: result.ok,
      text: result.message,
      reference: result.reference,
    });
    if (result.ok) {
      setAmountInput('');
      setMemoInput('');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fund-transfer-panel-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 h-full border-l border-slate-200 dark:border-slate-800 flex flex-col justify-between overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2
                id="fund-transfer-panel-title"
                className="text-base font-semibold text-slate-900 dark:text-slate-100"
              >
                Transfer Between Accounts
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Instant internal settlement with zero fees
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close transfer panel"
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="p-6 space-y-5">
            <div>
              <label
                htmlFor="modal-transfer-from"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                From Account
              </label>
              <select
                id="modal-transfer-from"
                value={fromId}
                onChange={(e) => {
                  setFromId(e.target.value);
                  setFeedback(null);
                }}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-700 dark:focus:ring-teal-500"
              >
                {state.accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.isLocked ? '🔐 ' : ''}
                    {acc.name} · •••• {acc.accountMask} ({formatCurrency(acc.balance)})
                    {acc.isLocked ? ' — Fix Deposit' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleSwap}
                aria-label="Swap source and destination accounts"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
                Swap Accounts
              </button>
            </div>

            <div>
              <label
                htmlFor="modal-transfer-to"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                To Account
              </label>
              <select
                id="modal-transfer-to"
                value={toId}
                onChange={(e) => {
                  setToId(e.target.value);
                  setFeedback(null);
                }}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-700 dark:focus:ring-teal-500"
              >
                {state.accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.isLocked ? '🔐 ' : ''}
                    {acc.name} · •••• {acc.accountMask} ({formatCurrency(acc.balance)})
                    {acc.isLocked ? ' — Fix Deposit' : ''}
                  </option>
                ))}
              </select>
            </div>

            {lockedAccount && (
              <div className="rounded-lg border border-amber-200 dark:border-amber-900/70 bg-amber-50/80 dark:bg-amber-950/30 p-3 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between gap-3">
                <span>
                  🔐 {lockedAccount.name} is locked under Fix Deposit.
                </span>
                {onOpenKeyLock && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenKeyLock(lockedAccount.id);
                    }}
                    className="font-semibold underline whitespace-nowrap shrink-0"
                  >
                    Fix Deposit Info
                  </button>
                )}
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="modal-transfer-amount"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Amount (USD)
                </label>
                {sourceAccount && (
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    Available: {formatCurrency(sourceAccount.balance)}
                  </span>
                )}
              </div>
              <input
                id="modal-transfer-amount"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-base font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-700 dark:focus:ring-teal-500"
              />
            </div>

            <div>
              <label
                htmlFor="modal-transfer-memo"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Memo (Optional)
              </label>
              <input
                id="modal-transfer-memo"
                type="text"
                maxLength={80}
                placeholder="Monthly savings transfer"
                value={memoInput}
                onChange={(e) => setMemoInput(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-700 dark:focus:ring-teal-500"
              />
            </div>

            {feedback && (
              <div
                role={feedback.ok ? 'status' : 'alert'}
                className={`rounded-lg p-3.5 text-xs border space-y-1 ${
                  feedback.ok
                    ? 'bg-teal-50 border-teal-200 text-teal-900 dark:bg-teal-950/40 dark:border-teal-900 dark:text-teal-200'
                    : 'bg-red-50 border-red-200 text-red-800 dark:bg-red-950/40 dark:border-red-900 dark:text-red-300'
                }`}
              >
                <div className="flex items-start gap-2">
                  {feedback.ok ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-teal-700 dark:text-teal-400" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <span className="font-medium">{feedback.text}</span>
                </div>
                {feedback.reference && (
                  <p className="pl-6 font-mono tabular-nums text-[11px] opacity-80">
                    Confirmation Ref: {feedback.reference}
                  </p>
                )}
              </div>
            )}

            <div className="pt-2 flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 px-4 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                Close
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 px-4 rounded-lg bg-slate-900 text-white hover:bg-slate-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-sm font-medium transition-colors whitespace-nowrap"
              >
                Confirm Transfer
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
