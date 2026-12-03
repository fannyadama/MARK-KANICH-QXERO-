import React, { useState } from 'react';
import {
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Crown,
  Sparkles,
  Webhook,
  Copy,
  Check,
  Send,
  ShieldCheck,
} from 'lucide-react';
import confetti from 'canvas-confetti';

export interface LicenseActivationProps {
  userEmail: string;
  userName?: string;
  currentPlan?: 'free' | 'pro' | 'lifetime_premium';
  licenseKeyMask?: string;
  activatedAt?: string;
  onActivated?: (result: {
    plan: 'free' | 'pro' | 'lifetime_premium';
    licenseKeyMask: string;
    activatedAt: string;
  }) => void;
}

const MAKE_TEMPLATE_JSON = `{
  "email": "{{1.email}}",
  "name": "{{1.full_name}}",
  "plan": "lifetime_premium",
  "password": "{{2.password}}"
}`;

export const LicenseActivation: React.FC<LicenseActivationProps> = ({
  userEmail,
  userName = 'Adama Fanny',
  currentPlan = 'free',
  licenseKeyMask,
  activatedAt,
  onActivated,
}) => {
  const [licenseKey, setLicenseKey] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  // Make.com / Payhip webhook provisioning simulator state
  const [webhookEmail, setWebhookEmail] = useState(userEmail);
  const [webhookName, setWebhookName] = useState(userName);
  const [webhookPassword, setWebhookPassword] = useState('');
  const [webhookPlan, setWebhookPlan] = useState<'lifetime_premium' | 'pro'>('lifetime_premium');
  const [webhookStatus, setWebhookStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [webhookMessage, setWebhookMessage] = useState('');
  const [issuedKey, setIssuedKey] = useState<string | null>(null);
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  const isLifetimeActive = currentPlan === 'lifetime_premium' || status === 'success';

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setMessage('');

    try {
      const response = await fetch('/api/activate-license', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ licenseKey: licenseKey.trim(), userEmail }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setStatus('success');
        setMessage(data.message);
        confetti({
          particleCount: 70,
          spread: 65,
          origin: { y: 0.6 },
          colors: ['#10B981', '#6366F1', '#F59E0B'],
        });
        if (onActivated) {
          onActivated({
            plan: data.plan || 'lifetime_premium',
            licenseKeyMask: data.licenseKeyMask || 'QXERO-••••-••••',
            activatedAt: data.activatedAt || new Date().toISOString(),
          });
        }
      } else {
        setStatus('error');
        setMessage(data.message || 'Clé de licence invalide.');
      }
    } catch {
      setStatus('error');
      setMessage('Une erreur réseau est survenue.');
    }
  };

  const handleProvisionWebhookTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setWebhookStatus('loading');
    setWebhookMessage('');

    try {
      const response = await fetch('/api/webhooks/provision-license', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: webhookEmail.trim(),
          name: webhookName.trim(),
          plan: webhookPlan,
          password: webhookPassword || 'QxeroPass2026!',
        }),
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setWebhookStatus('success');
        setWebhookMessage(data.message);
        setIssuedKey(data.licenseKey);
        if (data.licenseKey) {
          setLicenseKey(data.licenseKey);
        }
        if (onActivated && webhookEmail.trim().toLowerCase() === userEmail.toLowerCase()) {
          onActivated({
            plan: data.user?.plan || webhookPlan,
            licenseKeyMask: data.licenseKeyMask || 'QXERO-••••-••••',
            activatedAt: data.activatedAt || new Date().toISOString(),
          });
        }
      } else {
        setWebhookStatus('error');
        setWebhookMessage(data.message || 'Échec du provisionnement webhook.');
      }
    } catch {
      setWebhookStatus('error');
      setWebhookMessage('Erreur réseau lors de l’appel webhook.');
    }
  };

  const handleCopyMakeJson = () => {
    navigator.clipboard.writeText(MAKE_TEMPLATE_JSON);
    setCopiedSnippet(true);
    setTimeout(() => setCopiedSnippet(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top Status Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-zinc-900 via-indigo-950/50 to-emerald-950/40 p-6 border border-zinc-800 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 font-mono text-[11px] font-bold border border-amber-500/30 flex items-center gap-1">
              <Crown className="w-3 h-3" />
              PAYHIP &amp; MAKE.COM LICENSING
            </span>
            <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              Vérification Serveur Sécurisée
            </span>
          </div>
          <h3 className="text-xl font-black text-white">
            Activation de Licence MARK KANICH QXERO PRO
          </h3>
          <p className="text-xs text-zinc-400 max-w-2xl">
            Activez votre accès <strong className="text-emerald-400">Lifetime Premium</strong> à l&apos;aide de votre clé Payhip
            ou connectez votre scénario Make.com pour provisionner automatiquement les nouveaux acheteurs.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-950/90 border border-zinc-800 shrink-0 min-w-[220px]">
          <div className="text-[10px] font-mono uppercase text-zinc-500">Statut du compte</div>
          <div className="text-xs text-zinc-300 font-medium mt-0.5 truncate">{userEmail}</div>
          <div className="mt-2 flex items-center gap-2">
            {isLifetimeActive ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[11px] font-bold font-mono">
                <Sparkles className="w-3 h-3" />
                LIFETIME PREMIUM
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700 text-[11px] font-bold font-mono">
                PLAN STANDARD
              </span>
            )}
            {licenseKeyMask && (
              <span className="text-[10px] font-mono text-zinc-400">{licenseKeyMask}</span>
            )}
          </div>
        </div>
      </div>

      {/* Main Two-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: License Activation Card */}
        <div className="p-6 rounded-3xl bg-zinc-900/80 border border-zinc-800 shadow-xl space-y-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-base font-bold text-white">
                Activer votre Licence Premium
              </h4>
              <p className="text-xs text-zinc-400">
                Endpoint appelé : <code className="text-indigo-300 font-mono">POST /api/activate-license</code>
              </p>
            </div>
          </div>

          {status === 'success' || (currentPlan === 'lifetime_premium' && status === 'idle') ? (
            <div className="p-5 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 space-y-3">
              <div className="flex items-center gap-2.5 text-emerald-300 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <span>
                  {message || 'Votre accès Lifetime Premium est actif sur ce compte.'}
                </span>
              </div>
              <div className="text-xs text-zinc-300 space-y-1 font-mono bg-zinc-950/70 p-3 rounded-xl border border-zinc-800">
                <div>Titulaire : {userEmail}</div>
                <div>Plan : lifetime_premium</div>
                {licenseKeyMask && <div>Clé liée : {licenseKeyMask}</div>}
                {activatedAt && (
                  <div>Activée le : {new Date(activatedAt).toLocaleString('fr-FR')}</div>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setStatus('idle');
                  setMessage('');
                }}
                className="text-xs text-emerald-400 hover:text-emerald-300 underline cursor-pointer"
              >
                Activer une autre clé de licence
              </button>
            </div>
          ) : (
            <form onSubmit={handleActivate} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Votre clé de licence (ex: QXERO-XXXX-XXXX-XXXX ou IMMO-XXXX-XXXX-XXXX)
                </label>
                <input
                  type="text"
                  value={licenseKey}
                  onChange={(e) => setLicenseKey(e.target.value.toUpperCase())}
                  className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-700 text-white font-mono text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none uppercase"
                  placeholder="QXERO-PRO-2026-VIP"
                  required
                />
                <p className="text-[11px] text-zinc-500 mt-1.5">
                  Vous avez reçu cette clé par email après votre achat sur Payhip.
                </p>
              </div>

              {/* Quick sandbox test key pills */}
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="text-zinc-500">Clés de test sandbox :</span>
                {['QXERO-PRO-2026-VIP', 'IMMO-LIVE-2026-PRO'].map((sampleKey) => (
                  <button
                    key={sampleKey}
                    type="button"
                    onClick={() => setLicenseKey(sampleKey)}
                    className="px-2.5 py-1 rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-indigo-300 font-mono transition-colors cursor-pointer"
                  >
                    {sampleKey}
                  </button>
                ))}
              </div>

              {status === 'error' && (
                <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{message}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={status === 'loading'}
                className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white font-bold text-xs shadow-lg shadow-indigo-950/40 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {status === 'loading' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Vérification en cours...
                  </>
                ) : (
                  <>
                    <KeyRound className="w-4 h-4" />
                    Activer mon accès
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Right: Make.com Webhook JSON Provisioning Panel */}
        <div className="p-6 rounded-3xl bg-zinc-900/80 border border-zinc-800 shadow-xl space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Webhook className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-base font-bold text-white">
                  Webhook Provisionnement Make.com / Payhip
                </h4>
                <p className="text-xs text-zinc-400">
                  Endpoint : <code className="text-emerald-300 font-mono">POST /api/webhooks/provision-license</code>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyMakeJson}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200 transition-colors cursor-pointer"
            >
              {copiedSnippet ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedSnippet ? 'Copié' : 'Copier JSON'}
            </button>
          </div>

          {/* Exact Make.com Payload Blueprint */}
          <pre className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 text-[11px] font-mono text-emerald-300 overflow-x-auto leading-relaxed">
            <code>{MAKE_TEMPLATE_JSON}</code>
          </pre>

          {/* Interactive Webhook Simulator Form */}
          <form onSubmit={handleProvisionWebhookTest} className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-zinc-400 mb-1">email (&#123;&#123;1.email&#125;&#125;)</label>
                <input
                  type="email"
                  required
                  value={webhookEmail}
                  onChange={(e) => setWebhookEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-zinc-400 mb-1">name (&#123;&#123;1.full_name&#125;&#125;)</label>
                <input
                  type="text"
                  required
                  value={webhookName}
                  onChange={(e) => setWebhookName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-zinc-400 mb-1">plan</label>
                <select
                  value={webhookPlan}
                  onChange={(e) => setWebhookPlan(e.target.value as 'lifetime_premium' | 'pro')}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-white font-mono focus:outline-none focus:border-emerald-500"
                >
                  <option value="lifetime_premium">lifetime_premium</option>
                  <option value="pro">pro</option>
                </select>
              </div>
              <div>
                <label className="block text-zinc-400 mb-1">password (&#123;&#123;2.password&#125;&#125;)</label>
                <input
                  type="password"
                  value={webhookPassword}
                  onChange={(e) => setWebhookPassword(e.target.value)}
                  placeholder="Haché via scrypt côté serveur"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {webhookStatus === 'success' && (
              <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 space-y-1">
                <div className="font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  {webhookMessage}
                </div>
                {issuedKey && (
                  <div className="font-mono text-[11px] text-white">
                    Clé générée : <span className="text-emerald-400 font-bold">{issuedKey}</span>
                  </div>
                )}
              </div>
            )}

            {webhookStatus === 'error' && (
              <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{webhookMessage}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={webhookStatus === 'loading'}
              className="w-full py-2.5 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {webhookStatus === 'loading' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5 text-emerald-400" />
              )}
              Tester le Webhook Make.com &amp; Générer une Clé
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LicenseActivation;
