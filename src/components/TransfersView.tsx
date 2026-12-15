import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Pause,
  Play,
  Plus,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { useBanking } from '../context/BankingContext';
import { TransactionCategory } from '../types/banking';
import { formatCurrency, formatShortDate } from '../utils/formatters';

type TransferTab = 'external' | 'internal' | 'scheduled';

export function TransfersView() {
  const {
    state,
    executeInternalTransfer,
    sendExternalPayment,
    addBeneficiary,
    removeBeneficiary,
    addScheduledPayment,
    toggleScheduledPayment,
    deleteScheduledPayment,
  } = useBanking();

  const [tab, setTab] = useState<TransferTab>('external');

  // External payment state
  const [extFromId, setExtFromId] = useState(state.accounts[0]?.id ?? '');
  const [extBenId, setExtBenId] = useState(state.beneficiaries[0]?.id ?? '');
  const [extMethod, setExtMethod] = useState<'ACH' | 'Wire'>('ACH');
  const [extAmount, setExtAmount] = useState('');
  const [extMemo, setExtMemo] = useState('');
  const [extFeedback, setExtFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Internal transfer state
  const [intFromId, setIntFromId] = useState(state.accounts[0]?.id ?? '');
  const [intToId, setIntToId] = useState(state.accounts[1]?.id ?? '');
  const [intAmount, setIntAmount] = useState('');
  const [intMemo, setIntMemo] = useState('');
  const [intFeedback, setIntFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Scheduled payment form
  const [schedFromId, setSchedFromId] = useState(state.accounts[0]?.id ?? '');
  const [schedRecipient, setSchedRecipient] = useState('');
  const [schedCategory, setSchedCategory] = useState<TransactionCategory>('Utilities');
  const [schedAmount, setSchedAmount] = useState('');
  const [schedFreq, setSchedFreq] = useState<'Monthly' | 'Bi-weekly' | 'Weekly'>('Monthly');
  const [schedDate, setSchedDate] = useState('2027-01-05');
  const [schedFeedback, setSchedFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Add beneficiary drawer/panel toggle
  const [showAddBen, setShowAddBen] = useState(false);
  const [benName, setBenName] = useState('');
  const [benBank, setBenBank] = useState('');
  const [benRouting, setBenRouting] = useState('');
  const [benAccount, setBenAccount] = useState('');
  const [benType, setBenType] = useState<'Checking' | 'Savings'>('Checking');
  const [benEmail, setBenEmail] = useState('');
  const [benFeedback, setBenFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleExternalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = sendExternalPayment({
      fromAccountId: extFromId,
      beneficiaryId: extBenId,
      amount: parseFloat(extAmount),
      method: extMethod,
      memo: extMemo,
    });
    setExtFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setExtAmount('');
      setExtMemo('');
    }
  };

  const handleInternalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = executeInternalTransfer({
      fromAccountId: intFromId,
      toAccountId: intToId,
      amount: parseFloat(intAmount),
      memo: intMemo,
    });
    setIntFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setIntAmount('');
      setIntMemo('');
    }
  };

  const handleScheduledSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addScheduledPayment({
      fromAccountId: schedFromId,
      recipientName: schedRecipient,
      category: schedCategory,
      amount: parseFloat(schedAmount),
      frequency: schedFreq,
      nextRunDate: schedDate,
    });
    setSchedFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setSchedRecipient('');
      setSchedAmount('');
    }
  };

  const handleAddBeneficiary = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addBeneficiary({
      name: benName,
      bankName: benBank,
      routingNumber: benRouting,
      accountMask: benAccount,
      accountType: benType,
      email: benEmail,
    });
    setBenFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setBenName('');
      setBenBank('');
      setBenRouting('');
      setBenAccount('');
      setBenEmail('');
      setShowAddBen(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 7 columns: Transfer & Payment Engine */}
      <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div
            role="tablist"
            aria-label="Transfer modes"
            className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'external'}
              onClick={() => setTab('external')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tab === 'external'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              External ACH / Wire
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'internal'}
              onClick={() => setTab('internal')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tab === 'internal'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Between My Accounts
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'scheduled'}
              onClick={() => setTab('scheduled')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tab === 'scheduled'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Scheduled ({state.scheduledPayments.length})
            </button>
          </div>
        </div>

        {tab === 'external' && (
          <form onSubmit={handleExternalSubmit} className="space-y-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Send External Payment
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                ACH transfers clear in 1–2 business days · Domestic wires settle immediately
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="ext-from"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Funding Account
                </label>
                <select
                  id="ext-from"
                  value={extFromId}
                  onChange={(e) => setExtFromId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  {state.accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.isLocked ? '🔐 ' : ''}
                      {acc.name} ({formatCurrency(acc.balance)})
                      {acc.isLocked ? ' — Fix Deposit' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="ext-ben"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Recipient
                </label>
                <select
                  id="ext-ben"
                  value={extBenId}
                  onChange={(e) => setExtBenId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  {state.beneficiaries.map((ben) => (
                    <option key={ben.id} value={ben.id}>
                      {ben.name} (•••• {ben.accountMask})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="ext-amount"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Amount (USD)
                </label>
                <input
                  id="ext-amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0.00"
                  value={extAmount}
                  onChange={(e) => setExtAmount(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <span className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  Rail / Speed
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(['ACH', 'Wire'] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setExtMethod(method)}
                      className={`py-2 px-3 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                        extMethod === method
                          ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {method === 'ACH' ? 'Standard ACH ($0)' : 'Domestic Wire ($0)'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="ext-memo"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Payment Memo / Invoice Reference
              </label>
              <input
                id="ext-memo"
                type="text"
                maxLength={100}
                placeholder="Invoice #408 — Architectural retainer"
                value={extMemo}
                onChange={(e) => setExtMemo(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            {extFeedback && (
              <div
                role="status"
                className={`flex items-start gap-2 rounded-lg p-3 text-xs border ${
                  extFeedback.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-900 dark:text-emerald-300'
                    : 'bg-red-50 border-red-200 text-red-800 dark:bg-red-950/40 dark:border-red-900 dark:text-red-300'
                }`}
              >
                {extFeedback.ok ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{extFeedback.text}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white text-sm font-medium transition-colors whitespace-nowrap"
            >
              Authorize {extMethod} Payment
            </button>
          </form>
        )}

        {tab === 'internal' && (
          <form onSubmit={handleInternalSubmit} className="space-y-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Internal Account Transfer
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Instant settlement across your Meridian Bank accounts
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="int-from"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  From Account
                </label>
                <select
                  id="int-from"
                  value={intFromId}
                  onChange={(e) => setIntFromId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  {state.accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} ({formatCurrency(acc.balance)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="int-to"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  To Account
                </label>
                <select
                  id="int-to"
                  value={intToId}
                  onChange={(e) => setIntToId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  {state.accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} ({formatCurrency(acc.balance)})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="int-amount"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Transfer Amount (USD)
              </label>
              <input
                id="int-amount"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={intAmount}
                onChange={(e) => setIntAmount(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label
                htmlFor="int-memo"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Internal Note (Optional)
              </label>
              <input
                id="int-memo"
                type="text"
                maxLength={100}
                placeholder="Rebalancing household reserves"
                value={intMemo}
                onChange={(e) => setIntMemo(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            {intFeedback && (
              <div
                role="status"
                className={`flex items-start gap-2 rounded-lg p-3 text-xs border ${
                  intFeedback.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-900 dark:text-emerald-300'
                    : 'bg-red-50 border-red-200 text-red-800 dark:bg-red-950/40 dark:border-red-900 dark:text-red-300'
                }`}
              >
                {intFeedback.ok ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{intFeedback.text}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white text-sm font-medium transition-colors whitespace-nowrap"
            >
              Execute Instant Transfer
            </button>
          </form>
        )}

        {tab === 'scheduled' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Recurring &amp; Automated Rules
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Manage standing bill payments and automated reserve sweeps
              </p>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800/80 border-y border-slate-200 dark:border-slate-800">
              {state.scheduledPayments.length === 0 ? (
                <p className="py-6 text-sm text-slate-500 dark:text-slate-400 text-center">
                  No scheduled payments configured.
                </p>
              ) : (
                state.scheduledPayments.map((item) => {
                  const acc = state.accounts.find((a) => a.id === item.fromAccountId);
                  return (
                    <div
                      key={item.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                          {item.recipientName}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {item.frequency} · Next run {formatShortDate(item.nextRunDate)} · From{' '}
                          {acc ? acc.name : item.fromAccountId}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 self-end sm:self-center">
                        <span
                          className={`text-xs font-medium ${
                            item.status === 'Active'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {item.status}
                        </span>
                        <span className="text-sm font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                          {formatCurrency(item.amount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleScheduledPayment(item.id)}
                          aria-label={
                            item.status === 'Active' ? 'Pause payment' : 'Resume payment'
                          }
                          className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                        >
                          {item.status === 'Active' ? (
                            <Pause className="w-3.5 h-3.5" />
                          ) : (
                            <Play className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteScheduledPayment(item.id)}
                          aria-label="Delete scheduled payment"
                          className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <form onSubmit={handleScheduledSubmit} className="space-y-4 pt-2">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Schedule New Recurring Payment
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="sched-recipient"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
                  >
                    Payee Name
                  </label>
                  <input
                    id="sched-recipient"
                    type="text"
                    required
                    placeholder="Equinox Membership"
                    value={schedRecipient}
                    onChange={(e) => setSchedRecipient(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor="sched-amount"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
                  >
                    Amount (USD)
                  </label>
                  <input
                    id="sched-amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    placeholder="240.00"
                    value={schedAmount}
                    onChange={(e) => setSchedAmount(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor="sched-from"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
                  >
                    From Account
                  </label>
                  <select
                    id="sched-from"
                    value={schedFromId}
                    onChange={(e) => setSchedFromId(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    {state.accounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="sched-freq"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
                  >
                    Frequency &amp; Category
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      id="sched-freq"
                      value={schedFreq}
                      onChange={(e) =>
                        setSchedFreq(e.target.value as 'Monthly' | 'Bi-weekly' | 'Weekly')
                      }
                      className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100"
                    >
                      <option value="Monthly">Monthly</option>
                      <option value="Bi-weekly">Bi-weekly</option>
                      <option value="Weekly">Weekly</option>
                    </select>
                    <select
                      aria-label="Category"
                      value={schedCategory}
                      onChange={(e) => setSchedCategory(e.target.value as TransactionCategory)}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100"
                    >
                      <option value="Utilities">Utilities</option>
                      <option value="Housing">Housing</option>
                      <option value="Software">Software</option>
                      <option value="Transfer">Transfer</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="sched-date"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
                  >
                    First Run Date
                  </label>
                  <input
                    id="sched-date"
                    type="date"
                    value={schedDate}
                    onChange={(e) => setSchedDate(e.target.value)}
                    required
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              {schedFeedback && (
                <p
                  className={`text-xs ${
                    schedFeedback.ok
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {schedFeedback.text}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white text-xs font-medium transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                Save Recurring Rule
              </button>
            </form>
          </div>
        )}
      </section>

      {/* Right 5 columns: Saved Beneficiaries Directory */}
      <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Verified Recipients
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Saved external bank accounts for ACH &amp; wire
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setShowAddBen((v) => !v);
              setBenFeedback(null);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <UserPlus className="w-3.5 h-3.5" />
            {showAddBen ? 'Cancel' : 'Add Recipient'}
          </button>
        </div>

        {showAddBen && (
          <form
            onSubmit={handleAddBeneficiary}
            className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 space-y-3"
          >
            <input
              type="text"
              placeholder="Recipient Full Name or Business"
              value={benName}
              onChange={(e) => setBenName(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            />
            <input
              type="text"
              placeholder="Receiving Bank Name"
              value={benBank}
              onChange={(e) => setBenBank(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="9-digit Routing"
                maxLength={9}
                value={benRouting}
                onChange={(e) => setBenRouting(e.target.value)}
                required
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
              />
              <input
                type="text"
                placeholder="Account Number"
                maxLength={17}
                value={benAccount}
                onChange={(e) => setBenAccount(e.target.value)}
                required
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={benType}
                onChange={(e) => setBenType(e.target.value as 'Checking' | 'Savings')}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="Checking">Checking</option>
                <option value="Savings">Savings</option>
              </select>
              <input
                type="email"
                placeholder="Notification Email"
                value={benEmail}
                onChange={(e) => setBenEmail(e.target.value)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>

            {benFeedback && !benFeedback.ok && (
              <p className="text-xs text-red-600 dark:text-red-400">{benFeedback.text}</p>
            )}

            <button
              type="submit"
              className="w-full py-2 px-3 rounded-lg bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 text-xs font-medium hover:opacity-90 transition-opacity"
            >
              Save Verified Recipient
            </button>
          </form>
        )}

        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {state.beneficiaries.map((ben) => (
            <div
              key={ben.id}
              className="py-3.5 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                  {ben.name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {ben.bankName} · {ben.accountType} · •••• {ben.accountMask}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setExtBenId(ben.id);
                    setTab('external');
                  }}
                  className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  Pay
                </button>
                <button
                  type="button"
                  onClick={() => removeBeneficiary(ben.id)}
                  aria-label={`Remove ${ben.name}`}
                  className="p-1.5 rounded-md text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
