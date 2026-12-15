import React, { createContext, useContext, useEffect, useState } from 'react';
import { INITIAL_BANKING_STATE } from '../data/initialBankingData';
import {
  BankAccount,
  BankingState,
  BankCard,
  Beneficiary,
  CardControls,
  ScheduledPayment,
  SavingsVault,
  Transaction,
  TransactionCategory,
} from '../types/banking';
import { generateReferenceCode } from '../utils/formatters';

const STORAGE_KEY = 'meridian_bank_state_v5';
const THEME_STORAGE_KEY = 'meridian_bank_theme_v1';
const SESSION_STORAGE_KEY = 'meridian_bank_session_v2';

interface SessionState {
  isAuthenticated: boolean;
  identifier: string;
  signedInAt: string | null;
}

interface TransferPayload {
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  memo: string;
}

interface ExternalPaymentPayload {
  fromAccountId: string;
  beneficiaryId: string;
  amount: number;
  method: 'ACH' | 'Wire';
  memo: string;
}

interface DepositCheckPayload {
  toAccountId: string;
  amount: number;
  checkNumber: string;
  memo: string;
}

interface ActionResult {
  ok: boolean;
  message: string;
  reference?: string;
}

interface BankingContextValue {
  state: BankingState;
  session: SessionState;
  loginSession: (identifier: string) => void;
  logoutSession: () => void;
  isDark: boolean;
  toggleTheme: () => void;
  totalNetWorth: number;
  executeInternalTransfer: (payload: TransferPayload) => ActionResult;
  sendExternalPayment: (payload: ExternalPaymentPayload) => ActionResult;
  depositCheck: (payload: DepositCheckPayload) => ActionResult;
  toggleCardFreeze: (cardId: string) => void;
  updateCardLimit: (cardId: string, monthlyLimit: number) => void;
  toggleCardControl: (cardId: string, key: keyof CardControls) => void;
  regenerateVirtualCardNumber: (cardId: string) => ActionResult;
  addBeneficiary: (beneficiary: Omit<Beneficiary, 'id'>) => ActionResult;
  removeBeneficiary: (id: string) => void;
  addScheduledPayment: (payment: Omit<ScheduledPayment, 'id' | 'status'>) => ActionResult;
  toggleScheduledPayment: (id: string) => void;
  deleteScheduledPayment: (id: string) => void;
  fundVault: (vaultId: string, fromAccountId: string, amount: number) => ActionResult;
  withdrawFromVault: (vaultId: string, toAccountId: string, amount: number) => ActionResult;
  createVault: (vault: Omit<SavingsVault, 'id' | 'currentAmount' | 'apy'>) => ActionResult;
  resetDemoData: () => void;
}

const BankingContext = createContext<BankingContextValue | null>(null);

function loadInitialState(): BankingState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as BankingState;
      if (parsed && Array.isArray(parsed.accounts) && Array.isArray(parsed.transactions)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to initial state if storage is malformed
  }
  return INITIAL_BANKING_STATE;
}

function loadInitialSession(): SessionState {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SessionState;
      if (parsed && typeof parsed.isAuthenticated === 'boolean') {
        return parsed;
      }
    }
  } catch {
    // Ignore storage read failure
  }
  return { isAuthenticated: false, identifier: '', signedInAt: null };
}

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function BankingProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<BankingState>(() => loadInitialState());
  const [session, setSession] = useState<SessionState>(() => loadInitialSession());
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    try {
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Ignore sessionStorage errors
    }
  }, [session]);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  const loginSession = (identifier: string) => {
    setSession({
      isAuthenticated: true,
      identifier,
      signedInAt: new Date().toISOString(),
    });
  };

  const logoutSession = () => {
    setSession({
      isAuthenticated: false,
      identifier: '',
      signedInAt: null,
    });
  };

  const toggleTheme = () => setIsDark((prev) => !prev);

  const totalNetWorth = state.accounts.reduce((sum, acc) => sum + acc.balance, 0);

  const executeInternalTransfer = ({
    fromAccountId,
    toAccountId,
    amount,
    memo,
  }: TransferPayload): ActionResult => {
    if (fromAccountId === toAccountId) {
      return { ok: false, message: 'Source and destination accounts must be different.' };
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      return { ok: false, message: 'Enter a transfer amount greater than $0.00.' };
    }

    const source = state.accounts.find((a) => a.id === fromAccountId);
    const dest = state.accounts.find((a) => a.id === toAccountId);
    if (!source || !dest) {
      return { ok: false, message: 'Selected account could not be found.' };
    }
    if (source.isLocked) {
      return {
        ok: false,
        message: `${source.name} (•••• ${source.accountMask}) is locked under Fix Deposit and cannot be accessed.`,
      };
    }
    if (dest.isLocked) {
      return {
        ok: false,
        message: `${dest.name} (•••• ${dest.accountMask}) is locked under Fix Deposit and cannot be modified.`,
      };
    }
    if (amount > source.balance) {
      return {
        ok: false,
        message: `Insufficient available funds in ${source.name}.`,
      };
    }

    const ref = generateReferenceCode();
    const today = getTodayIsoDate();
    const nowIso = new Date().toISOString();
    const cleanMemo = memo.trim() || 'Internal transfer between accounts';

    const debitTx: Transaction = {
      id: `tx-${Date.now()}-d`,
      accountId: source.id,
      date: today,
      timestamp: nowIso,
      merchant: `Transfer to ${dest.name}`,
      category: 'Transfer',
      type: 'debit',
      amount,
      status: 'Completed',
      reference: ref,
      memo: cleanMemo,
    };

    const creditTx: Transaction = {
      id: `tx-${Date.now()}-c`,
      accountId: dest.id,
      date: today,
      timestamp: nowIso,
      merchant: `Transfer from ${source.name}`,
      category: 'Transfer',
      type: 'credit',
      amount,
      status: 'Completed',
      reference: ref,
      memo: cleanMemo,
    };

    setState((prev) => ({
      ...prev,
      accounts: prev.accounts.map((acc) => {
        if (acc.id === source.id) {
          return { ...acc, balance: Number((acc.balance - amount).toFixed(2)) };
        }
        if (acc.id === dest.id) {
          return { ...acc, balance: Number((acc.balance + amount).toFixed(2)) };
        }
        return acc;
      }),
      transactions: [debitTx, creditTx, ...prev.transactions],
    }));

    return {
      ok: true,
      message: `Transferred $${amount.toFixed(2)} from ${source.name} to ${dest.name}.`,
      reference: ref,
    };
  };

  const sendExternalPayment = ({
    fromAccountId,
    beneficiaryId,
    amount,
    method,
    memo,
  }: ExternalPaymentPayload): ActionResult => {
    if (!Number.isFinite(amount) || amount <= 0) {
      return { ok: false, message: 'Enter a payment amount greater than $0.00.' };
    }
    const source = state.accounts.find((a) => a.id === fromAccountId);
    const recipient = state.beneficiaries.find((b) => b.id === beneficiaryId);
    if (!source || !recipient) {
      return { ok: false, message: 'Please choose a valid source account and recipient.' };
    }
    if (source.isLocked) {
      return {
        ok: false,
        message: `${source.name} (•••• ${source.accountMask}) is locked under Fix Deposit and cannot be accessed.`,
      };
    }
    if (amount > source.balance) {
      return {
        ok: false,
        message: `Insufficient available balance in ${source.name}.`,
      };
    }

    const ref = generateReferenceCode();
    const today = getTodayIsoDate();
    const nowIso = new Date().toISOString();
    const cleanMemo = memo.trim() || `${method} payment to ${recipient.name}`;

    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      accountId: source.id,
      date: today,
      timestamp: nowIso,
      merchant: recipient.name,
      category: 'Transfer',
      type: 'debit',
      amount,
      status: method === 'Wire' ? 'Completed' : 'Pending',
      reference: ref,
      memo: `${method} · ${cleanMemo}`,
    };

    setState((prev) => ({
      ...prev,
      accounts: prev.accounts.map((acc) =>
        acc.id === source.id
          ? { ...acc, balance: Number((acc.balance - amount).toFixed(2)) }
          : acc
      ),
      transactions: [tx, ...prev.transactions],
    }));

    return {
      ok: true,
      message: `${method} payment of $${amount.toFixed(2)} sent to ${recipient.name}.`,
      reference: ref,
    };
  };

  const depositCheck = ({
    toAccountId,
    amount,
    checkNumber,
    memo,
  }: DepositCheckPayload): ActionResult => {
    if (!Number.isFinite(amount) || amount <= 0) {
      return { ok: false, message: 'Enter a valid check amount greater than $0.00.' };
    }
    if (amount > 25000) {
      return { ok: false, message: 'Mobile check deposits are capped at $25,000.00 per item.' };
    }
    const dest = state.accounts.find((a) => a.id === toAccountId);
    if (!dest) {
      return { ok: false, message: 'Destination account not found.' };
    }
    if (dest.isLocked) {
      return {
        ok: false,
        message: `${dest.name} (•••• ${dest.accountMask}) is locked under Fix Deposit.`,
      };
    }

    const ref = generateReferenceCode();
    const today = getTodayIsoDate();
    const nowIso = new Date().toISOString();
    const cleanCheck = checkNumber.trim() || '1042';

    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      accountId: dest.id,
      date: today,
      timestamp: nowIso,
      merchant: `Mobile Check Deposit #${cleanCheck}`,
      category: 'Income',
      type: 'credit',
      amount,
      status: 'Completed',
      reference: ref,
      memo: memo.trim() || `Remote check deposit to ${dest.name}`,
    };

    setState((prev) => ({
      ...prev,
      accounts: prev.accounts.map((acc) =>
        acc.id === dest.id
          ? { ...acc, balance: Number((acc.balance + amount).toFixed(2)) }
          : acc
      ),
      transactions: [tx, ...prev.transactions],
    }));

    return {
      ok: true,
      message: `Deposited $${amount.toFixed(2)} into ${dest.name}.`,
      reference: ref,
    };
  };

  const toggleCardFreeze = (cardId: string) => {
    setState((prev) => ({
      ...prev,
      cards: prev.cards.map((c) =>
        c.id === cardId
          ? { ...c, status: c.status === 'Active' ? 'Frozen' : 'Active' }
          : c
      ),
    }));
  };

  const updateCardLimit = (cardId: string, monthlyLimit: number) => {
    setState((prev) => ({
      ...prev,
      cards: prev.cards.map((c) =>
        c.id === cardId ? { ...c, monthlyLimit } : c
      ),
    }));
  };

  const toggleCardControl = (cardId: string, key: keyof CardControls) => {
    setState((prev) => ({
      ...prev,
      cards: prev.cards.map((c) =>
        c.id === cardId
          ? { ...c, controls: { ...c.controls, [key]: !c.controls[key] } }
          : c
      ),
    }));
  };

  const regenerateVirtualCardNumber = (cardId: string): ActionResult => {
    const target = state.cards.find((c) => c.id === cardId);
    if (!target || target.tier !== 'Virtual Reserve') {
      return { ok: false, message: 'Only virtual cards can be rotated instantly.' };
    }
    const rand4 = () => String(Math.floor(1000 + Math.random() * 9000));
    const newLast4 = rand4();
    const newFull = `5412 ${rand4()} ${rand4()} ${newLast4}`;
    const newCvv = String(Math.floor(100 + Math.random() * 900));

    setState((prev) => ({
      ...prev,
      cards: prev.cards.map((c) =>
        c.id === cardId
          ? { ...c, last4: newLast4, fullNumber: newFull, cvv: newCvv }
          : c
      ),
    }));

    return {
      ok: true,
      message: `Virtual card rotated. New ending digits: ${newLast4}.`,
    };
  };

  const addBeneficiary = (beneficiary: Omit<Beneficiary, 'id'>): ActionResult => {
    if (!beneficiary.name.trim() || !beneficiary.bankName.trim()) {
      return { ok: false, message: 'Recipient name and bank name are required.' };
    }
    if (!/^\d{9}$/.test(beneficiary.routingNumber.trim())) {
      return { ok: false, message: 'Routing number must be exactly 9 digits.' };
    }
    const mask = beneficiary.accountMask.replace(/\D/g, '').slice(-4);
    if (mask.length < 4) {
      return { ok: false, message: 'Enter at least the last 4 digits of the account number.' };
    }

    const newItem: Beneficiary = {
      ...beneficiary,
      id: `ben-${Date.now()}`,
      name: beneficiary.name.trim(),
      bankName: beneficiary.bankName.trim(),
      routingNumber: beneficiary.routingNumber.trim(),
      accountMask: mask,
      email: beneficiary.email.trim(),
    };

    setState((prev) => ({
      ...prev,
      beneficiaries: [newItem, ...prev.beneficiaries],
    }));

    return {
      ok: true,
      message: `${newItem.name} added to your verified recipients.`,
    };
  };

  const removeBeneficiary = (id: string) => {
    setState((prev) => ({
      ...prev,
      beneficiaries: prev.beneficiaries.filter((b) => b.id !== id),
    }));
  };

  const addScheduledPayment = (
    payment: Omit<ScheduledPayment, 'id' | 'status'>
  ): ActionResult => {
    if (!payment.recipientName.trim() || payment.amount <= 0) {
      return { ok: false, message: 'Recipient and valid amount are required.' };
    }
    const created: ScheduledPayment = {
      ...payment,
      id: `sched-${Date.now()}`,
      status: 'Active',
    };
    setState((prev) => ({
      ...prev,
      scheduledPayments: [created, ...prev.scheduledPayments],
    }));
    return { ok: true, message: `Recurring payment to ${created.recipientName} scheduled.` };
  };

  const toggleScheduledPayment = (id: string) => {
    setState((prev) => ({
      ...prev,
      scheduledPayments: prev.scheduledPayments.map((p) =>
        p.id === id ? { ...p, status: p.status === 'Active' ? 'Paused' : 'Active' } : p
      ),
    }));
  };

  const deleteScheduledPayment = (id: string) => {
    setState((prev) => ({
      ...prev,
      scheduledPayments: prev.scheduledPayments.filter((p) => p.id !== id),
    }));
  };

  const fundVault = (
    vaultId: string,
    fromAccountId: string,
    amount: number
  ): ActionResult => {
    if (!Number.isFinite(amount) || amount <= 0) {
      return { ok: false, message: 'Enter a contribution amount greater than $0.00.' };
    }
    const vault = state.vaults.find((v) => v.id === vaultId);
    const source = state.accounts.find((a) => a.id === fromAccountId);
    if (!vault || !source) {
      return { ok: false, message: 'Vault or source account not found.' };
    }
    if (source.isLocked) {
      return {
        ok: false,
        message: `${source.name} is locked under Fix Deposit and cannot be accessed.`,
      };
    }
    if (amount > source.balance) {
      return { ok: false, message: `Insufficient balance in ${source.name}.` };
    }

    const ref = generateReferenceCode();
    const today = getTodayIsoDate();
    const nowIso = new Date().toISOString();

    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      accountId: source.id,
      date: today,
      timestamp: nowIso,
      merchant: `Vault Contribution — ${vault.name}`,
      category: 'Transfer',
      type: 'debit',
      amount,
      status: 'Completed',
      reference: ref,
      memo: `Allocated to ${vault.name} savings vault`,
    };

    setState((prev) => ({
      ...prev,
      accounts: prev.accounts.map((acc) =>
        acc.id === source.id
          ? { ...acc, balance: Number((acc.balance - amount).toFixed(2)) }
          : acc
      ),
      vaults: prev.vaults.map((v) =>
        v.id === vaultId
          ? { ...v, currentAmount: Number((v.currentAmount + amount).toFixed(2)) }
          : v
      ),
      transactions: [tx, ...prev.transactions],
    }));

    return {
      ok: true,
      message: `Added $${amount.toFixed(2)} to ${vault.name}.`,
      reference: ref,
    };
  };

  const withdrawFromVault = (
    vaultId: string,
    toAccountId: string,
    amount: number
  ): ActionResult => {
    if (!Number.isFinite(amount) || amount <= 0) {
      return { ok: false, message: 'Enter a withdrawal amount greater than $0.00.' };
    }
    const vault = state.vaults.find((v) => v.id === vaultId);
    const dest = state.accounts.find((a) => a.id === toAccountId);
    if (!vault || !dest) {
      return { ok: false, message: 'Vault or destination account not found.' };
    }
    if (dest.isLocked) {
      return {
        ok: false,
        message: `${dest.name} is locked under Fix Deposit and cannot be accessed.`,
      };
    }
    if (amount > vault.currentAmount) {
      return { ok: false, message: `Amount exceeds current balance in ${vault.name}.` };
    }

    const ref = generateReferenceCode();
    const today = getTodayIsoDate();
    const nowIso = new Date().toISOString();

    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      accountId: dest.id,
      date: today,
      timestamp: nowIso,
      merchant: `Vault Withdrawal — ${vault.name}`,
      category: 'Transfer',
      type: 'credit',
      amount,
      status: 'Completed',
      reference: ref,
      memo: `Released from ${vault.name} savings vault`,
    };

    setState((prev) => ({
      ...prev,
      accounts: prev.accounts.map((acc) =>
        acc.id === dest.id
          ? { ...acc, balance: Number((acc.balance + amount).toFixed(2)) }
          : acc
      ),
      vaults: prev.vaults.map((v) =>
        v.id === vaultId
          ? { ...v, currentAmount: Number((v.currentAmount - amount).toFixed(2)) }
          : v
      ),
      transactions: [tx, ...prev.transactions],
    }));

    return {
      ok: true,
      message: `Withdrew $${amount.toFixed(2)} from ${vault.name} to ${dest.name}.`,
      reference: ref,
    };
  };

  const createVault = (
    vault: Omit<SavingsVault, 'id' | 'currentAmount' | 'apy'>
  ): ActionResult => {
    if (!vault.name.trim() || vault.targetAmount <= 0) {
      return { ok: false, message: 'Goal name and target amount are required.' };
    }
    const newVault: SavingsVault = {
      ...vault,
      id: `vault-${Date.now()}`,
      name: vault.name.trim(),
      currentAmount: 0,
      apy: 4.25,
    };
    setState((prev) => ({
      ...prev,
      vaults: [...prev.vaults, newVault],
    }));
    return { ok: true, message: `Created savings vault "${newVault.name}".` };
  };

  const resetDemoData = () => {
    setState(INITIAL_BANKING_STATE);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_BANKING_STATE));
    } catch {
      // Ignore storage error
    }
  };

  return (
    <BankingContext.Provider
      value={{
        state,
        session,
        loginSession,
        logoutSession,
        isDark,
        toggleTheme,
        totalNetWorth,
        executeInternalTransfer,
        sendExternalPayment,
        depositCheck,
        toggleCardFreeze,
        updateCardLimit,
        toggleCardControl,
        regenerateVirtualCardNumber,
        addBeneficiary,
        removeBeneficiary,
        addScheduledPayment,
        toggleScheduledPayment,
        deleteScheduledPayment,
        fundVault,
        withdrawFromVault,
        createVault,
        resetDemoData,
      }}
    >
      {children}
    </BankingContext.Provider>
  );
}

export function useBanking(): BankingContextValue {
  const ctx = useContext(BankingContext);
  if (!ctx) {
    throw new Error('useBanking must be used inside a BankingProvider');
  }
  return ctx;
}

export type { BankAccount, BankCard, TransactionCategory };
