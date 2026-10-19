import React, { useState } from 'react';
import { Entity } from '../types/qxero';
import { FileSpreadsheet, Download, Check, X, ShieldCheck, Database, Calendar } from 'lucide-react';

interface AccountingExportModalProps {
  entity: Entity;
  isOpen: boolean;
  onClose: () => void;
}

export const AccountingExportModal: React.FC<AccountingExportModalProps> = ({
  entity,
  isOpen,
  onClose,
}) => {
  const [format, setFormat] = useState<'fec' | 'csv'>('fec');
  const [period, setPeriod] = useState<'all' | '2026' | 'q3_2026'>('2026');
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  if (!isOpen) return null;

  const handleExport = () => {
    let content = '';
    let filename = '';

    if (format === 'fec') {
      // Norme FEC (JournalCode|EcritureNum|EcritureDate|CompteNum|CompteLib|PieceRef|Debit|Credit)
      filename = `FEC_${entity.name.replace(/\s+/g, '_')}_2026.txt`;
      const header = 'JournalCode|JournalLib|EcritureNum|EcritureDate|CompteNum|CompteLib|PieceRef|Debit|Credit\n';
      const rows = entity.transactions.map((tx, idx) => {
        const dateStr = new Date(tx.date).toISOString().slice(0, 10).replace(/-/g, '');
        const ecritureNum = (idx + 1).toString().padStart(6, '0');
        const amountStr = tx.amount.toFixed(2).replace('.', ',');
        // Ligne banque (512) et charge (606 / 626)
        return (
          `BQ|Banque Stripe CinetPay|${ecritureNum}|${dateStr}|512000|Compte Courant Pro|${tx.id}|0,00|${amountStr}\n` +
          `HA|Achats et Charges|${ecritureNum}|${dateStr}|606000|${tx.category || 'Frais Professionnels'}|${tx.id}|${amountStr}|0,00`
        );
      }).join('\n');

      content = header + rows;
    } else {
      // CSV Comptable standard
      filename = `Grand_Livre_${entity.name.replace(/\s+/g, '_')}_2026.csv`;
      const header = 'Date;Reference;Marchand_Libelle;Categorie_Comptable;Montant;Statut_Reconciliation;Devise\n';
      const rows = entity.transactions.map((tx) => {
        const dateStr = new Date(tx.date).toLocaleDateString('fr-FR');
        return `${dateStr};${tx.id};"${tx.description}";"${tx.category || 'Non renseigné'}";${tx.amount.toFixed(2)};${tx.status};${entity.currency}`;
      }).join('\n');

      content = header + rows;
    }

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);

    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-lg rounded-3xl bg-zinc-900 border border-zinc-700 p-6 sm:p-8 shadow-2xl space-y-6">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div>
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
            <FileSpreadsheet className="w-4 h-4" />
            Export Comptable & Grand Livre
          </div>
          <h3 className="text-xl font-bold text-white mt-1">
            Générer le Fichier des Écritures (FEC / CSV)
          </h3>
          <p className="text-xs text-zinc-400 mt-1">
            Compatible avec tous les logiciels comptables (Sage, Cegid, Pennylane, QuickBooks).
          </p>
        </div>

        {/* Format Selector */}
        <div className="space-y-2 text-xs">
          <label className="text-zinc-300 font-semibold block">Format d&apos;exportation</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setFormat('fec')}
              className={`p-3.5 rounded-2xl border text-left transition-all ${
                format === 'fec'
                  ? 'bg-emerald-950/40 border-emerald-500 text-white shadow-sm'
                  : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
              }`}
            >
              <span className="font-bold block text-sm">Norme FEC (.txt)</span>
              <span className="text-[11px] text-zinc-400 mt-0.5 block">
                Standard fiscal & commissaire aux comptes (OHADA / France)
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFormat('csv')}
              className={`p-3.5 rounded-2xl border text-left transition-all ${
                format === 'csv'
                  ? 'bg-emerald-950/40 border-emerald-500 text-white shadow-sm'
                  : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
              }`}
            >
              <span className="font-bold block text-sm">Tableur CSV (.csv)</span>
              <span className="text-[11px] text-zinc-400 mt-0.5 block">
                Excel, Google Sheets, réconciliation libre
              </span>
            </button>
          </div>
        </div>

        {/* Period Selector */}
        <div className="space-y-2 text-xs">
          <label className="text-zinc-300 font-semibold block">Période concernée</label>
          <div className="flex gap-2">
            {[
              ['2026', 'Exercice 2026'],
              ['q3_2026', 'T3 2026'],
              ['all', 'Historique Complet'],
            ].map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setPeriod(val as typeof period)}
                className={`px-3 py-2 rounded-xl border text-xs font-medium transition-all ${
                  period === val
                    ? 'bg-zinc-800 border-zinc-600 text-white'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Summary Info */}
        <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-1.5 text-xs text-zinc-400">
          <div className="flex justify-between text-zinc-300">
            <span>Écritures réconciliées à exporter :</span>
            <span className="font-mono text-emerald-400 font-bold">
              {entity.transactions.length} écritures
            </span>
          </div>
          <div className="flex justify-between">
            <span>Entité juridique :</span>
            <span className="text-white font-medium">{entity.name}</span>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={handleExport}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 hover:from-emerald-500 text-white font-bold text-xs shadow-xl shadow-emerald-950/40 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
        >
          {downloadSuccess ? (
            <>
              <Check className="w-4 h-4 text-emerald-300" />
              Fichier téléchargé avec succès !
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              Télécharger le fichier comptable ({format.toUpperCase()})
            </>
          )}
        </button>
      </div>
    </div>
  );
};
