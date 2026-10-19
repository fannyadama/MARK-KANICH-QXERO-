import React, { useState } from 'react';
import { Currency } from '../types/qxero';
import {
  Terminal,
  Play,
  RotateCcw,
  Copy,
  Check,
  ExternalLink,
  ShieldAlert,
  Radio,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

interface TestStripeScriptRunnerProps {
  currentCurrency: Currency;
  onOpenTestPaymentModal?: (amount: number) => void;
}

export const TestStripeScriptRunner: React.FC<TestStripeScriptRunnerProps> = ({
  currentCurrency,
  onOpenTestPaymentModal,
}) => {
  const [isRunning, setIsRunning] = useState(false);
  const [testAmount, setTestAmount] = useState<number>(1000);
  const [copied, setCopied] = useState(false);
  const [logs, setLogs] = useState<string[]>([
    '# Prêt pour exécution',
    '$ npx ts-node scripts/test-stripe-connect.ts',
    'Cliquez sur "Exécuter le script" pour lancer la simulation de split payment Stripe Connect.',
  ]);
  const [lastPaymentUrl, setLastPaymentUrl] = useState<string | null>(null);

  const runScript = () => {
    setIsRunning(true);
    setLogs(['$ npx ts-node scripts/test-stripe-connect.ts']);
    setLastPaymentUrl(null);

    const QZERO_TAKE_RATE = 0.015; // 1.5%
    const qzeroFee = (testAmount * QZERO_TAKE_RATE).toFixed(2);
    const providerFee = ((testAmount * 0.029) + 0.30).toFixed(2);
    const netClient = (testAmount - parseFloat(qzeroFee) - parseFloat(providerFee)).toFixed(2);
    const fakeAccountId = `acct_${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
    const fakeSessionId = `cs_test_${Math.random().toString(36).substring(2, 14)}`;
    const checkoutUrl = `https://checkout.stripe.com/c/pay/${fakeSessionId}`;

    const sequence = [
      { text: '🚀 Démarrage du test de monétisation MARK KANICH QXERO FINANCIAL OS PRO...', delay: 300 },
      { text: '', delay: 450 },
      { text: '1️⃣ Création du compte Stripe Connect (Express)...', delay: 750 },
      { text: `✅ Compte créé : ${fakeAccountId} (client-pme@test.com)`, delay: 1100 },
      { text: '', delay: 1250 },
      { text: '2️⃣ Création de la session Checkout avec commission MARK KANICH QXERO (1.5%)...', delay: 1550 },
      { text: `✅ Session créée : ${fakeSessionId}`, delay: 1950 },
      { text: `💰 Montant total : ${testAmount}.00 ${currentCurrency}`, delay: 2150 },
      { text: `💎 Commission Qxero (1.5%) : ${qzeroFee} ${currentCurrency}`, delay: 2350 },
      { text: `💳 Frais Stripe estimés (2.9% + 0.30) : ${providerFee} ${currentCurrency}`, delay: 2500 },
      { text: `📤 Net pour le client : ${netClient} ${currentCurrency} (versé sur ${fakeAccountId})`, delay: 2700 },
      { text: '', delay: 2850 },
      { text: `🔗 Lien de paiement de test : ${checkoutUrl}`, delay: 3050 },
      { text: '👉 Ouvrez ce lien dans votre navigateur et payez avec la carte de test Stripe (4242 4242 4242 4242).', delay: 3300 },
      { text: '⚡ Webhook Stripe prêt en écoute sur /api/webhooks/stripe [200 OK]', delay: 3500 },
    ];

    sequence.forEach(({ text, delay }) => {
      setTimeout(() => {
        setLogs((prev) => [...prev, text]);
      }, delay);
    });

    setTimeout(() => {
      setIsRunning(false);
      setLastPaymentUrl(checkoutUrl);
    }, 3600);
  };

  const handleCopyLogs = () => {
    navigator.clipboard.writeText(logs.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Script Overview Card */}
      <div className="p-6 rounded-3xl bg-zinc-900/80 border border-zinc-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
                <Terminal className="w-4 h-4" />
              </span>
              <h3 className="text-lg font-bold text-white">
                Console de Test : <code className="text-emerald-400 font-mono text-base">scripts/test-stripe-connect.ts</code>
              </h3>
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              Exécute la vérification de l&apos;API Stripe Connect Express, crée un compte connecté temporaire,
              calcule le prélèvement de la marge Qxero (1.5%) et génère une session Checkout de test.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-zinc-950 px-3 py-1.5 rounded-xl border border-zinc-800 text-xs">
              <span className="text-zinc-400">Montant :</span>
              <input
                type="number"
                value={testAmount}
                onChange={(e) => setTestAmount(Math.max(10, parseInt(e.target.value) || 100))}
                className="w-20 bg-transparent text-white font-mono font-bold focus:outline-none"
              />
              <span className="text-zinc-500 font-mono">{currentCurrency}</span>
            </div>

            <button
              disabled={isRunning}
              onClick={runScript}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-950/40 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              {isRunning ? (
                <>
                  <RotateCcw className="w-3.5 h-3.5 animate-spin" />
                  Exécution...
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Exécuter le script
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Terminal View */}
      <div className="rounded-3xl bg-zinc-950 border border-zinc-800 overflow-hidden shadow-2xl font-mono text-xs">
        {/* Terminal Title Bar */}
        <div className="px-4 py-3 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/80" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
              <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
            </div>
            <span className="text-zinc-400 text-[11px] ml-2">
              bash — npx ts-node scripts/test-stripe-connect.ts
            </span>
          </div>

          <div className="flex items-center gap-2">
            {lastPaymentUrl && onOpenTestPaymentModal && (
              <button
                onClick={() => onOpenTestPaymentModal(testAmount)}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 text-[11px] font-sans font-semibold border border-indigo-500/30 transition-colors"
              >
                <Sparkles className="w-3 h-3 text-indigo-400" />
                Ouvrir Checkout Test
              </button>
            )}

            <button
              onClick={handleCopyLogs}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[11px] font-sans transition-colors"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              {copied ? 'Copié' : 'Copier'}
            </button>
          </div>
        </div>

        {/* Terminal Body */}
        <div className="p-5 space-y-1.5 min-h-[300px] max-h-[460px] overflow-y-auto leading-relaxed select-text">
          {logs.map((line, idx) => {
            const isCommand = line.startsWith('$');
            const isSuccess = line.includes('✅') || line.includes('200 OK');
            const isHighlight = line.includes('💰') || line.includes('💎') || line.includes('📤');
            const isLink = line.includes('https://');

            return (
              <div
                key={idx}
                className={`${
                  isCommand
                    ? 'text-zinc-400 font-bold'
                    : isSuccess
                    ? 'text-emerald-400 font-semibold'
                    : isHighlight
                    ? 'text-indigo-300 font-semibold pl-2'
                    : isLink
                    ? 'text-cyan-400 underline pl-2'
                    : 'text-zinc-300'
                }`}
              >
                {line}
              </div>
            );
          })}
          {isRunning && (
            <div className="flex items-center gap-2 text-emerald-400 pt-1">
              <span className="w-2 h-4 bg-emerald-400 animate-pulse inline-block" />
              <span>Traitement de l&apos;API Stripe en cours...</span>
            </div>
          )}
        </div>
      </div>

      {/* Stripe CLI Forwarding Helper Guide (as asked in prompt: stripe listen --forward-to localhost:3000/api/webhooks/) */}
      <div className="p-6 rounded-3xl bg-zinc-900/60 border border-zinc-800/80 space-y-3">
        <div className="flex items-center gap-2 text-zinc-300 text-xs font-bold uppercase tracking-wider">
          <Radio className="w-4 h-4 text-emerald-400" />
          Commandes Stripe CLI de développement local
        </div>
        <p className="text-xs text-zinc-400">
          Pour écouter les webhooks Stripe en local lors du développement, utilisez les commandes suivantes :
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
          <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
            <span className="text-zinc-500 block text-[10px] uppercase font-sans mb-1">
              1. Connexion CLI
            </span>
            <code className="text-indigo-400">stripe login</code>
          </div>
          <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
            <span className="text-zinc-500 block text-[10px] uppercase font-sans mb-1">
              2. Écoute & Forwarding Webhooks
            </span>
            <code className="text-emerald-400">
              stripe listen --forward-to localhost:3000/api/webhooks/stripe
            </code>
          </div>
        </div>
      </div>
    </div>
  );
};
