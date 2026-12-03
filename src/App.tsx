/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { initialEntities, initialUser } from './data/mockData';
import { Currency, Entity, Invoice, Transaction } from './types/qxero';
import { QxeroLogo } from './components/QxeroLogo';
import { LiveCashFlow } from './components/LiveCashFlow';
import { SwipeToReconcile } from './components/SwipeToReconcile';
import { InvoicesAndSplitPayments } from './components/InvoicesAndSplitPayments';
import { StripeConnectHub } from './components/StripeConnectHub';
import { TestStripeScriptRunner } from './components/TestStripeScriptRunner';
import { ReferralProgram } from './components/ReferralProgram';
import { ArchitectureDocsModal } from './components/ArchitectureDocsModal';
import { CashFlowChart } from './components/CashFlowChart';
import { AccountingExportModal } from './components/AccountingExportModal';
import { CompanySettingsModal } from './components/CompanySettingsModal';
import { ProductionChecklistModal } from './components/ProductionChecklistModal';
import { RevenueGrowthDashboard } from './components/RevenueGrowthDashboard';
import { LicenseActivation } from './components/LicenseActivation';
import {
  Wallet,
  Cpu,
  FileText,
  CreditCard,
  Terminal,
  Gift,
  Building2,
  FolderCode,
  Globe,
  Bell,
  Search,
  ChevronDown,
  Sparkles,
  Rocket,
  FileSpreadsheet,
  Settings,
  BarChart3,
  KeyRound,
  Crown,
} from 'lucide-react';

type Tab = 'cashflow' | 'analytics' | 'reconcile' | 'invoices' | 'stripe' | 'terminal' | 'referral' | 'license';

export default function App() {
  const [entities, setEntities] = useState<Entity[]>(initialEntities);
  const [selectedEntityId, setSelectedEntityId] = useState<string>(initialEntities[0].id);
  const [user, setUser] = useState(initialUser);
  const [displayCurrency, setDisplayCurrency] = useState<Currency>('EUR');
  const [activeTab, setActiveTab] = useState<Tab>('cashflow');
  const [showDocsModal, setShowDocsModal] = useState<boolean>(false);
  const [showProductionModal, setShowProductionModal] = useState<boolean>(false);
  const [showAccountingModal, setShowAccountingModal] = useState<boolean>(false);
  const [showSettingsModal, setShowSettingsModal] = useState<boolean>(false);

  const activeEntity = entities.find((e) => e.id === selectedEntityId) || entities[0];

  useEffect(() => {
    let active = true;
    fetch(`/api/license-status?email=${encodeURIComponent(user.email)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.activated) return;
        setUser((prev) => ({
          ...prev,
          plan: data.plan || 'lifetime_premium',
          licenseKeyMask: data.licenseKeyMask || prev.licenseKeyMask,
          licenseActivatedAt: data.activatedAt || prev.licenseActivatedAt,
        }));
      })
      .catch(() => {
        // Ignore if status check fails during startup
      });
    return () => {
      active = false;
    };
  }, [user.email]);

  const handleSaveSettings = (updated: Partial<Entity>) => {
    setEntities((prev) =>
      prev.map((e) => (e.id === activeEntity.id ? { ...e, ...updated } : e))
    );
  };

  // Handler: simulate cash inflow (e.g. from customer payment or simulation button)
  const handleSimulateInflow = (amount: number, description: string) => {
    setEntities((prev) =>
      prev.map((ent) => {
        if (ent.id !== activeEntity.id) return ent;

        const updatedBankAccounts = ent.bankAccounts.map((acc, index) => {
          // Add to first available account (Stripe or Cinetpay)
          if (index === 0) {
            return { ...acc, balance: acc.balance + amount };
          }
          return acc;
        });

        const newTx: Transaction = {
          id: `tx_${Date.now()}`,
          entityId: ent.id,
          amount,
          description,
          category: 'Encaissement Client',
          aiConfidence: 0.99,
          status: 'RECONCILED',
          date: new Date().toISOString(),
          merchant: 'Stripe Connect Split Payment',
        };

        return {
          ...ent,
          bankAccounts: updatedBankAccounts,
          transactions: [newTx, ...ent.transactions],
        };
      })
    );
  };

  // Handler: Update transaction status (Reconciled / Rejected)
  const handleUpdateTransaction = (txId: string, status: 'RECONCILED' | 'REJECTED') => {
    setEntities((prev) =>
      prev.map((ent) => {
        if (ent.id !== activeEntity.id) return ent;
        return {
          ...ent,
          transactions: ent.transactions.map((tx) =>
            tx.id === txId ? { ...tx, status } : tx
          ),
        };
      })
    );
  };

  // Handler: Batch auto-reconcile transactions with AI confidence >= 0.9
  const handleAutoReconcileAllHighConfidence = () => {
    setEntities((prev) =>
      prev.map((ent) => {
        if (ent.id !== activeEntity.id) return ent;
        return {
          ...ent,
          transactions: ent.transactions.map((tx) =>
            (tx.aiConfidence || 0) >= 0.9 ? { ...tx, status: 'RECONCILED' } : tx
          ),
        };
      })
    );
  };

  // Handler: Invoice paid via Stripe Connect / Paystack / CinetPay split payment
  const handleInvoicePaid = (
    invoiceId: string,
    qzeroFee: number,
    netAmount: number,
    provider: 'STRIPE' | 'PAYSTACK' | 'CINETPAY' = 'STRIPE'
  ) => {
    setEntities((prev) =>
      prev.map((ent) => {
        if (ent.id !== activeEntity.id) return ent;

        // 1. Mark invoice as PAID with provider metadata
        const updatedInvoices = ent.invoices.map((inv) =>
          inv.id === invoiceId
            ? {
                ...inv,
                status: 'PAID' as const,
                paymentProvider: provider,
                paidAt: new Date().toISOString(),
                paystackRef:
                  provider === 'PAYSTACK'
                    ? inv.paystackRef || `psk_${Math.random().toString(36).substring(2, 10)}`
                    : inv.paystackRef,
              }
            : inv
        );

        // 2. Credit matching provider bank account (or fallback to primary account)
        const matchingIdx = ent.bankAccounts.findIndex((acc) => acc.provider === provider);
        const targetAccountIdx = matchingIdx >= 0 ? matchingIdx : 0;

        const updatedBankAccounts = ent.bankAccounts.map((acc, index) => {
          if (index === targetAccountIdx) {
            return { ...acc, balance: acc.balance + netAmount };
          }
          return acc;
        });

        const providerLabel =
          provider === 'PAYSTACK'
            ? 'Paystack Mobile Money Split'
            : provider === 'CINETPAY'
            ? 'CinetPay Mobile Money'
            : 'Stripe Connect';

        // 3. Log transaction
        const targetInv = ent.invoices.find((i) => i.id === invoiceId);
        const newTx: Transaction = {
          id: `tx_payout_${Date.now()}`,
          entityId: ent.id,
          amount: netAmount,
          description: `Paiement reçu Facture ${targetInv?.invoiceNumber || invoiceId} (${providerLabel} - Net après split 1.5%: ${qzeroFee.toFixed(2)})`,
          category: 'Ventes & Prestations',
          aiConfidence: 0.99,
          status: 'RECONCILED',
          date: new Date().toISOString(),
          merchant: providerLabel,
        };

        return {
          ...ent,
          invoices: updatedInvoices,
          bankAccounts: updatedBankAccounts,
          transactions: [newTx, ...ent.transactions],
        };
      })
    );
  };

  // Handler: Create a new invoice
  const handleCreateInvoice = (invoiceData: Partial<Invoice>) => {
    const fullInvoice: Invoice = {
      id: `inv_${Date.now()}`,
      invoiceNumber: invoiceData.invoiceNumber || `INV-${Date.now().toString().slice(-4)}`,
      entityId: activeEntity.id,
      clientName: invoiceData.clientName || 'Nouveau Client',
      clientEmail: invoiceData.clientEmail || 'client@email.com',
      totalAmount: invoiceData.totalAmount || 1000,
      currency: activeEntity.currency,
      status: 'PENDING',
      stripeCheckoutId: `cs_test_${Math.random().toString(36).substring(2, 12)}`,
      createdAt: new Date().toISOString(),
      dueDate: new Date(Date.now() + 15 * 86400000).toISOString(),
      items: invoiceData.items || [{ description: 'Prestation', quantity: 1, unitPrice: 1000 }],
    };

    setEntities((prev) =>
      prev.map((ent) =>
        ent.id === activeEntity.id
          ? { ...ent, invoices: [fullInvoice, ...ent.invoices] }
          : ent
      )
    );
  };

  // Handler: Update Stripe Express status
  const handleUpdateStripeStatus = (accountId: string, isOnboarded: boolean) => {
    setEntities((prev) =>
      prev.map((ent) =>
        ent.id === activeEntity.id
          ? { ...ent, stripeAccountId: accountId, stripeOnboarded: isOnboarded }
          : ent
      )
    );
  };

  // Handler: Update Paystack Subaccount status
  const handleUpdatePaystackStatus = (subaccountId: string, isOnboarded: boolean) => {
    setEntities((prev) =>
      prev.map((ent) =>
        ent.id === activeEntity.id
          ? { ...ent, paystackSubaccountId: subaccountId, paystackOnboarded: isOnboarded }
          : ent
      )
    );
  };

  // Handler: Update user referral code
  const handleUpdateReferralCode = (newCode: string) => {
    setUser((prev) => ({
      ...prev,
      referralCode: {
        id: prev.referralCode?.id || `ref_${Date.now()}`,
        userId: prev.id,
        code: newCode,
        conversions: prev.referralCode?.conversions || 0,
        bonusEarned: prev.referralCode?.bonusEarned || 0,
      },
    }));
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans">
      {/* Top Global Navigation Bar */}
      <header className="sticky top-0 z-40 bg-zinc-950/80 backdrop-blur-xl border-b border-zinc-800/80 px-4 lg:px-8 py-3.5 transition-all">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Logo & Entity Selector */}
          <div className="flex items-center justify-between md:justify-start gap-5">
            <QxeroLogo size="md" />

            <div className="h-6 w-px bg-zinc-800 hidden sm:block" />

            {/* Entity Switcher */}
            <div className="relative">
              <select
                value={selectedEntityId}
                onChange={(e) => setSelectedEntityId(e.target.value)}
                className="appearance-none bg-zinc-900/90 hover:bg-zinc-800/90 border border-zinc-800 rounded-xl px-3.5 py-1.5 pr-8 text-xs font-semibold text-zinc-200 focus:outline-none focus:border-indigo-500 cursor-pointer transition-colors"
              >
                {entities.map((e) => (
                  <option key={e.id} value={e.id} className="bg-zinc-900 text-white">
                    {e.name} ({e.country})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-zinc-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Currency Switcher & Quick Navigation Shortcuts */}
          <div className="flex items-center justify-between md:justify-end gap-3">
            {/* Multi-Currency Toggle (EUR, XOF, USD) */}
            <div className="flex items-center bg-zinc-900 p-1 rounded-xl border border-zinc-800">
              {(['EUR', 'XOF', 'USD'] as Currency[]).map((curr) => (
                <button
                  key={curr}
                  onClick={() => setDisplayCurrency(curr)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                    displayCurrency === curr
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {curr}
                </button>
              ))}
            </div>

            {/* Production 4-Steps Checklist Button */}
            <button
              onClick={() => setShowProductionModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600/20 to-teal-600/20 hover:from-emerald-600/30 hover:to-teal-600/30 border border-emerald-500/40 text-xs text-emerald-300 font-semibold transition-all cursor-pointer shadow-sm"
              title="Les 4 étapes pour passer en Production réelle"
            >
              <Rocket className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">Passer en</span> Prod
            </button>

            {/* Export Comptable FEC Button */}
            <button
              onClick={() => setShowAccountingModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-300 font-medium transition-colors cursor-pointer"
              title="Exporter les écritures comptables (FEC / CSV)"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden sm:inline">Export</span> FEC
            </button>

            {/* Company Settings Button */}
            <button
              onClick={() => setShowSettingsModal(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-300 hover:text-white transition-colors cursor-pointer"
              title="Paramètres de l'entreprise & Clés API"
            >
              <Settings className="w-3.5 h-3.5 text-zinc-400" />
            </button>

            {/* Monorepo Architecture Docs Button */}
            <button
              onClick={() => setShowDocsModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-300 font-medium transition-colors cursor-pointer"
              title="Voir l'architecture monorepo qxero/"
            >
              <FolderCode className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden lg:inline">Monorepo</span>
            </button>

            {/* License Plan Pill */}
            <button
              onClick={() => setActiveTab('license')}
              className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                user.plan === 'lifetime_premium'
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                  : 'bg-zinc-900 hover:bg-zinc-800 border-zinc-800 text-zinc-300'
              }`}
              title="Gérer la licence Payhip & Make.com"
            >
              <Crown className="w-3.5 h-3.5 text-amber-400" />
              <span>{user.plan === 'lifetime_premium' ? 'Lifetime Pro' : 'Activer Licence'}</span>
            </button>

            {/* User Profile avatar */}
            <div className="flex items-center gap-2 pl-2 border-l border-zinc-800">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-emerald-400 p-0.5">
                <div className="w-full h-full rounded-full bg-zinc-950 flex items-center justify-center text-xs font-bold text-white">
                  AF
                </div>
              </div>
              <div className="hidden lg:block text-left">
                <div className="text-xs font-bold text-white leading-none">{user.fullName}</div>
                <div className="text-[10px] text-zinc-400 font-mono mt-0.5">
                  {user.plan === 'lifetime_premium' ? 'Lifetime Premium' : 'Admin & Fondateur'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Tabs Navigation */}
      <div className="border-b border-zinc-800/80 bg-zinc-950/40 px-4 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center gap-1 overflow-x-auto py-2 scrollbar-none">
          {[
            { id: 'cashflow', label: 'Cash Flow Live', icon: Wallet },
            { id: 'analytics', label: 'Analytics & Revenus', icon: BarChart3 },
            { id: 'reconcile', label: 'Réconciliation IA (Swipe)', icon: Cpu },
            { id: 'invoices', label: 'Facturation & Split 1.5%', icon: FileText },
            { id: 'stripe', label: 'Stripe, Paystack & CinetPay', icon: CreditCard },
            { id: 'terminal', label: 'Test CLI (scripts/)', icon: Terminal },
            { id: 'referral', label: 'Programme Parrainage', icon: Gift },
            { id: 'license', label: 'Licence & Payhip', icon: KeyRound },
          ].map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id as Tab)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-zinc-800 text-white shadow-inner border border-zinc-700/60'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60'
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${
                    isActive ? 'text-emerald-400' : 'text-zinc-500'
                  }`}
                />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main App Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        {/* Brand Banner: Official Mark Kanich Logo Display in its Entirety */}
        <div className="relative overflow-hidden rounded-3xl bg-zinc-900/90 border border-zinc-800 p-6 sm:p-7 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white shadow-2xl p-1 shrink-0 border border-zinc-300 flex items-center justify-center">
              <img
                src="/logo.jpg"
                alt="Logo officiel Mark Kanich en intégralité"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-bold mb-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                PLATEFORME OFFICIELLE
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white">
                MARK KANICH QXERO FINANCIAL OS PRO
              </h2>
              <p className="text-xs text-zinc-400 max-w-xl mt-1 leading-relaxed">
                Système financier d&apos;exploitation professionnel multi-devises (EUR, XOF, USD) avec passerelles Stripe Connect Split Payments, Paystack &amp; CinetPay Mobile Money, analytique tRPC et réconciliation IA.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="/logo.jpg"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold transition-colors border border-zinc-700/60"
            >
              Afficher Plein Écran
            </a>
            <a
              href="/logo.jpg"
              download="mark_kanich_logo.jpg"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors shadow-lg shadow-emerald-950/40"
            >
              Télécharger Logo
            </a>
          </div>
        </div>

        {/* Active Tab View */}
        {activeTab === 'cashflow' && (
          <div className="space-y-8">
            <LiveCashFlow
              entity={activeEntity}
              displayCurrency={displayCurrency}
              onSimulateInflow={handleSimulateInflow}
            />
            <CashFlowChart currentCurrency={displayCurrency} />
          </div>
        )}

        {activeTab === 'analytics' && (
          <RevenueGrowthDashboard
            entity={activeEntity}
            displayCurrency={displayCurrency}
          />
        )}

        {activeTab === 'reconcile' && (
          <SwipeToReconcile
            transactions={activeEntity.transactions}
            entityCurrency={activeEntity.currency}
            displayCurrency={displayCurrency}
            onUpdateTransaction={handleUpdateTransaction}
            onAutoReconcileAllHighConfidence={handleAutoReconcileAllHighConfidence}
          />
        )}

        {activeTab === 'invoices' && (
          <InvoicesAndSplitPayments
            entity={activeEntity}
            displayCurrency={displayCurrency}
            onInvoicePaid={handleInvoicePaid}
            onCreateInvoice={handleCreateInvoice}
          />
        )}

        {activeTab === 'stripe' && (
          <StripeConnectHub
            entity={activeEntity}
            onUpdateStripeStatus={handleUpdateStripeStatus}
            onUpdatePaystackStatus={handleUpdatePaystackStatus}
          />
        )}

        {activeTab === 'terminal' && (
          <TestStripeScriptRunner
            currentCurrency={displayCurrency}
            onOpenTestPaymentModal={() => setActiveTab('invoices')}
          />
        )}

        {activeTab === 'referral' && (
          <ReferralProgram
            user={user}
            displayCurrency={displayCurrency}
            onUpdateReferralCode={handleUpdateReferralCode}
          />
        )}

        {activeTab === 'license' && (
          <LicenseActivation
            userEmail={user.email}
            userName={user.fullName}
            currentPlan={user.plan}
            licenseKeyMask={user.licenseKeyMask}
            activatedAt={user.licenseActivatedAt}
            onActivated={({ plan, licenseKeyMask, activatedAt }) => {
              setUser((prev) => ({
                ...prev,
                plan,
                licenseKeyMask,
                licenseActivatedAt: activatedAt,
              }));
            }}
          />
        )}
      </main>

      {/* Footer with Qxero branding & system specs */}
      <footer className="border-t border-zinc-800/80 bg-zinc-950 py-6 px-4 lg:px-8 mt-auto text-xs text-zinc-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <QxeroLogo size="sm" showBadge={false} />
            <span className="text-zinc-600">|</span>
            <span>MARK KANICH QXERO FINANCIAL OS PRO &bull; Système financier d&apos;entreprise multi-devises</span>
          </div>

          <div className="flex items-center gap-4 text-[11px] font-mono">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Stripe Connect API v2023-10-16
            </span>
            <span>•</span>
            <span className="text-indigo-400">Prisma Postgres DB</span>
            <span>•</span>
            <span>tRPC v10</span>
          </div>
        </div>
      </footer>

      {/* Architecture & Code Monorepo Modal */}
      <ArchitectureDocsModal
        isOpen={showDocsModal}
        onClose={() => setShowDocsModal(false)}
      />

      {/* Production Deployment 4-Steps Checklist Modal */}
      <ProductionChecklistModal
        isOpen={showProductionModal}
        onClose={() => setShowProductionModal(false)}
      />

      {/* Accounting Export Modal (FEC / CSV) */}
      <AccountingExportModal
        entity={activeEntity}
        isOpen={showAccountingModal}
        onClose={() => setShowAccountingModal(false)}
      />

      {/* Company Legal Settings & Production API Keys Modal */}
      <CompanySettingsModal
        entity={activeEntity}
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        onSaveSettings={handleSaveSettings}
      />
    </div>
  );
}
