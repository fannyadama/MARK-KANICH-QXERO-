export type Currency = 'EUR' | 'XOF' | 'USD';

export interface User {
  id: string;
  email: string;
  fullName: string;
  plan?: 'free' | 'pro' | 'lifetime_premium';
  licenseKeyMask?: string;
  licenseActivatedAt?: string;
  referralCode?: ReferralCode;
  createdAt: string;
}

export interface BankAccount {
  id: string;
  entityId: string;
  name: string;
  provider: 'STRIPE' | 'CINETPAY' | 'PAYSTACK' | 'MANUAL';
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
  paymentProvider?: 'STRIPE' | 'PAYSTACK' | 'CINETPAY';
  pdfUrl?: string;
  stripeCheckoutId?: string;
  paystackRef?: string;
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
  provider: 'STRIPE' | 'CINETPAY' | 'PAYSTACK';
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
  paystackSubaccountId?: string;
  paystackOnboarded?: boolean;
  bankAccounts: BankAccount[];
  transactions: Transaction[];
  invoices: Invoice[];
}

export interface MonthlyAnalyticsPoint {
  monthKey: string;
  label: string;
  revenue: number;
  projectedRevenue: number;
  expenses: number;
  netCashFlow: number;
  growthRatePct: number;
  invoiceCount: number;
  transactionCount: number;
}

export interface ProviderBreakdown {
  provider: 'STRIPE' | 'PAYSTACK' | 'CINETPAY' | 'MANUAL';
  label: string;
  volume: number;
  sharePct: number;
}

export interface CategoryBreakdown {
  category: string;
  amount: number;
  count: number;
}

export interface AnalyticsDashboardData {
  series: MonthlyAnalyticsPoint[];
  byProvider: ProviderBreakdown[];
  byCategory: CategoryBreakdown[];
  summary: {
    totalRevenue: number;
    latestMonthRevenue: number;
    previousMonthRevenue: number;
    momGrowthPct: number;
    totalExpenses: number;
    netMarginPct: number;
    collectionRatePct: number;
    averageInvoiceValue: number;
  };
}

