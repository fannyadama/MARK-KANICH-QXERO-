import React, { useState } from 'react';
import { User, Currency } from '../types/qxero';
import { formatCurrency, convertAmount } from '../lib/currencies';
import {
  Gift,
  Copy,
  Check,
  Share2,
  Users,
  Award,
  Sparkles,
  ArrowRight,
  Zap,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ReferralProgramProps {
  user: User;
  displayCurrency: Currency;
  onUpdateReferralCode: (newCode: string) => void;
}

export const ReferralProgram: React.FC<ReferralProgramProps> = ({
  user,
  displayCurrency,
  onUpdateReferralCode,
}) => {
  const [copied, setCopied] = useState(false);
  const referralCode = user.referralCode?.code || 'QXERO-ADA-9X42';
  const conversions = user.referralCode?.conversions || 7;
  const bonusEur = conversions * 50;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGenerateNewCode = () => {
    const prefix = user.fullName.substring(0, 3).toUpperCase();
    const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
    const code = `QXERO-${prefix}-${randomSuffix}`;
    onUpdateReferralCode(code);

    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.6 },
    });
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950/80 via-zinc-900 to-emerald-950/60 p-6 sm:p-8 border border-indigo-900/40 shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400">
                <Gift className="w-4 h-4" />
              </span>
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-300">
                PROGRAMME AMBASSADEUR MARK KANICH QXERO PRO
              </span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-black text-white">
              Gagnez 50 € (ou 32 500 FCFA) par confrère parrainé
            </h3>
            <p className="text-xs sm:text-sm text-zinc-300 max-w-xl leading-relaxed">
              Pour chaque entrepreneur ou freelance qui rejoint MARK KANICH QXERO FINANCIAL OS PRO avec votre code et encaisse son
              premier paiement Stripe ou Mobile Money, vous recevez un crédit direct de 50 € sur votre
              compte.
            </p>
          </div>

          {/* Quick Metrics Badge */}
          <div className="p-5 rounded-2xl bg-zinc-950/80 border border-zinc-800 shrink-0 text-center space-y-1">
            <span className="text-[11px] text-zinc-400 uppercase font-mono">Crédits acquis</span>
            <div className="text-3xl font-black text-emerald-400 font-mono">
              {formatCurrency(convertAmount(bonusEur, 'EUR', displayCurrency), displayCurrency)}
            </div>
            <span className="text-[11px] text-zinc-400 font-medium">
              {conversions} filleuls validés
            </span>
          </div>
        </div>
      </div>

      {/* Code Display & Action */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-3xl bg-zinc-900/80 border border-zinc-800 space-y-4">
          <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
            Votre Code Unique
          </span>
          <div className="flex items-center justify-between p-4 rounded-2xl bg-zinc-950 border border-zinc-800">
            <span className="font-mono text-xl sm:text-2xl font-black tracking-widest text-indigo-400">
              {referralCode}
            </span>
            <button
              onClick={handleCopyCode}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium transition-all"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copié !' : 'Copier'}
            </button>
          </div>

          <div className="flex items-center justify-between text-xs text-zinc-500 pt-2">
            <span>Formule : QXERO-PREFIX-SUFFIX</span>
            <button
              onClick={handleGenerateNewCode}
              className="text-indigo-400 hover:text-indigo-300 font-semibold underline"
            >
              Régénérer un nouveau code
            </button>
          </div>
        </div>

        {/* How it works */}
        <div className="p-6 rounded-3xl bg-zinc-900/80 border border-zinc-800 space-y-3">
          <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
            Mécanique tRPC (referralRouter)
          </span>

          <div className="space-y-3 text-xs">
            <div className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-zinc-800 text-zinc-300 flex items-center justify-center shrink-0 font-bold font-mono">
                1
              </span>
              <p className="text-zinc-300">
                Votre contact s&apos;inscrit sur Qxero et renseigne votre code lors de son onboarding.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-zinc-800 text-zinc-300 flex items-center justify-center shrink-0 font-bold font-mono">
                2
              </span>
              <p className="text-zinc-300">
                Il crée sa première facture et active son compte Stripe Connect ou CinetPay.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 font-bold font-mono">
                3
              </span>
              <p className="text-emerald-400 font-medium">
                À l&apos;encaissement effectif, 50 € de crédit sont automatiquement versés à votre
                trésorerie.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
