import React, { useState } from 'react';
import { Rocket, CheckCircle2, Circle, Copy, Check, ExternalLink, X, Terminal, Server, ShieldCheck, Smartphone } from 'lucide-react';

interface ProductionChecklistModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProductionChecklistModal: React.FC<ProductionChecklistModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({
    1: false,
    2: false,
    3: false,
    4: false,
  });

  if (!isOpen) return null;

  const toggleStep = (step: number) => {
    setCompletedSteps((prev) => ({ ...prev, [step]: !prev[step] }));
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const steps = [
    {
      id: 1,
      title: 'Clés Secrètes de Production (Stripe, Paystack & CinetPay)',
      icon: ShieldCheck,
      description:
        'Récupérez vos clés live dans vos tableaux de bord Stripe Connect, Paystack et CinetPay, puis renseignez-les dans le fichier .env :',
      commands: [
        'STRIPE_SECRET_KEY="sk_live_..."',
        'STRIPE_WEBHOOK_SECRET="whsec_live_..."',
        'PAYSTACK_SECRET_KEY="sk_live_..."',
        'PAYSTACK_PUBLIC_KEY="pk_live_..."',
        'CINETPAY_APIKEY="cp_live_apikey_..."',
        'CINETPAY_SITE_ID="123456"',
      ],
      link: 'https://dashboard.stripe.com/apikeys',
      linkLabel: 'Ouvrir Stripe Dashboard API',
    },
    {
      id: 2,
      title: 'Base de Données PostgreSQL & Migrations Prisma',
      icon: Server,
      description:
        'Provisionnez votre base de données PostgreSQL gérée (Cloud SQL, Supabase ou Neon) et appliquez les migrations :',
      commands: [
        'DATABASE_URL="postgresql://user:pass@ep-cool-db.eu-west-1.aws.neon.tech/qxero?sslmode=require"',
        'npx prisma migrate deploy',
        'npx prisma generate',
      ],
      link: 'https://neon.tech',
      linkLabel: 'Créer une base PostgreSQL',
    },
    {
      id: 3,
      title: 'Configuration du Webhook Stripe en Ligne',
      icon: Terminal,
      description:
        'Ajoutez votre endpoint de production pour recevoir les événements de paiement checkout.session.completed :',
      commands: [
        'URL du webhook : https://votredomaine.com/api/webhooks/stripe',
        'Événements à écouter : checkout.session.completed, account.updated',
      ],
      link: 'https://dashboard.stripe.com/webhooks',
      linkLabel: 'Configurer Webhook Stripe',
    },
    {
      id: 4,
      title: 'Compilation & Déploiement Mobile Expo EAS',
      icon: Smartphone,
      description:
        'Compilez vos applications natives iOS (IPA) et Android (AAB/APK) pour les stores avec Expo Application Services :',
      commands: [
        'npm install -g eas-cli && eas login',
        'eas build:configure',
        'eas build --platform all --auto-submit',
      ],
      link: 'https://expo.dev/eas',
      linkLabel: 'Documentation Expo EAS Build',
    },
  ];

  const completedCount = Object.values(completedSteps).filter(Boolean).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-zinc-900 border border-zinc-700 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 my-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-gradient-to-tr from-emerald-500/20 to-indigo-500/20 text-emerald-400 border border-emerald-500/30">
              <Rocket className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">
                Checklist Déploiement Production (Monde Réel)
              </h3>
              <p className="text-xs text-zinc-400">
                Les 4 étapes pour connecter les vrais comptes bancaires et cartes bancaires.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-zinc-950 px-3.5 py-1.5 rounded-xl border border-zinc-800 text-xs font-mono">
            <span className="text-zinc-400">Progression :</span>
            <span className="text-emerald-400 font-bold">{completedCount} / 4 terminées</span>
          </div>
        </div>

        {/* Steps List */}
        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
          {steps.map((st) => {
            const isDone = completedSteps[st.id];
            const Icon = st.icon;

            return (
              <div
                key={st.id}
                className={`p-5 rounded-2xl border transition-all ${
                  isDone
                    ? 'bg-zinc-950/80 border-emerald-500/40'
                    : 'bg-zinc-950/40 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => toggleStep(st.id)}
                      className="mt-0.5 text-zinc-500 hover:text-emerald-400 transition-colors cursor-pointer"
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </button>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4 text-indigo-400" />
                        <h4 className={`text-sm font-bold ${isDone ? 'line-through text-zinc-400' : 'text-white'}`}>
                          Étape {st.id} : {st.title}
                        </h4>
                      </div>
                      <p className="text-xs text-zinc-400 leading-relaxed">{st.description}</p>
                    </div>
                  </div>

                  <a
                    href={st.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 shrink-0 bg-indigo-950/30 px-2.5 py-1 rounded-lg border border-indigo-800/40"
                  >
                    <span>{st.linkLabel}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                {/* Commands Block */}
                <div className="mt-3 bg-zinc-900 rounded-xl p-3 border border-zinc-800 font-mono text-xs space-y-1.5">
                  {st.commands.map((cmd, cIdx) => (
                    <div key={cIdx} className="flex items-center justify-between text-zinc-300 gap-2">
                      <code className="text-emerald-400 text-[11px] truncate">{cmd}</code>
                      <button
                        onClick={() => copyToClipboard(cmd, st.id * 10 + cIdx)}
                        className="text-zinc-500 hover:text-white shrink-0 p-1"
                        title="Copier la commande"
                      >
                        {copiedIndex === st.id * 10 + cIdx ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-zinc-800 text-xs">
          <span className="text-zinc-500 text-[11px]">
            Toutes les fonctions sont prêtes pour basculer en mode Live dès l&apos;injection des clés.
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-semibold transition-colors"
          >
            Fermer le Guide
          </button>
        </div>
      </div>
    </div>
  );
};
