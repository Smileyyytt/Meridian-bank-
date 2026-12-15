import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Plus, Vault } from 'lucide-react';
import { useBanking } from '../context/BankingContext';
import { formatCurrency, formatShortDate } from '../utils/formatters';

export function VaultsView() {
  const { state, fundVault, withdrawFromVault, createVault } = useBanking();

  const [activeVaultId, setActiveVaultId] = useState<string | null>(null);
  const [actionMode, setActionMode] = useState<'contribute' | 'withdraw'>('contribute');
  const [accountId, setAccountId] = useState(state.accounts[0]?.id ?? '');
  const [amountInput, setAmountInput] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Create vault form
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newTarget, setNewTarget] = useState('');
  const [newDate, setNewDate] = useState('2027-08-01');
  const [newLinkedId, setNewLinkedId] = useState(
    state.accounts[1]?.id ?? state.accounts[0]?.id ?? ''
  );

  const totalAllocated = state.vaults.reduce((sum, v) => sum + v.currentAmount, 0);

  const handleVaultTransfer = (e: React.FormEvent, vaultId: string) => {
    e.preventDefault();
    const amt = parseFloat(amountInput);
    const res =
      actionMode === 'contribute'
        ? fundVault(vaultId, accountId, amt)
        : withdrawFromVault(vaultId, accountId, amt);

    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setAmountInput('');
      setActiveVaultId(null);
    }
  };

  const handleCreateVault = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createVault({
      name: newName,
      linkedAccountId: newLinkedId,
      targetAmount: parseFloat(newTarget),
      targetDate: newDate,
    });
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setNewName('');
      setNewTarget('');
      setShowCreate(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header summary bar */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Dedicated Vaults Balance
          </p>
          <p className="mt-1 text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {formatCurrency(totalAllocated)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            All vaults earn 4.35% APY compounded monthly
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowCreate((v) => !v);
            setFeedback(null);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          {showCreate ? 'Cancel' : 'New Savings Vault'}
        </button>
      </section>

      {feedback && (
        <div
          role="status"
          className={`flex items-start gap-2 rounded-lg p-3.5 text-xs border ${
            feedback.ok
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-900 dark:text-emerald-300'
              : 'bg-red-50 border-red-200 text-red-800 dark:bg-red-950/40 dark:border-red-900 dark:text-red-300'
          }`}
        >
          {feedback.ok ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {showCreate && (
        <form
          onSubmit={handleCreateVault}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
        >
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Create New Savings Vault
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label
                htmlFor="vault-name"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Goal Name
              </label>
              <input
                id="vault-name"
                type="text"
                required
                placeholder="Home Renovation"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="vault-target"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Target Amount (USD)
              </label>
              <input
                id="vault-target"
                type="number"
                min="100"
                step="50"
                required
                placeholder="15000"
                value={newTarget}
                onChange={(e) => setNewTarget(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="vault-date"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Target Date
              </label>
              <input
                id="vault-date"
                type="date"
                required
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="vault-linked"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Primary Linked Account
              </label>
              <select
                id="vault-linked"
                value={newLinkedId}
                onChange={(e) => setNewLinkedId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                {state.accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 text-xs font-medium hover:opacity-90"
          >
            Create Vault
          </button>
        </form>
      )}

      {/* Vaults Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {state.vaults.map((vault) => {
          const pct = Math.min(
            100,
            Math.round((vault.currentAmount / Math.max(1, vault.targetAmount)) * 100)
          );
          const isEditing = activeVaultId === vault.id;

          return (
            <section
              key={vault.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between space-y-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300">
                      <Vault className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {vault.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Target {formatShortDate(vault.targetDate)} · {vault.apy.toFixed(2)}% APY
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {formatCurrency(vault.currentAmount)}
                    </span>
                    <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      of {formatCurrency(vault.targetAmount)}
                    </span>
                  </div>

                  <div className="mt-3 h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-slate-900 dark:bg-blue-500 transition-all duration-200"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {pct}% funded ·{' '}
                    {formatCurrency(Math.max(0, vault.targetAmount - vault.currentAmount))} remaining
                  </p>
                </div>
              </div>

              {isEditing ? (
                <form
                  onSubmit={(e) => handleVaultTransfer(e, vault.id)}
                  className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3"
                >
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setActionMode('contribute')}
                      className={`py-1.5 text-xs font-medium rounded-md border ${
                        actionMode === 'contribute'
                          ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Contribute
                    </button>
                    <button
                      type="button"
                      onClick={() => setActionMode('withdraw')}
                      className={`py-1.5 text-xs font-medium rounded-md border ${
                        actionMode === 'withdraw'
                          ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Withdraw
                    </button>
                  </div>

                  <select
                    aria-label="Select deposit account"
                    value={accountId}
                    onChange={(e) => setAccountId(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100"
                  >
                    {state.accounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.isLocked ? '🔐 ' : ''}
                        {acc.name} ({formatCurrency(acc.balance)})
                        {acc.isLocked ? ' — Fix Deposit' : ''}
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    placeholder="Amount (USD)"
                    value={amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                  />

                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="flex-1 py-2 px-3 rounded-lg bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 text-xs font-medium"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveVaultId(null);
                        setAmountInput('');
                      }}
                      className="py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveVaultId(vault.id);
                      setActionMode('contribute');
                      setFeedback(null);
                    }}
                    className="py-2 px-3 rounded-lg bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white text-xs font-medium transition-colors whitespace-nowrap"
                  >
                    Add Funds
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveVaultId(vault.id);
                      setActionMode('withdraw');
                      setFeedback(null);
                    }}
                    className="py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                  >
                    Withdraw
                  </button>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
