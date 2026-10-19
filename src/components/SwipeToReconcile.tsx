import React, { useState } from 'react';
import { motion, AnimatePresence, PanInfo } from 'motion/react';
import { Transaction, Currency } from '../types/qxero';
import { formatCurrency, convertAmount } from '../lib/currencies';
import {
  CheckCircle2,
  XCircle,
  Sparkles,
  Smartphone,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  CheckCheck,
  Tag,
  TrendingUp,
  Cpu,
  Layers,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface SwipeToReconcileProps {
  transactions: Transaction[];
  entityCurrency: Currency;
  displayCurrency: Currency;
  onUpdateTransaction: (id: string, status: 'RECONCILED' | 'REJECTED') => void;
  onAutoReconcileAllHighConfidence: () => void;
}

export const SwipeToReconcile: React.FC<SwipeToReconcileProps> = ({
  transactions,
  entityCurrency,
  displayCurrency,
  onUpdateTransaction,
  onAutoReconcileAllHighConfidence,
}) => {
  const pendingTransactions = transactions.filter((t) => t.status === 'PENDING');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<'mobile' | 'list'>('mobile');
  const [dragDirection, setDragDirection] = useState<'left' | 'right' | null>(null);

  const currentTx = pendingTransactions[currentIndex] || null;

  const handleDrag = (_: unknown, info: PanInfo) => {
    if (info.offset.x > 50) {
      setDragDirection('right');
    } else if (info.offset.x < -50) {
      setDragDirection('left');
    } else {
      setDragDirection(null);
    }
  };

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x > 100 && currentTx) {
      // Reconcile
      triggerReconcile(currentTx.id);
    } else if (info.offset.x < -100 && currentTx) {
      // Reject
      triggerReject(currentTx.id);
    }
    setDragDirection(null);
  };

  const triggerReconcile = (id: string) => {
    onUpdateTransaction(id, 'RECONCILED');
    confetti({
      particleCount: 25,
      spread: 45,
      origin: { y: 0.7 },
      colors: ['#10B981', '#34D399', '#6EE7B7'],
    });
    if (currentIndex >= pendingTransactions.length - 1) {
      setCurrentIndex(0);
    }
  };

  const triggerReject = (id: string) => {
    onUpdateTransaction(id, 'REJECTED');
    if (currentIndex >= pendingTransactions.length - 1) {
      setCurrentIndex(0);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header & AI Batch Auto-Reconcile Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-zinc-900/80 border border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
              <Cpu className="w-4 h-4" />
            </span>
            <h3 className="text-lg font-bold text-white">
              Réconciliation Bancaire par IA (tRPC & LLM)
            </h3>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Chaque dépense est analysée en temps réel. Le statut passe en{' '}
            <code className="text-emerald-400 font-mono">RECONCILED</code> dès que la confiance IA
            dépasse 90%.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-zinc-950 p-1 rounded-xl border border-zinc-800">
            <button
              onClick={() => setActiveTab('mobile')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'mobile'
                  ? 'bg-zinc-800 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              Mode Swipe Mobile
            </button>
            <button
              onClick={() => setActiveTab('list')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'list'
                  ? 'bg-zinc-800 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Vue Liste ({pendingTransactions.length})
            </button>
          </div>

          <button
            onClick={onAutoReconcileAllHighConfidence}
            disabled={!pendingTransactions.some((t) => (t.aiConfidence || 0) >= 0.9)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-semibold shadow-lg shadow-emerald-950/40 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <CheckCheck className="w-4 h-4" />
            Auto-Valider (&gt;90%)
          </button>
        </div>
      </div>

      {/* Mode Mobile Swipe Simulator (matching apps/mobile/app/reconcile.tsx) */}
      {activeTab === 'mobile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Simulated Mobile Device Frame */}
          <div className="lg:col-span-6 flex flex-col items-center">
            <div className="relative w-full max-w-[360px] h-[580px] bg-zinc-950 rounded-[48px] p-4 border-[6px] border-zinc-800 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] flex flex-col">
              {/* Speaker & camera notch */}
              <div className="w-32 h-4 bg-zinc-800 rounded-b-xl mx-auto flex items-center justify-center gap-2 mb-2">
                <div className="w-2.5 h-2.5 rounded-full bg-zinc-900" />
                <div className="w-8 h-1 rounded-full bg-zinc-900" />
              </div>

              {/* Mobile App Header */}
              <div className="px-3 py-2 flex items-center justify-between text-zinc-400 text-xs">
                <span className="font-bold text-white tracking-wide">Qxero Mobile</span>
                <span className="text-[10px] bg-zinc-800 px-2 py-0.5 rounded-full font-mono">
                  {currentIndex + 1} / {Math.max(1, pendingTransactions.length)}
                </span>
              </div>

              {/* Swipeable Card Area */}
              <div className="flex-1 relative flex items-center justify-center my-3">
                <AnimatePresence mode="wait">
                  {currentTx ? (
                    <motion.div
                      key={currentTx.id}
                      drag="x"
                      dragConstraints={{ left: 0, right: 0 }}
                      onDrag={handleDrag}
                      onDragEnd={handleDragEnd}
                      whileTap={{ cursor: 'grabbing' }}
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.9, opacity: 0 }}
                      className="absolute inset-0 cursor-grab rounded-3xl bg-zinc-900 p-6 text-white border border-zinc-800 shadow-2xl flex flex-col justify-between overflow-hidden select-none"
                    >
                      {/* Swipe Visual Feedback Indicators */}
                      <div
                        className={`absolute top-4 left-4 px-3 py-1 rounded-lg border-2 border-emerald-400 text-emerald-400 font-extrabold text-sm uppercase transition-opacity ${
                          dragDirection === 'right' ? 'opacity-100' : 'opacity-0'
                        }`}
                      >
                        VALIDER ➔
                      </div>
                      <div
                        className={`absolute top-4 right-4 px-3 py-1 rounded-lg border-2 border-red-500 text-red-500 font-extrabold text-sm uppercase transition-opacity ${
                          dragDirection === 'left' ? 'opacity-100' : 'opacity-0'
                        }`}
                      >
                        REJETER ✕
                      </div>

                      {/* Header in Card */}
                      <div className="mt-8 space-y-2">
                        <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                          {currentTx.merchant || 'Dépense professionnelle'}
                        </span>
                        <h4 className="text-xl font-bold text-white line-clamp-2">
                          {currentTx.description}
                        </h4>
                        <div className="text-xs text-zinc-500 font-mono">
                          {new Date(currentTx.date).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </div>
                      </div>

                      {/* Amount & Category */}
                      <div className="my-auto py-4">
                        <div className="text-3xl font-extrabold text-emerald-400">
                          {formatCurrency(
                            convertAmount(currentTx.amount, entityCurrency, displayCurrency),
                            displayCurrency
                          )}
                        </div>

                        {/* AI Prediction Badge */}
                        <div className="mt-4 p-3 rounded-2xl bg-zinc-950/80 border border-zinc-800">
                          <div className="flex items-center justify-between text-xs mb-1.5">
                            <span className="flex items-center gap-1.5 text-indigo-400 font-semibold">
                              <Sparkles className="w-3.5 h-3.5" />
                              Catégorie IA :
                            </span>
                            <span
                              className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded-full ${
                                (currentTx.aiConfidence || 0) >= 0.9
                                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                  : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                              }`}
                            >
                              {Math.round((currentTx.aiConfidence || 0) * 100)}% confiance
                            </span>
                          </div>
                          <p className="text-sm font-semibold text-zinc-200">
                            {currentTx.category || 'Non catégorisé'}
                          </p>
                        </div>
                      </div>

                      {/* Bottom Gestures Helper */}
                      <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-2 border-t border-zinc-800/80">
                        <span className="flex items-center gap-1">
                          <ArrowLeft className="w-3 h-3 text-red-400" /> Glisser gauche (Rejeter)
                        </span>
                        <span className="flex items-center gap-1">
                          Glisser droite (Valider) <ArrowRight className="w-3 h-3 text-emerald-400" />
                        </span>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center p-6 space-y-3">
                      <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                        <CheckCircle2 className="w-8 h-8" />
                      </div>
                      <h4 className="text-lg font-bold text-white">Toutes les dépenses sont réconciliées !</h4>
                      <p className="text-xs text-zinc-400 max-w-[200px]">
                        Le grand livre comptable de votre entité est à jour.
                      </p>
                    </div>
                  )}
                </AnimatePresence>
              </div>

              {/* Action Buttons in Phone */}
              {currentTx && (
                <div className="flex items-center justify-around py-2">
                  <button
                    onClick={() => triggerReject(currentTx.id)}
                    className="w-12 h-12 rounded-full bg-zinc-900 hover:bg-red-500/20 border border-zinc-800 hover:border-red-500/40 text-red-400 flex items-center justify-center transition-all active:scale-90"
                    title="Rejeter"
                  >
                    <XCircle className="w-6 h-6" />
                  </button>
                  <button
                    onClick={() => {
                      if (currentIndex < pendingTransactions.length - 1) {
                        setCurrentIndex((prev) => prev + 1);
                      } else {
                        setCurrentIndex(0);
                      }
                    }}
                    className="w-9 h-9 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center transition-all"
                    title="Passer à la suivante"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => triggerReconcile(currentTx.id)}
                    className="w-12 h-12 rounded-full bg-zinc-900 hover:bg-emerald-500/20 border border-zinc-800 hover:border-emerald-500/40 text-emerald-400 flex items-center justify-center transition-all active:scale-90"
                    title="Valider & Réconcilier"
                  >
                    <CheckCircle2 className="w-6 h-6" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right explanation & metrics */}
          <div className="lg:col-span-6 space-y-4">
            <div className="p-6 rounded-3xl bg-zinc-900/60 border border-zinc-800 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                Code source mobile connecté
              </span>
              <h4 className="text-xl font-bold text-white">
                Expérience Swipe-to-Reconcile Native
              </h4>
              <p className="text-sm text-zinc-300 leading-relaxed">
                Ce module implémente directement l&apos;écran React Native{' '}
                <code className="text-indigo-300 font-mono text-xs bg-zinc-950 px-2 py-0.5 rounded">
                  apps/mobile/app/reconcile.tsx
                </code>{' '}
                avec détection de gestes Pan Gesture et physique à ressort Reanimated.
              </p>

              <div className="space-y-3 pt-2">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-md bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-white">Catégorisation IA gpt-4o-mini</h5>
                    <p className="text-xs text-zinc-400">
                      Analyse automatique des libellés bancaires et assignation comptable en format
                      JSON structuré.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-md bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCheck className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-white">Seuil de confiance automatique (&gt;90%)</h5>
                    <p className="text-xs text-zinc-400">
                      Les transactions avec une certitude supérieure à 0.90 sont validées sans effort
                      manuel pour gagner du temps.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-zinc-900/40 border border-zinc-800/80 flex items-center justify-between text-xs">
              <span className="text-zinc-400">Transactions en attente :</span>
              <span className="font-bold text-white font-mono">{pendingTransactions.length}</span>
            </div>
          </div>
        </div>
      )}

      {/* Mode List View */}
      {activeTab === 'list' && (
        <div className="rounded-3xl bg-zinc-900/80 border border-zinc-800 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-950/80 text-zinc-400 uppercase font-mono tracking-wider border-b border-zinc-800">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Marchand & Libellé</th>
                  <th className="py-3 px-4">Montant</th>
                  <th className="py-3 px-4">Catégorie suggérée</th>
                  <th className="py-3 px-4">Confiance IA</th>
                  <th className="py-3 px-4">Statut</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {transactions.map((tx) => {
                  const isHighConf = (tx.aiConfidence || 0) >= 0.9;
                  const isReconciled = tx.status === 'RECONCILED';

                  return (
                    <tr
                      key={tx.id}
                      className={`hover:bg-zinc-800/40 transition-colors ${
                        isReconciled ? 'opacity-60 bg-zinc-950/20' : ''
                      }`}
                    >
                      <td className="py-3 px-4 text-zinc-400 font-mono">
                        {new Date(tx.date).toLocaleDateString('fr-FR', {
                          day: '2-digit',
                          month: 'short',
                        })}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-white">{tx.description}</div>
                        <div className="text-[11px] text-zinc-500">{tx.merchant}</div>
                      </td>
                      <td className="py-3 px-4 font-bold text-white font-mono">
                        {formatCurrency(
                          convertAmount(tx.amount, entityCurrency, displayCurrency),
                          displayCurrency
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-zinc-800 text-zinc-300 font-medium">
                          <Tag className="w-3 h-3 text-indigo-400" />
                          {tx.category || 'Non renseigné'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5 font-mono">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              isHighConf ? 'bg-emerald-400' : 'bg-amber-400'
                            }`}
                          />
                          <span className={isHighConf ? 'text-emerald-400 font-bold' : 'text-amber-400'}>
                            {Math.round((tx.aiConfidence || 0) * 100)}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider font-mono ${
                            isReconciled
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                              : tx.status === 'REJECTED'
                              ? 'bg-red-500/10 text-red-400 border border-red-500/30'
                              : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                          }`}
                        >
                          {tx.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        {tx.status === 'PENDING' ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => triggerReject(tx.id)}
                              className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-red-500/20 text-zinc-300 hover:text-red-400 transition-colors"
                            >
                              Rejeter
                            </button>
                            <button
                              onClick={() => triggerReconcile(tx.id)}
                              className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium transition-colors"
                            >
                              Valider
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-zinc-500 italic">Traité</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
