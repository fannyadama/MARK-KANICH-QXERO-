export type Currency = 'EUR' | 'XOF' | 'USD';

export interface User {
  id: string;
  email: string;
  fullName: string;
  referralCode?: ReferralCode;
  createdAt: string;
}

export interface BankAccount {
  id: string;
  entityId: string;
  name: string;
  provider: 'STRIPE' | 'CINETPAY' | 'MANUAL';
  accountNumberMask: string;
  balance: number;
}

export interface Transaction {
  id: string;
  entityId: string;
  amount: number;
  description: string;
  category?: string;
  aiConfidence?: number; // 0.0 to 1.0
  status: 'PENDING' | 'RECONCILED' | 'REJECTED';
  date: string;
  merchant?: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  entityId: string;
  clientName: string;
  clientEmail: string;
  totalAmount: number;
  currency: Currency;
  status: 'DRAFT' | 'PENDING' | 'PAID' | 'OVERDUE';
  pdfUrl?: string;
  stripeCheckoutId?: string;
  createdAt: string;
  dueDate: string;
  paidAt?: string;
  items: {
    description: string;
    quantity: number;
    unitPrice: number;
  }[];
}

export interface PaymentIntent {
  id: string;
  invoiceId?: string;
  entityId: string;
  amount: number;
  currency: Currency;
  provider: 'STRIPE' | 'CINETPAY';
  providerFee: number;
  qzeroFee: number; // 1.5%
  netAmount: number;
  status: 'PENDING' | 'SUCCEEDED' | 'FAILED';
  createdAt: string;
}

export interface ReferralCode {
  id: string;
  userId: string;
  code: string;
  conversions: number;
  bonusEarned: number;
}

export interface Entity {
  id: string;
  userId: string;
  name: string;
  type: 'COMPANY' | 'FREELANCE' | 'STARTUP';
  currency: Currency;
  country: string;
  logoUrl?: string;
  stripeAccountId?: string;
  stripeOnboarded: boolean;
  cinetpayMerchantId?: string;
  bankAccounts: BankAccount[];
  transactions: Transaction[];
  invoices: Invoice[];
}
