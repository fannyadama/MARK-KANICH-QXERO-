import React, { useState } from 'react';
import { Invoice, Entity, Currency } from '../types/qxero';
import { formatCurrency, convertAmount } from '../lib/currencies';
import {
  FileText,
  Plus,
  Send,
  Zap,
  CheckCircle,
  ExternalLink,
  ShieldCheck,
  CreditCard,
  Building,
  Smartphone,
  Copy,
  Check,
  Loader2,
  X,
  Sparkles,
  ArrowRight,
  Printer,
  FileDown,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { InvoicePDFModal } from './InvoicePDFModal';
import { downloadInvoicePdf } from '../lib/generateInvoicePdf';

interface InvoicesAndSplitPaymentsProps {
  entity: Entity;
  displayCurrency: Currency;
  onInvoicePaid: (
    invoiceId: string,
    feeAmount: number,
    netAmount: number,
    provider?: 'STRIPE' | 'PAYSTACK' | 'CINETPAY'
  ) => void;
  onCreateInvoice: (invoice: Partial<Invoice>) => void;
}

export const InvoicesAndSplitPayments: React.FC<InvoicesAndSplitPaymentsProps> = ({
  entity,
  displayCurrency,
  onInvoicePaid,
  onCreateInvoice,
}) => {
  const [selectedInvoiceForPayment, setSelectedInvoiceForPayment] = useState<Invoice | null>(null);
  const [selectedProvider, setSelectedProvider] = useState<'STRIPE' | 'PAYSTACK' | 'CINETPAY'>('STRIPE');
  const [paystackChannel, setPaystackChannel] = useState<'momo' | 'orange' | 'wave' | 'card'>('momo');
  const [mobileMoneyPhone, setMobileMoneyPhone] = useState('+225 07 08 19 42 10');
  const [selectedInvoiceForPdf, setSelectedInvoiceForPdf] = useState<Invoice | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState<string | null>(null);
  const [generatingPdfId, setGeneratingPdfId] = useState<string | null>(null);
  const [downloadedInvoiceMsg, setDownloadedInvoiceMsg] = useState<string | null>(null);

  const handleGeneratePdf = async (invoice: Invoice) => {
    setGeneratingPdfId(invoice.id);
    try {
      await downloadInvoicePdf(invoice, entity, displayCurrency);
      setDownloadedInvoiceMsg(`Facture ${invoice.invoiceNumber} générée et téléchargée avec succès via jspdf !`);
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
      });
      setTimeout(() => {
        setDownloadedInvoiceMsg(null);
      }, 4000);
    } catch (err) {
      console.error('Erreur lors de la génération PDF:', err);
    } finally {
      setGeneratingPdfId(null);
    }
  };

  // New Invoice Form state
  const [newClientName, setNewClientName] = useState('');
  const [newClientEmail, setNewClientEmail] = useState('');
  const [newAmount, setNewAmount] = useState('1000');
  const [newDescription, setNewDescription] = useState('Prestation de services informatiques & Conseil');

  const QZERO_TAKE_RATE = 0.015; // 1.5%

  const calculateFees = (
    amount: number,
    provider: 'STRIPE' | 'PAYSTACK' | 'CINETPAY' = 'STRIPE'
  ) => {
    const qzeroFee = amount * QZERO_TAKE_RATE;
    let providerFee = 0;
    if (provider === 'STRIPE') {
      providerFee = amount * 0.029 + (entity.currency === 'XOF' ? 200 : 0.30);
    } else if (provider === 'PAYSTACK') {
      providerFee = amount * 0.015 + (entity.currency === 'XOF' ? 100 : 0.15);
    } else {
      providerFee = amount * 0.02;
    }
    const netAmount = amount - qzeroFee - providerFee;
    return { qzeroFee, providerFee, netAmount };
  };

  const handleCopyLink = (invoice: Invoice) => {
    const link = invoice.paystackRef
      ? `https://checkout.paystack.com/${invoice.paystackRef}`
      : `https://checkout.stripe.com/pay/${invoice.stripeCheckoutId || 'cs_test_qxero_' + invoice.id}`;
    navigator.clipboard.writeText(link);
    setCopiedLink(invoice.id);
    setTimeout(() => setCopiedLink(null), 2500);
  };

  const handleSimulatePayment = (invoice: Invoice) => {
    setSelectedInvoiceForPayment(invoice);
    setSelectedProvider(entity.currency === 'XOF' ? 'PAYSTACK' : 'STRIPE');
    setPaymentSuccess(false);
    setIsProcessingPayment(false);
  };

  const executeCheckoutPayment = () => {
    if (!selectedInvoiceForPayment) return;
    setIsProcessingPayment(true);

    const { qzeroFee, netAmount } = calculateFees(
      selectedInvoiceForPayment.totalAmount,
      selectedProvider
    );

    setTimeout(() => {
      setIsProcessingPayment(false);
      setPaymentSuccess(true);
      onInvoicePaid(selectedInvoiceForPayment.id, qzeroFee, netAmount, selectedProvider);

      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors:
          selectedProvider === 'PAYSTACK'
            ? ['#06B6D4', '#10B981', '#34D399']
            : ['#6366F1', '#10B981', '#34D399'],
      });

      setTimeout(() => {
        setSelectedInvoiceForPayment(null);
        setPaymentSuccess(false);
      }, 2500);
    }, 1600);
  };

  const handleSubmitNewInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(newAmount);
    if (!amountNum || amountNum <= 0) return;

    onCreateInvoice({
      invoiceNumber: `INV-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      entityId: entity.id,
      clientName: newClientName || 'Client Entreprise',
      clientEmail: newClientEmail || 'contact@client.com',
      totalAmount: amountNum,
      currency: entity.currency,
      status: 'PENDING',
      stripeCheckoutId: `cs_test_${Math.random().toString(36).substring(2, 12)}`,
      createdAt: new Date().toISOString(),
      dueDate: new Date(Date.now() + 15 * 86400000).toISOString(),
      items: [
        {
          description: newDescription || 'Prestation professionnelle',
          quantity: 1,
          unitPrice: amountNum,
        },
      ],
    });

    setShowCreateModal(false);
    setNewClientName('');
    setNewClientEmail('');
    setNewAmount('1000');
  };

  return (
    <div className="space-y-6">
      {/* Commission Qxero Value Proposition Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-950/70 via-zinc-900 to-emerald-950/40 p-6 border border-indigo-900/40 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-mono text-[11px] font-bold border border-indigo-500/30">
                MONÉTISATION & SPLIT PAYMENTS
              </span>
              <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Stripe Connect, Paystack &amp; CinetPay Ready
              </span>
            </div>
            <h3 className="text-xl font-bold text-white">
              Facturation Intelligente &amp; Prélèvement Automatique (1.5%)
            </h3>
            <p className="text-xs text-zinc-300 max-w-2xl leading-relaxed">
              Dès qu&apos;un client paie en ligne via Stripe Connect, Paystack (Subaccounts &amp; Mobile Money) ou CinetPay,
              MARK KANICH QXERO FINANCIAL OS PRO prélève automatiquement sa commission de <strong>1.5%</strong> (<code className="text-indigo-300 font-mono">application_fee_amount</code>)
              et transfère le solde net directement sur le compte bancaire de votre entité.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {entity.invoices.length > 0 && (
              <button
                onClick={() => handleGeneratePdf(entity.invoices[0])}
                disabled={generatingPdfId === entity.invoices[0].id}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700/80 font-bold text-xs transition-all active:scale-95 shrink-0 cursor-pointer"
                title="Générer et télécharger la dernière facture en PDF officiel (jsPDF)"
              >
                {generatingPdfId === entity.invoices[0].id ? (
                  <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                ) : (
                  <FileDown className="w-4 h-4 text-emerald-400" />
                )}
                <span>Générer PDF ({entity.invoices[0].invoiceNumber})</span>
              </button>
            )}

            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-semibold text-xs shadow-lg shadow-indigo-600/30 transition-all active:scale-95 shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Créer une nouvelle facture
            </button>
          </div>
        </div>
      </div>

      {/* Notification toast when PDF is downloaded */}
      {downloadedInvoiceMsg && (
        <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 text-xs flex items-center justify-between shadow-xl shadow-emerald-950/40 animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="font-semibold">{downloadedInvoiceMsg}</span>
          </div>
          <span className="text-[11px] font-mono text-emerald-400 bg-emerald-900/60 px-2.5 py-1 rounded-lg border border-emerald-700/50">
            Document jsPDF Téléchargé
          </span>
        </div>
      )}

      {/* Invoices List */}
      <div className="rounded-3xl bg-zinc-900/80 border border-zinc-800 overflow-hidden shadow-2xl">
        <div className="p-5 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-indigo-400" />
            <h4 className="text-sm font-bold text-white">Factures Émises</h4>
            <span className="text-xs text-zinc-500 font-mono">({entity.invoices.length})</span>
          </div>

          <div className="text-xs text-zinc-400 flex items-center gap-3">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" /> Payée
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400" /> En attente
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-950/80 text-zinc-400 uppercase font-mono tracking-wider border-b border-zinc-800">
              <tr>
                <th className="py-3.5 px-4">Numéro</th>
                <th className="py-3.5 px-4">Client</th>
                <th className="py-3.5 px-4">Montant Total</th>
                <th className="py-3.5 px-4">Commission Qxero (1.5%)</th>
                <th className="py-3.5 px-4">Net Vendeur</th>
                <th className="py-3.5 px-4">Statut</th>
                <th className="py-3.5 px-4 text-right">Facture PDF & Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {entity.invoices.map((inv) => {
                const { qzeroFee, netAmount } = calculateFees(inv.totalAmount);
                const isPaid = inv.status === 'PAID';

                return (
                  <tr
                    key={inv.id}
                    className={`hover:bg-zinc-800/30 transition-colors ${
                      isPaid ? 'bg-emerald-950/10' : ''
                    }`}
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-white">
                      {inv.invoiceNumber}
                      <div className="text-[10px] text-zinc-500 font-normal">
                        Émise le {new Date(inv.createdAt).toLocaleDateString('fr-FR')}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-zinc-200">{inv.clientName}</div>
                      <div className="text-[11px] text-zinc-500">{inv.clientEmail}</div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-white font-mono text-sm">
                      {formatCurrency(
                        convertAmount(inv.totalAmount, inv.currency, displayCurrency),
                        displayCurrency
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-indigo-300 font-semibold">
                      {formatCurrency(
                        convertAmount(qzeroFee, inv.currency, displayCurrency),
                        displayCurrency
                      )}
                      <div className="text-[10px] text-zinc-500 font-normal">Auto-split 1.5%</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-emerald-400 font-bold">
                      {formatCurrency(
                        convertAmount(netAmount, inv.currency, displayCurrency),
                        displayCurrency
                      )}
                      <div className="text-[10px] text-zinc-500 font-normal">Versé sur compte</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider font-mono ${
                          isPaid
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* Direct jsPDF Generator & Downloader button */}
                        <button
                          onClick={() => handleGeneratePdf(inv)}
                          disabled={generatingPdfId === inv.id}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600/25 to-teal-600/25 hover:from-emerald-600/40 hover:to-teal-600/40 border border-emerald-500/40 text-emerald-300 hover:text-white text-xs font-bold transition-all shadow-sm active:scale-95 disabled:opacity-50 cursor-pointer"
                          title="Générer et télécharger la facture PDF officielle avec le logo Mark Kanich et le QR Code"
                        >
                          {generatingPdfId === inv.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                          ) : (
                            <FileDown className="w-3.5 h-3.5 text-emerald-400" />
                          )}
                          <span>Générer PDF</span>
                        </button>

                        {/* Preview modal button */}
                        <button
                          onClick={() => setSelectedInvoiceForPdf(inv)}
                          className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                          title="Aperçu & Impression"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>

                        {isPaid ? (
                          <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-semibold">
                            <CheckCircle className="w-4 h-4" />
                            <span>Encaissée</span>
                          </div>
                        ) : (
                          <>
                            <button
                              onClick={() => handleCopyLink(inv)}
                              className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors"
                              title="Copier le lien Stripe"
                            >
                              {copiedLink === inv.id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>

                            <button
                              onClick={() => handleSimulatePayment(inv)}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold transition-all active:scale-95 shadow-md shadow-indigo-900/30 cursor-pointer"
                            >
                              <Zap className="w-3.5 h-3.5" />
                              Payer (Split Demo)
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interactive Checkout Modal Simulator (Stripe / Paystack / CinetPay) */}
      {selectedInvoiceForPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-lg rounded-3xl bg-zinc-900 border border-zinc-700 p-6 sm:p-8 shadow-2xl space-y-5 my-auto">
            <button
              onClick={() => setSelectedInvoiceForPayment(null)}
              className="absolute top-5 right-5 p-2 rounded-full bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Modal Header */}
            <div>
              <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider">
                {selectedProvider === 'PAYSTACK' ? (
                  <Building className="w-4 h-4 text-cyan-400" />
                ) : selectedProvider === 'CINETPAY' ? (
                  <Smartphone className="w-4 h-4 text-amber-400" />
                ) : (
                  <CreditCard className="w-4 h-4 text-indigo-400" />
                )}
                <span
                  className={
                    selectedProvider === 'PAYSTACK'
                      ? 'text-cyan-400'
                      : selectedProvider === 'CINETPAY'
                      ? 'text-amber-400'
                      : 'text-indigo-400'
                  }
                >
                  {selectedProvider === 'PAYSTACK'
                    ? 'Passerelle Paystack Subaccount & Mobile Money'
                    : selectedProvider === 'CINETPAY'
                    ? 'Passerelle CinetPay Mobile Money (UEMOA)'
                    : 'Passerelle Stripe Connect Split Payment'}
                </span>
              </div>
              <h3 className="text-2xl font-black text-white mt-1">
                Paiement de la facture {selectedInvoiceForPayment.invoiceNumber}
              </h3>
              <p className="text-xs text-zinc-400 mt-1">
                Destinataire : <strong className="text-white">{entity.name}</strong> (Compte :{' '}
                <code className="text-emerald-400 font-mono text-[11px]">
                  {selectedProvider === 'PAYSTACK'
                    ? entity.paystackSubaccountId || 'ACCT_p398xb710'
                    : selectedProvider === 'CINETPAY'
                    ? entity.cinetpayMerchantId || 'CP_M_99824_CI'
                    : entity.stripeAccountId || 'acct_1Oxq88Kj29mZq01'}
                </code>
                )
              </p>
            </div>

            {/* Payment Processor Selector */}
            <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-zinc-950 border border-zinc-800 text-xs">
              <button
                type="button"
                onClick={() => setSelectedProvider('STRIPE')}
                className={`py-2 px-2 rounded-xl font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  selectedProvider === 'STRIPE'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                Stripe
              </button>
              <button
                type="button"
                onClick={() => setSelectedProvider('PAYSTACK')}
                className={`py-2 px-2 rounded-xl font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  selectedProvider === 'PAYSTACK'
                    ? 'bg-cyan-600 text-white shadow-md'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Building className="w-3.5 h-3.5" />
                Paystack
              </button>
              <button
                type="button"
                onClick={() => setSelectedProvider('CINETPAY')}
                className={`py-2 px-2 rounded-xl font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  selectedProvider === 'CINETPAY'
                    ? 'bg-amber-600 text-white shadow-md'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                CinetPay
              </button>
            </div>

            {/* Financial Breakdown Card */}
            <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-2.5 text-xs">
              <div className="flex justify-between items-center text-zinc-300">
                <span>Montant à débiter du client :</span>
                <span className="font-bold text-white font-mono text-sm">
                  {formatCurrency(selectedInvoiceForPayment.totalAmount, selectedInvoiceForPayment.currency)}
                </span>
              </div>
              <div className="flex justify-between items-center text-indigo-300 pt-2 border-t border-zinc-800/80">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Commission plateforme Qxero (1.5%) :
                </span>
                <span className="font-bold font-mono">
                  {formatCurrency(
                    calculateFees(selectedInvoiceForPayment.totalAmount, selectedProvider).qzeroFee,
                    selectedInvoiceForPayment.currency
                  )}
                </span>
              </div>
              <div className="flex justify-between items-center text-zinc-400">
                <span>
                  {selectedProvider === 'PAYSTACK'
                    ? 'Frais Paystack Mobile Money (1.5%) :'
                    : selectedProvider === 'CINETPAY'
                    ? 'Frais opérateur CinetPay (2.0%) :'
                    : 'Frais processeur Stripe (2.9% + 0.30) :'}
                </span>
                <span className="font-mono">
                  {formatCurrency(
                    calculateFees(selectedInvoiceForPayment.totalAmount, selectedProvider).providerFee,
                    selectedInvoiceForPayment.currency
                  )}
                </span>
              </div>
              <div className="flex justify-between items-center text-emerald-400 font-bold pt-2 border-t border-zinc-800/80 text-sm">
                <span>Net versé au client sur son compte :</span>
                <span className="font-mono">
                  {formatCurrency(
                    calculateFees(selectedInvoiceForPayment.totalAmount, selectedProvider).netAmount,
                    selectedInvoiceForPayment.currency
                  )}
                </span>
              </div>
            </div>

            {/* Payment Instrument Mock */}
            {selectedProvider === 'STRIPE' ? (
              <div className="p-4 rounded-2xl bg-zinc-800/40 border border-zinc-700/60 space-y-3">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span className="font-medium">Numéro de carte de test</span>
                  <span className="text-[10px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full font-mono">
                    Stripe Test Mode
                  </span>
                </div>
                <div className="flex items-center gap-2 p-3 rounded-xl bg-zinc-950 border border-zinc-700 text-sm font-mono text-zinc-200">
                  <CreditCard className="w-4 h-4 text-zinc-400" />
                  <span>4242 •••• •••• 4242</span>
                  <span className="ml-auto text-xs text-zinc-500 font-sans">12/28 • 123</span>
                </div>
                <p className="text-[11px] text-zinc-500">
                  Déclenchera l&apos;événement webhook Stripe :{' '}
                  <code className="text-zinc-300 font-mono">checkout.session.completed</code>
                </p>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-zinc-800/40 border border-zinc-700/60 space-y-3">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span className="font-medium">Canal Mobile Money / Local</span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${
                      selectedProvider === 'PAYSTACK'
                        ? 'bg-cyan-500/20 text-cyan-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {selectedProvider === 'PAYSTACK' ? 'Paystack Split Live/Test' : 'CinetPay UEMOA'}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-1.5 text-[11px]">
                  {(
                    [
                      ['momo', 'MTN MoMo'],
                      ['orange', 'Orange'],
                      ['wave', 'Wave'],
                      ['card', 'Carte'],
                    ] as const
                  ).map(([chId, chLabel]) => (
                    <button
                      key={chId}
                      type="button"
                      onClick={() => setPaystackChannel(chId)}
                      className={`py-1.5 rounded-lg font-semibold border transition-colors cursor-pointer ${
                        paystackChannel === chId
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {chLabel}
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  value={mobileMoneyPhone}
                  onChange={(e) => setMobileMoneyPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-xs font-mono text-zinc-200 focus:outline-none focus:border-cyan-500"
                  placeholder="Numéro Mobile Money (+225 / +221 / +233...)"
                />
                <p className="text-[11px] text-zinc-500">
                  {selectedProvider === 'PAYSTACK' ? (
                    <>
                      Déclenchera le webhook Paystack (HMAC SHA-512) :{' '}
                      <code className="text-cyan-300 font-mono">charge.success</code>
                    </>
                  ) : (
                    <>
                      Déclenchera la notification IPN CinetPay :{' '}
                      <code className="text-amber-300 font-mono">PAYMENT_ACCEPTED</code>
                    </>
                  )}
                </p>
              </div>
            )}

            {/* Submit Action */}
            <button
              disabled={isProcessingPayment || paymentSuccess}
              onClick={executeCheckoutPayment}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white font-bold text-sm shadow-xl shadow-emerald-950/40 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              {isProcessingPayment ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Traitement du split payment ({selectedProvider})...
                </>
              ) : paymentSuccess ? (
                <>
                  <CheckCircle className="w-4 h-4 text-emerald-300" />
                  Paiement réussi ! Webhook {selectedProvider} traité.
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4" />
                  Confirmer via {selectedProvider} ({formatCurrency(selectedInvoiceForPayment.totalAmount, selectedInvoiceForPayment.currency)})
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Create New Invoice Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg rounded-3xl bg-zinc-900 border border-zinc-700 p-6 sm:p-8 shadow-2xl space-y-6">
            <button
              onClick={() => setShowCreateModal(false)}
              className="absolute top-5 right-5 p-2 rounded-full bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <h3 className="text-xl font-bold text-white">Nouvelle Facture Proforma / Vente</h3>
              <p className="text-xs text-zinc-400 mt-1">
                Génère instantanément un lien de paiement Stripe Connect avec split automatique.
              </p>
            </div>

            <form onSubmit={handleSubmitNewInvoice} className="space-y-4 text-xs">
              <div>
                <label className="block text-zinc-300 font-medium mb-1.5">Nom du client ou entreprise</label>
                <input
                  type="text"
                  required
                  placeholder="ex: Nexus Technologies SARL"
                  value={newClientName}
                  onChange={(e) => setNewClientName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-medium mb-1.5">Email du client</label>
                <input
                  type="email"
                  required
                  placeholder="client@entreprise.com"
                  value={newClientEmail}
                  onChange={(e) => setNewClientEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-medium mb-1.5">Description de la prestation</label>
                <input
                  type="text"
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-medium mb-1.5">
                  Montant total ({entity.currency})
                </label>
                <input
                  type="number"
                  min="1"
                  step="any"
                  required
                  value={newAmount}
                  onChange={(e) => setNewAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white text-sm font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Commission Preview */}
              <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1.5">
                <div className="flex justify-between text-zinc-400">
                  <span>Commission Qxero (1.5%) :</span>
                  <span className="font-mono text-indigo-400 font-bold">
                    {formatCurrency(calculateFees(parseFloat(newAmount) || 0).qzeroFee, entity.currency)}
                  </span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Net estimé pour votre entité :</span>
                  <span className="font-mono text-emerald-400 font-bold">
                    {formatCurrency(calculateFees(parseFloat(newAmount) || 0).netAmount, entity.currency)}
                  </span>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 text-white font-bold"
                >
                  Générer la facture
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Invoice PDF Preview & Print Modal */}
      <InvoicePDFModal
        invoice={selectedInvoiceForPdf}
        entity={entity}
        displayCurrency={displayCurrency}
        onClose={() => setSelectedInvoiceForPdf(null)}
      />
    </div>
  );
};
