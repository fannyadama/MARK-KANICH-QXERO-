import React from 'react';
import { Invoice, Entity, Currency } from '../types/qxero';
import { formatCurrency } from '../lib/currencies';
import { X, Printer, Download, QrCode, ShieldCheck, Building2, CheckCircle2, Loader2, FileDown } from 'lucide-react';
import { downloadInvoicePdf } from '../lib/generateInvoicePdf';
import confetti from 'canvas-confetti';

interface InvoicePDFModalProps {
  invoice: Invoice | null;
  entity: Entity;
  displayCurrency: Currency;
  onClose: () => void;
}

export const InvoicePDFModal: React.FC<InvoicePDFModalProps> = ({
  invoice,
  entity,
  displayCurrency,
  onClose,
}) => {
  const [isGenerating, setIsGenerating] = React.useState(false);

  if (!invoice) return null;

  const handleGeneratePdf = async () => {
    setIsGenerating(true);
    try {
      await downloadInvoicePdf(invoice, entity, displayCurrency);
      confetti({ particleCount: 35, spread: 50, origin: { y: 0.6 } });
    } catch (err) {
      console.error('Erreur lors de la génération PDF:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadText = () => {
    const textContent = `
=====================================================
MARK KANICH QXERO FINANCIAL OS PRO - FACTURE OFFICIELLE
=====================================================
Facture N° : ${invoice.invoiceNumber}
Date d'émission : ${new Date(invoice.createdAt).toLocaleDateString('fr-FR')}
Date d'échéance : ${new Date(invoice.dueDate).toLocaleDateString('fr-FR')}
Statut : ${invoice.status}

ÉMETTEUR :
${entity.name}
${entity.country}
Compte Stripe Connect : ${entity.stripeAccountId || 'acct_1Oxq88Kj29mZq01'}

CLIENT :
${invoice.clientName}
${invoice.clientEmail}

DÉTAILS DES PRESTATIONS :
${invoice.items.map((i) => `- ${i.description} | Qté: ${i.quantity} | Prix: ${formatCurrency(i.unitPrice, invoice.currency)}`).join('\n')}

TOTAL TTC : ${formatCurrency(invoice.totalAmount, invoice.currency)}
Lien de paiement Stripe : https://checkout.stripe.com/c/pay/${invoice.stripeCheckoutId || 'cs_test_mock'}
=====================================================
    `;
    const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Facture_${invoice.invoiceNumber}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-white text-zinc-900 rounded-3xl shadow-2xl overflow-hidden my-auto border border-zinc-300 print:border-none print:shadow-none print:m-0 print:w-full print:max-w-none">
        {/* Modal Actions Bar (hidden in print) */}
        <div className="px-6 py-4 bg-zinc-950 text-white flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold font-mono uppercase tracking-wider text-emerald-400">
              Aperçu Avant Impression & Export PDF
            </span>
            <span className="text-xs text-zinc-400">| Facture #{invoice.invoiceNumber}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleGeneratePdf}
              disabled={isGenerating}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-xs font-bold text-white transition-all shadow-md shadow-emerald-950/40 disabled:opacity-50 cursor-pointer active:scale-95"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Génération jsPDF...</span>
                </>
              ) : (
                <>
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Générer PDF (jsPDF)</span>
                </>
              )}
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-200 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-zinc-400" />
              <span>Imprimer</span>
            </button>
            <button
              onClick={handleDownloadText}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-200 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>.txt</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors ml-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="p-8 sm:p-12 space-y-8 print:p-8 bg-white" id="printable-invoice">
          {/* Header: Logo Mark Kanich & Facture Title */}
          <div className="flex items-start justify-between border-b border-zinc-200 pb-8 gap-6">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-2xl bg-white p-1 border border-zinc-300 shadow-md shrink-0 flex items-center justify-center">
                <img
                  src="/logo.jpg"
                  alt="Logo officiel Mark Kanich"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h1 className="text-xl font-black text-zinc-950 tracking-tight">
                  MARK KANICH QXERO
                </h1>
                <p className="text-xs font-mono uppercase tracking-widest text-emerald-700 font-bold">
                  FINANCIAL OS PRO
                </p>
                <p className="text-xs text-zinc-500 mt-1 font-medium">{entity.name}</p>
                <p className="text-[11px] text-zinc-400">
                  SIRET / RCCM : CI-ABJ-2026-B-1094 &bull; {entity.country}
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="text-2xl sm:text-3xl font-black text-zinc-950 font-mono tracking-tight block">
                FACTURE
              </span>
              <span className="text-xs font-mono text-zinc-500 block mt-1">
                N° {invoice.invoiceNumber}
              </span>
              <span
                className={`inline-block mt-2 text-[10px] uppercase font-bold font-mono px-3 py-1 rounded-full ${
                  invoice.status === 'PAID'
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-amber-100 text-amber-800 border border-amber-300'
                }`}
              >
                {invoice.status === 'PAID' ? 'FACTURE PAYÉE' : 'EN ATTENTE DE PAIEMENT'}
              </span>
            </div>
          </div>

          {/* Parties: Issuer & Client Info */}
          <div className="grid grid-cols-2 gap-8 text-xs">
            <div className="space-y-1.5 p-4 rounded-2xl bg-zinc-50 border border-zinc-200">
              <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">
                Émetteur
              </span>
              <p className="font-bold text-zinc-900 text-sm">{entity.name}</p>
              <p className="text-zinc-600">Siège social : Plateau, Avenue Chardy, Abidjan / Paris</p>
              <p className="text-zinc-600">Email : facturation@mark-kanich-qxero.com</p>
              <p className="text-zinc-600 font-mono text-[11px]">
                Stripe Express ID : {entity.stripeAccountId || 'acct_1Oxq88Kj29mZq01'}
              </p>
            </div>

            <div className="space-y-1.5 p-4 rounded-2xl bg-zinc-50 border border-zinc-200">
              <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">
                Client / Destinataire
              </span>
              <p className="font-bold text-zinc-900 text-sm">{invoice.clientName}</p>
              <p className="text-zinc-600">Contact : {invoice.clientEmail}</p>
              <p className="text-zinc-500">
                Date d&apos;émission : {new Date(invoice.createdAt).toLocaleDateString('fr-FR')}
              </p>
              <p className="text-zinc-500">
                Date d&apos;échéance : {new Date(invoice.dueDate).toLocaleDateString('fr-FR')}
              </p>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="overflow-hidden rounded-2xl border border-zinc-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-100 text-zinc-700 uppercase font-mono tracking-wider border-b border-zinc-200">
                <tr>
                  <th className="py-3 px-4">Désignation de la prestation</th>
                  <th className="py-3 px-4 text-center">Qté</th>
                  <th className="py-3 px-4 text-right">Prix Unitaire</th>
                  <th className="py-3 px-4 text-right">Total HT</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 text-zinc-800">
                {invoice.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-3.5 px-4 font-medium">{item.description}</td>
                    <td className="py-3.5 px-4 text-center font-mono">{item.quantity}</td>
                    <td className="py-3.5 px-4 text-right font-mono">
                      {formatCurrency(item.unitPrice, invoice.currency)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold">
                      {formatCurrency(item.quantity * item.unitPrice, invoice.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals & Split Payment Breakdown */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-6 pt-2">
            {/* Payment Link QR Code Box */}
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-zinc-50 border border-zinc-200 max-w-sm">
              <div className="w-16 h-16 bg-white p-1 rounded-xl border border-zinc-300 flex items-center justify-center shrink-0">
                <QrCode className="w-14 h-14 text-zinc-900" />
              </div>
              <div className="text-[11px] space-y-1">
                <span className="font-bold text-zinc-900 block flex items-center gap-1 text-xs">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Règlement Sécurisé
                </span>
                <p className="text-zinc-600">
                  Scannez pour payer par Carte Bancaire (Stripe) ou Mobile Money (CinetPay Wave / Orange).
                </p>
              </div>
            </div>

            {/* Total Summary */}
            <div className="w-full sm:w-64 space-y-2 text-xs">
              <div className="flex justify-between text-zinc-600">
                <span>Sous-total HT :</span>
                <span className="font-mono font-bold">
                  {formatCurrency(invoice.totalAmount, invoice.currency)}
                </span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>TVA (0% / Franchise) :</span>
                <span className="font-mono">0,00 {invoice.currency}</span>
              </div>
              <div className="flex justify-between text-sm font-black text-zinc-950 pt-2 border-t-2 border-zinc-900">
                <span>Total Net à Payer :</span>
                <span className="font-mono text-emerald-700">
                  {formatCurrency(invoice.totalAmount, invoice.currency)}
                </span>
              </div>
            </div>
          </div>

          {/* Legal mentions footer */}
          <div className="border-t border-zinc-200 pt-6 text-[10px] text-zinc-400 text-center space-y-1">
            <p>
              MARK KANICH QXERO FINANCIAL OS PRO &bull; Plateforme de split payment Stripe Connect & CinetPay.
            </p>
            <p>
              En cas de retard de paiement, une pénalité égale à 3 fois le taux d&apos;intérêt légal sera exigible ainsi qu&apos;une indemnité forfaitaire pour frais de recouvrement de 40 €.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
