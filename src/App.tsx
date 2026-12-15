import React, { useState } from 'react';
import {
  ArrowLeftRight,
  CreditCard,
  Landmark,
  LayoutDashboard,
  ListOrdered,
  LogOut,
  Menu,
  Moon,
  RotateCcw,
  Sun,
  Vault,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { AccountsView } from './components/AccountsView';
import { AuthScreen } from './components/AuthScreen';
import { CardsView } from './components/CardsView';
import { FundTransferModal } from './components/FundTransferModal';
import { OverviewView } from './components/OverviewView';
import { SavingsKeyLockModal } from './components/SavingsKeyLockModal';
import { TransactionDetailDrawer } from './components/TransactionDetailDrawer';
import { TransactionsView } from './components/TransactionsView';
import { TransfersView } from './components/TransfersView';
import { VaultsView } from './components/VaultsView';
import { BankingProvider, useBanking } from './context/BankingContext';
import { ActiveNavView, Transaction } from './types/banking';

const NAV_ITEMS: {
  id: ActiveNavView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'accounts', label: 'Accounts', icon: Landmark },
  { id: 'transfers', label: 'Transfers & Pay', icon: ArrowLeftRight },
  { id: 'cards', label: 'Cards', icon: CreditCard },
  { id: 'transactions', label: 'Transactions', icon: ListOrdered },
  { id: 'vaults', label: 'Goals & Vaults', icon: Vault },
];

const CLIENT_AVATAR_URL = '/src/assets/images/avatar_clint_wright_1797331460844.jpg';

function BankingShell() {
  const { state, session, logoutSession, isDark, toggleTheme, resetDemoData } = useBanking();
  const [activeView, setActiveView] = useState<ActiveNavView>('overview');
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [transferModalFromId, setTransferModalFromId] = useState<string | undefined>(undefined);
  const [keyLockAccountId, setKeyLockAccountId] = useState<string | null>(null);

  if (!session.isAuthenticated) {
    return <AuthScreen />;
  }

  const activeNavMeta = NAV_ITEMS.find((n) => n.id === activeView) ?? NAV_ITEMS[0];

  const handleNavigate = (view: ActiveNavView) => {
    setActiveView(view);
    setMobileMenuOpen(false);
  };

  const handleOpenTransferModal = (fromAccountId?: string) => {
    setTransferModalFromId(fromAccountId);
    setTransferModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar Navigation */}
      <aside
        aria-label="Sidebar"
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="h-16 px-6 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => handleNavigate('overview')}
              className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded-md"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="text-teal-700 dark:text-teal-400 shrink-0"
              >
                <rect x="2" y="2" width="20" height="20" rx="4" stroke="currentColor" strokeWidth="1.75" />
                <path
                  d="M7 16V8L12 13L17 8V16"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Meridian Bank
              </span>
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="lg:hidden p-1.5 rounded-md text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Primary Navigation */}
          <nav aria-label="Primary banking navigation" className="p-3 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleNavigate(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-slate-900 text-white dark:bg-teal-600 dark:text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer: Client Profile + Theme + Reset + Sign Out */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-3 px-1">
            {avatarError ? (
              <div className="w-9 h-9 rounded-full bg-slate-900 dark:bg-teal-700 text-white text-xs font-semibold flex items-center justify-center shrink-0">
                CW
              </div>
            ) : (
              <img
                src={CLIENT_AVATAR_URL}
                alt={state.clientName}
                referrerPolicy="no-referrer"
                onError={() => setAvatarError(true)}
                className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
              />
            )}
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                {state.clientName}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {state.clientTier}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              {isDark ? 'Light' : 'Dark'}
            </button>

            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              aria-label="Reset sample banking data"
              className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          <button
            type="button"
            onClick={logoutSession}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header Bar */}
        <header className="h-16 px-4 sm:px-8 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-500 dark:text-slate-400 hidden sm:inline whitespace-nowrap">
                Meridian Bank
              </span>
              <span className="text-slate-400 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <h1 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                {activeNavMeta.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => handleNavigate('accounts')}
              className="hidden sm:inline-flex items-center px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              Deposit Check
            </button>
            <button
              type="button"
              onClick={() => handleOpenTransferModal()}
              className="inline-flex items-center px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
            >
              Transfer Funds
            </button>
          </div>
        </header>

        {/* Active View Viewport */}
        <main className="flex-1 p-4 sm:p-8 max-w-[1440px] w-full mx-auto">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeView === 'overview' && (
              <OverviewView
                onNavigate={handleNavigate}
                onSelectTransaction={(tx) => setSelectedTx(tx)}
                onOpenTransferModal={handleOpenTransferModal}
                onOpenKeyLock={(accountId) => setKeyLockAccountId(accountId)}
              />
            )}
            {activeView === 'accounts' && (
              <AccountsView
                onSelectTransaction={(tx) => setSelectedTx(tx)}
                onOpenKeyLock={(accountId) => setKeyLockAccountId(accountId)}
              />
            )}
            {activeView === 'transfers' && <TransfersView />}
            {activeView === 'cards' && (
              <CardsView onSelectTransaction={(tx) => setSelectedTx(tx)} />
            )}
            {activeView === 'transactions' && (
              <TransactionsView onSelectTransaction={(tx) => setSelectedTx(tx)} />
            )}
            {activeView === 'vaults' && <VaultsView />}
          </motion.div>
        </main>
      </div>

      {/* Internal Fund Transfer Side-Panel Modal */}
      <FundTransferModal
        isOpen={transferModalOpen}
        onClose={() => setTransferModalOpen(false)}
        initialFromId={transferModalFromId}
        onOpenKeyLock={(accountId) => setKeyLockAccountId(accountId)}
      />

      {/* Savings Custody Key Lock Modal */}
      <SavingsKeyLockModal
        accountId={keyLockAccountId}
        onClose={() => setKeyLockAccountId(null)}
      />

      {/* Transaction Receipt Drawer */}
      <TransactionDetailDrawer
        transaction={selectedTx}
        accounts={state.accounts}
        onClose={() => setSelectedTx(null)}
        onRepeatTransfer={() => handleNavigate('transfers')}
      />

      {/* Reset Demo Ledger Confirmation Modal */}
      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
          onClick={() => setConfirmResetOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              id="reset-dialog-title"
              className="text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              Reset Banking Ledger?
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              This restores Clint Wright&rsquo;s Current Account ($10,000.00) and Savings Account
              ($2,000,000.00) along with cards, recipients, and transactions to their starting
              snapshot.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setConfirmResetOpen(false);
                }}
                className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 text-xs font-medium"
              >
                Reset Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <BankingProvider>
      <BankingShell />
    </BankingProvider>
  );
}
