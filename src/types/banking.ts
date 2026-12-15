export type AccountType = 'Checking' | 'High-Yield Savings' | 'Joint Checking';

export interface BankAccount {
  id: string;
  name: string;
  type: AccountType;
  accountNumberFull: string;
  accountMask: string;
  routingNumber: string;
  balance: number;
  apy: number;
  status: 'Active' | 'Restricted';
  isLocked?: boolean;
  lockReason?: string;
  openedDate: string;
}

export type TransactionCategory =
  | 'Income'
  | 'Housing'
  | 'Dining'
  | 'Utilities'
  | 'Travel'
  | 'Groceries'
  | 'Transfer'
  | 'Software'
  | 'Retail';

export interface Transaction {
  id: string;
  accountId: string;
  date: string; // YYYY-MM-DD
  timestamp: string; // ISO string for sorting
  merchant: string;
  category: TransactionCategory;
  type: 'credit' | 'debit';
  amount: number;
  status: 'Completed' | 'Pending';
  reference: string;
  memo: string;
  cardId?: string;
}

export interface CardControls {
  onlinePayments: boolean;
  internationalSpend: boolean;
  atmWithdrawals: boolean;
  contactless: boolean;
}

export interface BankCard {
  id: string;
  accountId: string;
  label: string;
  tier: 'Physical Metal Debit' | 'Virtual Reserve';
  network: 'Visa' | 'Mastercard';
  last4: string;
  fullNumber: string;
  expiry: string;
  cvv: string;
  cardholderName: string;
  status: 'Active' | 'Frozen';
  monthlyLimit: number;
  spentThisMonth: number;
  controls: CardControls;
}

export interface Beneficiary {
  id: string;
  name: string;
  bankName: string;
  routingNumber: string;
  accountMask: string;
  accountType: 'Checking' | 'Savings';
  email: string;
}

export interface ScheduledPayment {
  id: string;
  fromAccountId: string;
  recipientName: string;
  category: TransactionCategory;
  amount: number;
  frequency: 'Monthly' | 'Bi-weekly' | 'Weekly';
  nextRunDate: string;
  status: 'Active' | 'Paused';
}

export interface SavingsVault {
  id: string;
  name: string;
  linkedAccountId: string;
  currentAmount: number;
  targetAmount: number;
  targetDate: string;
  apy: number;
}

export type ActiveNavView =
  | 'overview'
  | 'accounts'
  | 'transfers'
  | 'cards'
  | 'transactions'
  | 'vaults';

export interface BankingState {
  clientName: string;
  clientEmail: string;
  clientTier: string;
  accounts: BankAccount[];
  transactions: Transaction[];
  cards: BankCard[];
  beneficiaries: Beneficiary[];
  scheduledPayments: ScheduledPayment[];
  vaults: SavingsVault[];
}
