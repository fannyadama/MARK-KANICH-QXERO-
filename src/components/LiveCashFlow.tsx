import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Entity, Currency } from '../types/qxero';
import { formatCurrency, convertAmount } from '../lib/currencies';
import {
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  CreditCard,
  Smartphone,
  Building2,
  RefreshCw,
  Plus,
  Sparkles,
  Zap,
} from 'lucide-react';

interface LiveCashFlowProps {
  entity: Entity;
  displayCurrency: Currency;
  onSimulateInflow: (amount: number, description: string) => void;
}

export const LiveCashFlow: React.FC<LiveCashFlowProps> = ({
  entity,
  displayCurrency,
  onSimulateInflow,
}) => {
  const [pulseAnimation, setPulseAnimation] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [isSimulating, setIsSimulating] = useState(false);

  // Calculate total balance converted to current display currency
  const totalBalance = entity.bankAccounts.reduce((acc, account) => {
    // account balance is stored in entity currency
    const inDisplay = convertAmount(account.balance, entity.currency, displayCurrency);
    return acc + inDisplay;
  }, 0);

  // Periodic heartbeat simulation to show live connection
  useEffect(() => {
    const timer = setInterval(() => {
      setLastUpdated(new Date());
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  const handleQuickAddFunds = (amount: number, label: string) => {
    setIsSimulating(true);
    setPulseAnimation(true);
    setTimeout(() => {
      onSimulateInflow(amount, label);
      setIsSimulating(false);
      setTimeout(() => setPulseAnimation(false), 800);
    }, 500);
  };

  return (
    <div className="space-y-6">
      {/* Primary Card matching the user's LiveCashFlow design */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl bg-zinc-900/90 backdrop-blur-xl p-6 sm:p-8 text-white border border-zinc-800 shadow-2xl transition-all duration-300 hover:border-zinc-700/80"
      >
        {/* Glow ambient effect */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-16 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-start md:justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white shadow-xl shadow-black/40 border border-zinc-300 p-1 shrink-0 flex items-center justify-center">
              <img
                src="/logo.jpg"
                alt="Logo officiel Mark Kanich"
                className="w-full h-full object-contain"
              />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-zinc-400 text-sm font-medium tracking-wide">
                  Trésorerie consolidée en temps réel
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300 font-mono">
                  {entity.name}
                </span>
              </div>

            <motion.h2
              key={`${totalBalance}-${displayCurrency}`}
              initial={{ scale: 0.98, opacity: 0.8 }}
              animate={{ scale: 1, opacity: 1 }}
              className={`text-4xl sm:text-5xl lg:text-6xl font-black mt-2 tracking-tight transition-colors duration-500 ${
                pulseAnimation ? 'text-emerald-400' : 'text-white'
              }`}
            >
              {formatCurrency(totalBalance, displayCurrency)}
            </motion.h2>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs">
              <div className="flex items-center gap-2 text-emerald-400 font-medium bg-emerald-950/40 border border-emerald-800/40 px-3 py-1.5 rounded-full">
                <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Live • Connecté (WebSocket tRPC)</span>
              </div>
              <span className="text-zinc-500">
                Dernière synchro à {lastUpdated.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            </div>
          </div>
        </div>

          {/* Quick Simulation Actions */}
          <div className="flex flex-col sm:flex-row md:flex-col items-start md:items-end gap-2.5">
            <span className="text-xs text-zinc-400 font-medium flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              Simuler un flux entrant :
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                disabled={isSimulating}
                onClick={() =>
                  handleQuickAddFunds(
                    displayCurrency === 'XOF' ? 500000 : 750,
                    'Virement Client Facture #INV-004'
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800/80 hover:bg-zinc-700/80 border border-zinc-700/60 text-xs text-zinc-200 transition-all active:scale-95 disabled:opacity-50"
              >
                <Plus className="w-3.5 h-3.5 text-emerald-400" />
                +{displayCurrency === 'XOF' ? '500k FCFA' : '750 €'}
              </button>
              <button
                disabled={isSimulating}
                onClick={() =>
                  handleQuickAddFunds(
                    displayCurrency === 'XOF' ? 1200000 : 1800,
                    'Encaissement Stripe Connect Checkout'
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-900/40 hover:bg-indigo-900/60 border border-indigo-700/40 text-xs text-indigo-200 transition-all active:scale-95 disabled:opacity-50"
              >
                <Zap className="w-3.5 h-3.5 text-indigo-400" />
                +{displayCurrency === 'XOF' ? '1.2M FCFA' : '1 800 €'}
              </button>
            </div>
          </div>
        </div>

        {/* Breakdown by Provider (Stripe, CinetPay, Bank) */}
        <div className="mt-8 pt-6 border-t border-zinc-800/80 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {entity.bankAccounts.map((account) => {
            const accConverted = convertAmount(account.balance, entity.currency, displayCurrency);
            const isStripe = account.provider === 'STRIPE';
            const isPaystack = account.provider === 'PAYSTACK';
            const isCinetPay = account.provider === 'CINETPAY';

            return (
              <div
                key={account.id}
                className="p-4 rounded-2xl bg-zinc-950/60 border border-zinc-800/60 hover:border-zinc-700/60 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                        isStripe
                          ? 'bg-indigo-500/20 text-indigo-400'
                          : isPaystack
                          ? 'bg-cyan-500/20 text-cyan-400'
                          : isCinetPay
                          ? 'bg-amber-500/20 text-amber-400'
                          : 'bg-emerald-500/20 text-emerald-400'
                      }`}
                    >
                      {isStripe || isPaystack ? (
                        <CreditCard className="w-4 h-4" />
                      ) : isCinetPay ? (
                        <Smartphone className="w-4 h-4" />
                      ) : (
                        <Building2 className="w-4 h-4" />
                      )}
                    </div>
                    <span className="text-xs font-semibold text-zinc-300 truncate max-w-[140px]">
                      {account.name}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-zinc-500">
                    {account.accountNumberMask}
                  </span>
                </div>
                <div className="mt-3">
                  <p className="text-lg font-bold text-white tracking-tight">
                    {formatCurrency(accConverted, displayCurrency)}
                  </p>
                  <p className="text-[10px] text-zinc-400 uppercase font-mono mt-0.5">
                    {account.provider === 'STRIPE'
                      ? 'Stripe Connect (Disponible)'
                      : account.provider === 'PAYSTACK'
                      ? 'Paystack Split (Disponible)'
                      : account.provider === 'CINETPAY'
                      ? 'Mobile Money (Wave/Orange/MTN)'
                      : 'Compte Bancaire'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* KPI Cards: Inflows, Burn, Runway */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-zinc-900/60 border border-zinc-800/80 p-5">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-medium">Revenus encaissés (30j)</span>
            <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-bold text-white mt-2">
            {formatCurrency(convertAmount(12840, 'EUR', displayCurrency), displayCurrency)}
          </p>
          <span className="text-[11px] text-emerald-400 font-medium flex items-center gap-1 mt-1">
            +18.4% vs mois précédent
          </span>
        </div>

        <div className="rounded-2xl bg-zinc-900/60 border border-zinc-800/80 p-5">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-medium">Dépenses opérationnelles (30j)</span>
            <span className="p-1.5 rounded-lg bg-red-500/10 text-red-400">
              <ArrowDownRight className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-bold text-white mt-2">
            {formatCurrency(convertAmount(3480, 'EUR', displayCurrency), displayCurrency)}
          </p>
          <span className="text-[11px] text-zinc-400 font-medium flex items-center gap-1 mt-1">
            Burn maîtrisé (marge nette ~73%)
          </span>
        </div>

        <div className="rounded-2xl bg-zinc-900/60 border border-zinc-800/80 p-5">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-medium">Commission Qxero générée</span>
            <span className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
              <Zap className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-bold text-indigo-300 mt-2">
            {formatCurrency(convertAmount(192.60, 'EUR', displayCurrency), displayCurrency)}
          </p>
          <span className="text-[11px] text-zinc-400 font-medium flex items-center gap-1 mt-1">
            1.5% take rate automatique
          </span>
        </div>
      </div>
    </div>
  );
};
