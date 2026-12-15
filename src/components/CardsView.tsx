import { useMemo, useState } from 'react';
import {
  Eye,
  EyeOff,
  Lock,
  RefreshCw,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import { useBanking } from '../context/BankingContext';
import { CardControls, Transaction } from '../types/banking';
import { formatCurrency, formatShortDate, maskCardNumber } from '../utils/formatters';

interface CardsViewProps {
  onSelectTransaction: (tx: Transaction) => void;
}

const CONTROL_ITEMS: { key: keyof CardControls; label: string; description: string }[] = [
  {
    key: 'onlinePayments',
    label: 'Online & E-Commerce',
    description: 'Allow card-not-present web and mobile checkouts',
  },
  {
    key: 'contactless',
    label: 'Contactless & Apple Pay',
    description: 'Enable NFC tap-to-pay terminals and digital wallets',
  },
  {
    key: 'internationalSpend',
    label: 'International Transactions',
    description: 'Authorize foreign currency purchases with zero FX markup',
  },
  {
    key: 'atmWithdrawals',
    label: 'ATM Cash Withdrawals',
    description: 'Permit domestic and global network cash access',
  },
];

export function CardsView({ onSelectTransaction }: CardsViewProps) {
  const {
    state,
    toggleCardFreeze,
    updateCardLimit,
    toggleCardControl,
    regenerateVirtualCardNumber,
  } = useBanking();

  const [selectedCardId, setSelectedCardId] = useState(state.cards[0]?.id ?? '');
  const [revealDetails, setRevealDetails] = useState(false);
  const [rotateNotice, setRotateNotice] = useState<string | null>(null);

  const activeCard = state.cards.find((c) => c.id === selectedCardId) ?? state.cards[0];

  const linkedAccount = useMemo(
    () => state.accounts.find((a) => a.id === activeCard?.accountId),
    [state.accounts, activeCard?.accountId]
  );

  const cardTransactions = useMemo(
    () => state.transactions.filter((tx) => tx.cardId === activeCard?.id),
    [state.transactions, activeCard?.id]
  );

  if (!activeCard) return null;

  const isFrozen = activeCard.status === 'Frozen';
  const spendRatio = Math.min(
    100,
    Math.round((activeCard.spentThisMonth / Math.max(1, activeCard.monthlyLimit)) * 100)
  );

  const handleRotateVirtual = () => {
    const res = regenerateVirtualCardNumber(activeCard.id);
    setRotateNotice(res.message);
    setTimeout(() => setRotateNotice(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Card selector strip */}
      <div className="flex flex-wrap items-center gap-3">
        {state.cards.map((card) => {
          const selected = card.id === activeCard.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => {
                setSelectedCardId(card.id);
                setRevealDetails(false);
                setRotateNotice(null);
              }}
              className={`px-4 py-2.5 rounded-lg border text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                selected
                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {card.label} · {card.last4}
            </button>
          );
        })}
      </div>

      {/* Main Card Graphic + Controls Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 5 columns: Visual Payment Card + Primary Actions */}
        <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
          {/* Interactive Payment Card Surface */}
          <div
            className={`relative rounded-2xl p-6 text-white overflow-hidden transition-opacity duration-200 ${
              activeCard.tier === 'Physical Metal Debit'
                ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950'
                : 'bg-gradient-to-br from-blue-950 via-slate-900 to-slate-950'
            } ${isFrozen ? 'opacity-75' : ''}`}
          >
            {/* Subtle geometric architectural line SVG */}
            <svg
              aria-hidden="true"
              className="absolute inset-0 w-full h-full opacity-15 pointer-events-none"
              viewBox="0 0 400 240"
              fill="none"
            >
              <circle cx="340" cy="40" r="120" stroke="white" strokeWidth="0.75" />
              <circle cx="340" cy="40" r="80" stroke="white" strokeWidth="0.75" />
              <line x1="0" y1="190" x2="400" y2="110" stroke="white" strokeWidth="0.5" />
            </svg>

            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-300">{activeCard.tier}</p>
                <p className="text-sm font-semibold tracking-tight mt-0.5">
                  Meridian Bank
                </p>
              </div>
              <div className="text-right">
                <span
                  className={`text-xs font-medium ${
                    isFrozen ? 'text-amber-300' : 'text-emerald-300'
                  }`}
                >
                  {isFrozen ? 'Card Frozen' : 'Active'}
                </span>
              </div>
            </div>

            {/* EMV Chip SVG */}
            <div className="relative mt-6 mb-5 flex items-center justify-between">
              <svg width="38" height="28" viewBox="0 0 38 28" fill="none" aria-hidden="true">
                <rect
                  x="0.5"
                  y="0.5"
                  width="37"
                  height="27"
                  rx="4"
                  fill="#CBD5E1"
                  fillOpacity="0.25"
                  stroke="#E2E8F0"
                  strokeOpacity="0.5"
                />
                <line x1="12" y1="1" x2="12" y2="27" stroke="#E2E8F0" strokeOpacity="0.4" />
                <line x1="26" y1="1" x2="26" y2="27" stroke="#E2E8F0" strokeOpacity="0.4" />
                <line x1="1" y1="14" x2="37" y2="14" stroke="#E2E8F0" strokeOpacity="0.4" />
              </svg>
              <span className="text-xs font-mono text-slate-300">{activeCard.network}</span>
            </div>

            <p className="relative text-lg sm:text-xl font-mono tabular-nums tracking-wider">
              {maskCardNumber(activeCard.fullNumber, revealDetails)}
            </p>

            <div className="relative mt-5 flex items-end justify-between text-xs">
              <div>
                <p className="text-slate-400 text-[10px]">Cardholder</p>
                <p className="font-medium tracking-wide mt-0.5">{activeCard.cardholderName}</p>
              </div>
              <div className="flex items-center gap-5 font-mono tabular-nums">
                <div>
                  <p className="text-slate-400 text-[10px] font-sans">Expires</p>
                  <p className="mt-0.5">{activeCard.expiry}</p>
                </div>
                <div>
                  <p className="text-slate-400 text-[10px] font-sans">CVV</p>
                  <p className="mt-0.5">{revealDetails ? activeCard.cvv : '•••'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Primary Card Actions */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRevealDetails((v) => !v)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              {revealDetails ? (
                <>
                  <EyeOff className="w-4 h-4" />
                  Hide Digits
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4" />
                  Reveal Card
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => toggleCardFreeze(activeCard.id)}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                isFrozen
                  ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                  : 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white'
              }`}
            >
              {isFrozen ? (
                <>
                  <Unlock className="w-4 h-4" />
                  Unfreeze Card
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  Freeze Card
                </>
              )}
            </button>
          </div>

          {activeCard.tier === 'Virtual Reserve' && (
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <button
                type="button"
                onClick={handleRotateVirtual}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Rotate Virtual Card Number
              </button>
              {rotateNotice && (
                <p className="text-xs text-emerald-700 dark:text-emerald-400 text-center">
                  {rotateNotice}
                </p>
              )}
            </div>
          )}

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Linked Funding Account</span>
            <span className="font-medium text-slate-900 dark:text-slate-100">
              {linkedAccount ? `${linkedAccount.name} · ${linkedAccount.accountMask}` : '—'}
            </span>
          </div>
        </section>

        {/* Right 7 columns: Spending Limit + Channel Controls */}
        <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
          <div className="pb-5 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Monthly Spending Limit
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Adjust real-time authorization ceiling for {activeCard.label}
                </p>
              </div>
              <span className="text-lg font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {formatCurrency(activeCard.monthlyLimit)}
              </span>
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2 font-mono tabular-nums">
                <span>Spent this cycle: {formatCurrency(activeCard.spentThisMonth)}</span>
                <span>{spendRatio}% utilized</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mb-4">
                <div
                  className={`h-full transition-all duration-200 ${
                    spendRatio > 85
                      ? 'bg-amber-600'
                      : 'bg-slate-900 dark:bg-blue-500'
                  }`}
                  style={{ width: `${spendRatio}%` }}
                />
              </div>

              <label htmlFor="card-limit-slider" className="sr-only">
                Monthly spending limit
              </label>
              <input
                id="card-limit-slider"
                type="range"
                min={500}
                max={15000}
                step={250}
                value={activeCard.monthlyLimit}
                onChange={(e) => updateCardLimit(activeCard.id, Number(e.target.value))}
                className="w-full accent-slate-900 dark:accent-blue-500 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono tabular-nums text-slate-400 mt-1">
                <span>$500</span>
                <span>$7,500</span>
                <span>$15,000</span>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-4">
              <ShieldCheck className="w-4 h-4 text-slate-600 dark:text-slate-300" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Authorization Channels
              </h3>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {CONTROL_ITEMS.map((item) => {
                const enabled = activeCard.controls[item.key];
                return (
                  <div
                    key={item.key}
                    className="py-3.5 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {item.label}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {item.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      aria-label={item.label}
                      onClick={() => toggleCardControl(activeCard.id, item.key)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        enabled
                          ? 'bg-slate-900 dark:bg-blue-600'
                          : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                          enabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Card-Specific Charges */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Recent Charges on •••• {activeCard.last4}
          </h2>
        </div>

        {cardTransactions.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No card transactions recorded for this card yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 pl-6 pr-3">Date</th>
                  <th className="py-3 px-3">Merchant</th>
                  <th className="py-3 px-3 hidden sm:table-cell">Category</th>
                  <th className="py-3 px-3 hidden md:table-cell">Status</th>
                  <th className="py-3 pl-3 pr-6 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                {cardTransactions.map((tx) => (
                  <tr
                    key={tx.id}
                    onClick={() => onSelectTransaction(tx)}
                    className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <td className="py-3.5 pl-6 pr-3 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {formatShortDate(tx.date)}
                    </td>
                    <td className="py-3.5 px-3 font-medium text-slate-900 dark:text-slate-100">
                      {tx.merchant}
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
                    <td className="py-3.5 pl-3 pr-6 text-right font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {formatCurrency(-tx.amount, true)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
