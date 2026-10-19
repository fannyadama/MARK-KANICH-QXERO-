import React, { useState } from 'react';
import { Entity, Currency } from '../types/qxero';
import {
  CreditCard,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Smartphone,
  Building,
  Key,
  RefreshCw,
  Sliders,
  DollarSign,
  Radio,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface StripeConnectHubProps {
  entity: Entity;
  onUpdateStripeStatus: (accountId: string, isOnboarded: boolean) => void;
}

export const StripeConnectHub: React.FC<StripeConnectHubProps> = ({
  entity,
  onUpdateStripeStatus,
}) => {
  const [isOnboardingSimulated, setIsOnboardingSimulated] = useState(false);
  const [activeTab, setActiveTab] = useState<'stripe' | 'cinetpay'>('stripe');

  // Simulated onboarding form
  const [companyName, setCompanyName] = useState(entity.name);
  const [siretNumber, setSiretNumber] = useState('849 203 118 00024');
  const [legalRepName, setLegalRepName] = useState('Adama Fanny');
  const [ibanInput, setIbanInput] = useState('FR76 3000 4012 3400 0123 4567 890');

  const handleStartOnboarding = () => {
    setIsOnboardingSimulated(true);
  };

  const handleCompleteOnboarding = (e: React.FormEvent) => {
    e.preventDefault();
    const newAccountId = entity.stripeAccountId || `acct_${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
    onUpdateStripeStatus(newAccountId, true);
    setIsOnboardingSimulated(false);

    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.6 },
    });
  };

  return (
    <div className="space-y-6">
      {/* Provider Switch Tabs */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setActiveTab('stripe')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'stripe'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          Stripe Connect Express (International & Europe)
        </button>

        <button
          onClick={() => setActiveTab('cinetpay')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'cinetpay'
              ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30'
              : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
          }`}
        >
          <Smartphone className="w-4 h-4" />
          CinetPay & Mobile Money (Afrique de l’Ouest - XOF)
        </button>
      </div>

      {activeTab === 'stripe' && (
        <div className="space-y-6">
          {/* Status Header matching ConnectStripe.tsx snippet */}
          <div className="p-6 rounded-3xl bg-zinc-900/80 border border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-400">
                  Compte Connecté (Express)
                </span>
                {entity.stripeOnboarded ? (
                  <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[11px] font-semibold border border-emerald-500/20">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    ✅ Paiements activés
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 text-[11px] font-semibold border border-amber-500/20">
                    <AlertCircle className="w-3.5 h-3.5" />
                    Onboarding requis
                  </span>
                )}
              </div>

              <h3 className="text-xl font-bold text-white">
                Passerelle Stripe Connect de {entity.name}
              </h3>
              <p className="text-xs text-zinc-400 max-w-xl">
                Permet à votre entreprise d&apos;encaisser des cartes bancaires partout dans le monde
                avec gestion automatique des transferts et prélèvement de la marge Qxero (1.5%).
              </p>
            </div>

            {/* Action button corresponding to ConnectStripe component in prompt */}
            <div>
              {entity.stripeOnboarded ? (
                <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-1">
                  <div className="text-[11px] text-zinc-400">Identifiant Stripe Express :</div>
                  <div className="font-mono text-emerald-400 font-bold text-xs">
                    {entity.stripeAccountId || 'acct_1Oxq88Kj29mZq01'}
                  </div>
                  <div className="text-[10px] text-zinc-500">KYC Validé • Virements actifs</div>
                </div>
              ) : (
                <button
                  onClick={handleStartOnboarding}
                  className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs shadow-xl shadow-indigo-600/30 transition-all active:scale-95 cursor-pointer"
                >
                  <CreditCard className="w-4 h-4" />
                  Activer les paiements (Stripe)
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Onboarding Modal simulation */}
          {isOnboardingSimulated && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
              <div className="relative w-full max-w-lg rounded-3xl bg-zinc-900 border border-zinc-700 p-6 sm:p-8 shadow-2xl space-y-6">
                <div>
                  <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider">
                    <ShieldCheck className="w-4 h-4" />
                    Simulation Stripe Express Onboarding
                  </div>
                  <h3 className="text-xl font-bold text-white mt-1">
                    Vérification d&apos;Identité & Coordonnées Bancaires
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">
                    En production, Stripe affiche un flux hébergé sécurisé pour collecter les documents
                    d&apos;identité et coordonnées de virement.
                  </p>
                </div>

                <form onSubmit={handleCompleteOnboarding} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-zinc-300 font-medium mb-1.5">Raison Sociale</label>
                    <input
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-zinc-300 font-medium mb-1.5">
                      Numéro SIRET / Registre de Commerce
                    </label>
                    <input
                      type="text"
                      required
                      value={siretNumber}
                      onChange={(e) => setSiretNumber(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white font-mono focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-zinc-300 font-medium mb-1.5">
                      Représentant Légal
                    </label>
                    <input
                      type="text"
                      required
                      value={legalRepName}
                      onChange={(e) => setLegalRepName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-zinc-300 font-medium mb-1.5">
                      IBAN pour virements de solde
                    </label>
                    <input
                      type="text"
                      required
                      value={ibanInput}
                      onChange={(e) => setIbanInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white font-mono focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsOnboardingSimulated(false)}
                      className="flex-1 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                    >
                      Valider l&apos;Onboarding Express
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Technical Architecture Specs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-2">
              <span className="text-[10px] font-mono uppercase text-indigo-400 font-bold">
                MÉCANISME DE SPLIT
              </span>
              <h5 className="text-sm font-bold text-white">Application Fee Amount</h5>
              <p className="text-xs text-zinc-400 leading-relaxed">
                <code className="text-indigo-300 font-mono">application_fee_amount: 1.5%</code> est
                directement retenu sur le compte plateforme de Qxero lors de la session Checkout.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-2">
              <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold">
                TRANSFER DATA
              </span>
              <h5 className="text-sm font-bold text-white">Destination Automatique</h5>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Le net vendeur (98.5% moins frais de traitement) est crédité instantanément au
                compte connecté sans intervention manuelle.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-2">
              <span className="text-[10px] font-mono uppercase text-amber-400 font-bold">
                WEBHOOKS SÉCURISÉS
              </span>
              <h5 className="text-sm font-bold text-white">Écoute Signature HMAC</h5>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Validation cryptographique via <code className="text-amber-300 font-mono">STRIPE_WEBHOOK_SECRET</code>{' '}
                pour mettre à jour la facture en statut <code className="text-emerald-400 font-mono">PAID</code>.
              </p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'cinetpay' && (
        <div className="p-6 rounded-3xl bg-zinc-900/80 border border-zinc-800 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
                  <Smartphone className="w-4 h-4" />
                </span>
                <h3 className="text-xl font-bold text-white">CinetPay Mobile Money Gateway</h3>
              </div>
              <p className="text-xs text-zinc-400 mt-1 max-w-xl">
                Encaissez en Francs CFA (XOF) directement depuis Wave, Orange Money, MTN Mobile
                Money et Moov Money dans toute la zone UEMOA et CEMAC.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-1">
              <div className="text-[11px] text-zinc-400">Merchant ID CinetPay :</div>
              <div className="font-mono text-amber-400 font-bold text-xs">
                {entity.cinetpayMerchantId || 'CP_M_99824_CI'}
              </div>
              <div className="text-[10px] text-zinc-500">Split API Activée • Devise : XOF</div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800">
              <div className="text-sm font-bold text-cyan-400">Wave CI / SN</div>
              <div className="text-[11px] text-zinc-400 mt-1">Frais 1% fixes</div>
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full mt-2 inline-block">
                Actif
              </span>
            </div>
            <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800">
              <div className="text-sm font-bold text-orange-400">Orange Money</div>
              <div className="text-[11px] text-zinc-400 mt-1">Paiement QR & OTP</div>
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full mt-2 inline-block">
                Actif
              </span>
            </div>
            <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800">
              <div className="text-sm font-bold text-yellow-400">MTN MoMo</div>
              <div className="text-[11px] text-zinc-400 mt-1">Push USSD</div>
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full mt-2 inline-block">
                Actif
              </span>
            </div>
            <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800">
              <div className="text-sm font-bold text-blue-400">Moov Money</div>
              <div className="text-[11px] text-zinc-400 mt-1">Web & API</div>
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full mt-2 inline-block">
                Actif
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
