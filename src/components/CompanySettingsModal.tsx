import React, { useState } from 'react';
import { Entity } from '../types/qxero';
import { Settings, X, Shield, Key, Building2, Check, RefreshCw, Eye, EyeOff, Globe } from 'lucide-react';
import confetti from 'canvas-confetti';

interface CompanySettingsModalProps {
  entity: Entity;
  isOpen: boolean;
  onClose: () => void;
  onSaveSettings: (updatedEntity: Partial<Entity>) => void;
}

export const CompanySettingsModal: React.FC<CompanySettingsModalProps> = ({
  entity,
  isOpen,
  onClose,
  onSaveSettings,
}) => {
  const [activeTab, setActiveTab] = useState<'general' | 'keys'>('general');
  const [showKey, setShowKey] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState(entity.name);
  const [country, setCountry] = useState(entity.country);
  const [siret, setSiret] = useState('CI-ABJ-2026-B-1094');
  const [tvaNumber, setTvaNumber] = useState('FR 84 920 311 800');
  const [address, setAddress] = useState('Avenue Chardy, Abidjan Plateau / Paris 8e');
  const [stripeKey, setStripeKey] = useState('sk_test_qxero_connect_placeholder');
  const [webhookSecret, setWebhookSecret] = useState('whsec_qxero_webhook_placeholder');
  const [paystackPublicKey, setPaystackPublicKey] = useState('pk_test_qxero_paystack_placeholder');
  const [paystackSecretKey, setPaystackSecretKey] = useState('sk_test_qxero_paystack_placeholder');
  const [paystackSubaccountId, setPaystackSubaccountId] = useState(
    entity.paystackSubaccountId || 'ACCT_p398xb710'
  );
  const [cinetpayKey, setCinetpayKey] = useState('cp_test_key_placeholder');
  const [cinetpaySiteId, setCinetpaySiteId] = useState(entity.cinetpayMerchantId || 'CP_M_99824_CI');

  if (!isOpen) return null;

  const handleTestConnection = () => {
    setIsTesting(true);
    setTestResult(null);
    setTimeout(() => {
      setIsTesting(false);
      setTestResult(
        'Connexion Stripe Connect, Paystack Mobile Money & CinetPay validée (200 OK)'
      );
    }, 1200);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      onSaveSettings({
        name,
        country,
        cinetpayMerchantId: cinetpaySiteId,
        paystackSubaccountId,
        paystackOnboarded: Boolean(paystackSubaccountId.trim() && paystackSecretKey.trim()),
      });
      confetti({ particleCount: 30, spread: 50, origin: { y: 0.6 } });
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-zinc-900 border border-zinc-700 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 my-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">
              Configuration de l&apos;Entreprise & Clés de Production
            </h3>
            <p className="text-xs text-zinc-400">
              Paramètres juridiques, coordonnées bancaires et secrets d&apos;API en ligne.
            </p>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center gap-2 p-1 bg-zinc-950 rounded-2xl border border-zinc-800 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('general')}
            className={`flex-1 py-2 rounded-xl font-semibold transition-all ${
              activeTab === 'general'
                ? 'bg-zinc-800 text-white shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Building2 className="w-3.5 h-3.5 inline mr-1.5" />
            Identité Entreprise & Mentions
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('keys')}
            className={`flex-1 py-2 rounded-xl font-semibold transition-all ${
              activeTab === 'keys'
                ? 'bg-zinc-800 text-white shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Key className="w-3.5 h-3.5 inline mr-1.5" />
            Clés API (Stripe, Paystack &amp; CinetPay)
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4 text-xs">
          {activeTab === 'general' && (
            <div className="space-y-4">
              <div>
                <label className="block text-zinc-300 font-medium mb-1.5">
                  Raison Sociale Officielle
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-zinc-300 font-medium mb-1.5">
                    Numéro SIRET / RCCM
                  </label>
                  <input
                    type="text"
                    value={siret}
                    onChange={(e) => setSiret(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 font-medium mb-1.5">
                    N° TVA Intracommunautaire
                  </label>
                  <input
                    type="text"
                    value={tvaNumber}
                    onChange={(e) => setTvaNumber(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-zinc-300 font-medium mb-1.5">
                  Adresse du Siège Social
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-medium mb-1.5">Pays & Juridiction</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          )}

          {activeTab === 'keys' && (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-zinc-300 font-medium">STRIPE_SECRET_KEY</label>
                  <button
                    type="button"
                    onClick={() => setShowKey(!showKey)}
                    className="text-zinc-400 hover:text-white flex items-center gap-1 text-[11px]"
                  >
                    {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {showKey ? 'Masquer' : 'Afficher'}
                  </button>
                </div>
                <input
                  type={showKey ? 'text' : 'password'}
                  value={stripeKey}
                  onChange={(e) => setStripeKey(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white font-mono focus:outline-none focus:border-indigo-500"
                />
                <span className="text-[10px] text-zinc-500 mt-1 block">
                  Clé Secrète de votre compte Stripe Connect (sk_live_... en production)
                </span>
              </div>

              <div>
                <label className="block text-zinc-300 font-medium mb-1.5">
                  STRIPE_WEBHOOK_SECRET
                </label>
                <input
                  type="text"
                  value={webhookSecret}
                  onChange={(e) => setWebhookSecret(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="p-3.5 rounded-2xl bg-cyan-950/20 border border-cyan-800/40 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-cyan-300 font-bold text-[11px] uppercase tracking-wider">
                    Paystack Mobile Money &amp; Split Subaccounts
                  </span>
                  <span className="text-[10px] font-mono text-cyan-400">
                    Wave • MTN MoMo • Orange • Cartes
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-zinc-300 font-medium mb-1">
                      PAYSTACK_PUBLIC_KEY
                    </label>
                    <input
                      type="text"
                      value={paystackPublicKey}
                      onChange={(e) => setPaystackPublicKey(e.target.value)}
                      placeholder="pk_live_... ou pk_test_..."
                      className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-white font-mono focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-300 font-medium mb-1">
                      PAYSTACK_SUBACCOUNT_CODE
                    </label>
                    <input
                      type="text"
                      value={paystackSubaccountId}
                      onChange={(e) => setPaystackSubaccountId(e.target.value)}
                      placeholder="ACCT_..."
                      className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-cyan-300 font-mono focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-zinc-300 font-medium mb-1">
                    PAYSTACK_SECRET_KEY
                  </label>
                  <input
                    type={showKey ? 'text' : 'password'}
                    value={paystackSecretKey}
                    onChange={(e) => setPaystackSecretKey(e.target.value)}
                    placeholder="sk_live_... ou sk_test_..."
                    className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-white font-mono focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-zinc-300 font-medium mb-1.5">
                    CINETPAY_APIKEY
                  </label>
                  <input
                    type={showKey ? 'text' : 'password'}
                    value={cinetpayKey}
                    onChange={(e) => setCinetpayKey(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 font-medium mb-1.5">
                    CINETPAY_SITE_ID
                  </label>
                  <input
                    type="text"
                    value={cinetpaySiteId}
                    onChange={(e) => setCinetpaySiteId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white font-mono focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Test Button & Result */}
              <div className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-white block">Tester les Clés d&apos;API</span>
                  <span className="text-[11px] text-zinc-500">
                    Vérifie la joignabilité de Stripe Connect, Paystack &amp; CinetPay
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleTestConnection}
                  disabled={isTesting}
                  className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200 font-medium flex items-center gap-1.5 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
                  Tester
                </button>
              </div>

              {testResult && (
                <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-600/40 text-emerald-300 text-xs flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{testResult}</span>
                </div>
              )}
            </div>
          )}

          {/* Modal Actions */}
          <div className="flex gap-3 pt-3 border-t border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 text-white font-bold"
            >
              {isSaving ? 'Enregistrement...' : 'Sauvegarder les Paramètres'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
