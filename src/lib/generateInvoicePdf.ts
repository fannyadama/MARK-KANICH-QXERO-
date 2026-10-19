import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import { Invoice, Entity, Currency } from '../types/qxero';
import { formatCurrency } from './currencies';

/**
 * Charge une image depuis une URL et la convertit en data URL Base64 pour jsPDF.
 */
async function getBase64ImageFromUrl(imageUrl: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || img.width;
      canvas.height = img.naturalHeight || img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas context non disponible'));
        return;
      }
      ctx.drawImage(img, 0, 0);
      resolve(canvas.toDataURL('image/jpeg', 0.95));
    };
    img.onerror = (e) => {
      reject(e);
    };
    img.src = imageUrl;
  });
}

/**
 * Génère un document PDF professionnel complet avec jsPDF.
 * Comprend le logo Mark Kanich, les coordonnées de l'entité, la table de prestations et le QR code de paiement.
 */
export async function generateInvoicePdf(
  invoice: Invoice,
  entity: Entity,
  displayCurrency: Currency
): Promise<jsPDF> {
  // Créer un document A4 en portrait (210 x 297 mm)
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;

  // 1. Ajouter le logo Mark Kanich
  try {
    const logoDataUrl = await getBase64ImageFromUrl('/logo.jpg');
    // Dessiner le logo carré en 28 x 28 mm
    doc.addImage(logoDataUrl, 'JPEG', margin, margin, 26, 26);
  } catch (err) {
    console.warn('Impossible de charger le logo pour le PDF:', err);
  }

  // 2. Nom de la plateforme & Détails de l'entité émettrice
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(24, 24, 27); // Zinc 900
  doc.text('MARK KANICH QXERO', margin + 30, margin + 6);

  doc.setFontSize(8.5);
  doc.setTextColor(5, 150, 105); // Emerald 600
  doc.text('FINANCIAL OS PRO', margin + 30, margin + 11);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(82, 82, 91); // Zinc 600
  doc.text(`Raison Sociale : ${entity.name}`, margin + 30, margin + 17);
  doc.text(`RCCM / SIRET : CI-ABJ-2026-B-1094 • ${entity.country}`, margin + 30, margin + 22);
  doc.text(`Compte Connecté : ${entity.stripeAccountId || 'acct_1Oxq88Kj29mZq01'}`, margin + 30, margin + 26);

  // 3. Bloc Facture & Métadonnées (Top Right)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(17, 24, 39);
  doc.text('FACTURE', pageWidth - margin, margin + 8, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(`N° ${invoice.invoiceNumber}`, pageWidth - margin, margin + 14, { align: 'right' });

  // Badge Statut
  doc.setFontSize(8.5);
  if (invoice.status === 'PAID') {
    doc.setFillColor(209, 250, 229); // Emerald 100
    doc.setTextColor(6, 95, 70); // Emerald 800
    doc.roundedRect(pageWidth - margin - 35, margin + 18, 35, 6, 2, 2, 'F');
    doc.text('FACTURE PAYÉE', pageWidth - margin - 17.5, margin + 22.2, { align: 'center' });
  } else {
    doc.setFillColor(254, 243, 199); // Amber 100
    doc.setTextColor(146, 64, 14); // Amber 800
    doc.roundedRect(pageWidth - margin - 42, margin + 18, 42, 6, 2, 2, 'F');
    doc.text('EN ATTENTE DE PAIEMENT', pageWidth - margin - 21, margin + 22.2, { align: 'center' });
  }

  // Ligne de séparation
  doc.setDrawColor(228, 228, 231);
  doc.setLineWidth(0.4);
  doc.line(margin, margin + 33, pageWidth - margin, margin + 33);

  // 4. Bloc Adresses / Parties (Émetteur & Client)
  const clientY = margin + 40;

  // Box Client
  doc.setFillColor(244, 244, 245);
  doc.roundedRect(margin, clientY, (contentWidth / 2) - 4, 32, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(113, 113, 122);
  doc.text('ÉMETTEUR / PRESTATAIRE', margin + 4, clientY + 6);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(24, 24, 27);
  doc.text(entity.name, margin + 4, clientY + 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(82, 82, 91);
  doc.text('Plateau, Avenue Chardy, Abidjan / Paris', margin + 4, clientY + 17);
  doc.text('contact@mark-kanich-qxero.com', margin + 4, clientY + 22);
  doc.text(`Passerelle : Stripe Connect & CinetPay XOF`, margin + 4, clientY + 27);

  // Box Destinataire
  const clientBoxX = margin + (contentWidth / 2) + 4;
  doc.setFillColor(244, 244, 245);
  doc.roundedRect(clientBoxX, clientY, (contentWidth / 2) - 4, 32, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(113, 113, 122);
  doc.text('DESTINATAIRE / CLIENT', clientBoxX + 4, clientY + 6);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(24, 24, 27);
  doc.text(invoice.clientName, clientBoxX + 4, clientY + 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(82, 82, 91);
  doc.text(`Email : ${invoice.clientEmail}`, clientBoxX + 4, clientY + 17);
  doc.text(`Date d'émission : ${new Date(invoice.createdAt).toLocaleDateString('fr-FR')}`, clientBoxX + 4, clientY + 22);
  doc.text(`Échéance : ${new Date(invoice.dueDate).toLocaleDateString('fr-FR')}`, clientBoxX + 4, clientY + 27);

  // 5. Tableau des Prestations
  const tableTopY = clientY + 40;

  // Header Tableau
  doc.setFillColor(24, 24, 27); // Dark background
  doc.roundedRect(margin, tableTopY, contentWidth, 8, 2, 2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.text('DESCRIPTION DE LA PRESTATION', margin + 4, tableTopY + 5.5);
  doc.text('QTÉ', margin + 105, tableTopY + 5.5, { align: 'center' });
  doc.text('PRIX UNITAIRE', margin + 140, tableTopY + 5.5, { align: 'right' });
  doc.text('TOTAL HT', pageWidth - margin - 4, tableTopY + 5.5, { align: 'right' });

  // Lignes des articles
  let currentY = tableTopY + 10;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(24, 24, 27);

  invoice.items.forEach((item, index) => {
    // Fond alterné
    if (index % 2 === 0) {
      doc.setFillColor(250, 250, 250);
      doc.rect(margin, currentY - 2, contentWidth, 9, 'F');
    }

    doc.setFont('helvetica', 'bold');
    doc.text(item.description, margin + 4, currentY + 3.5);

    doc.setFont('helvetica', 'normal');
    doc.text(item.quantity.toString(), margin + 105, currentY + 3.5, { align: 'center' });
    doc.text(formatCurrency(item.unitPrice, invoice.currency), margin + 140, currentY + 3.5, { align: 'right' });

    doc.setFont('helvetica', 'bold');
    doc.text(formatCurrency(item.quantity * item.unitPrice, invoice.currency), pageWidth - margin - 4, currentY + 3.5, { align: 'right' });

    currentY += 9;
  });

  // Ligne sous le tableau
  doc.setDrawColor(228, 228, 231);
  doc.setLineWidth(0.3);
  doc.line(margin, currentY, pageWidth - margin, currentY);

  // 6. Section Totaux & Calcul Commission Split
  currentY += 8;

  // Bloc Totaux (à droite)
  const totalsX = pageWidth - margin - 75;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(113, 113, 122);
  doc.text('Sous-total HT :', totalsX, currentY);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(24, 24, 27);
  doc.text(formatCurrency(invoice.totalAmount, invoice.currency), pageWidth - margin, currentY, { align: 'right' });

  currentY += 6;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(113, 113, 122);
  doc.text('TVA (0% / Franchise) :', totalsX, currentY);
  doc.text(`0,00 ${invoice.currency}`, pageWidth - margin, currentY, { align: 'right' });

  currentY += 8;
  doc.setFillColor(244, 244, 245);
  doc.roundedRect(totalsX - 3, currentY - 5, 78, 12, 2, 2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(5, 150, 105); // Emerald 600
  doc.text('TOTAL NET À PAYER :', totalsX, currentY + 2.5);
  doc.text(formatCurrency(invoice.totalAmount, invoice.currency), pageWidth - margin, currentY + 2.5, { align: 'right' });

  // 7. QR Code de Paiement (à gauche)
  const qrSectionY = currentY - 14;
  const paymentLink = `https://checkout.stripe.com/c/pay/${invoice.stripeCheckoutId || 'cs_test_' + invoice.id}`;

  try {
    const qrDataUrl = await QRCode.toDataURL(paymentLink, {
      width: 300,
      margin: 1,
      color: {
        dark: '#18181B',
        light: '#FFFFFF',
      },
    });

    // Box pour QR Code
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, qrSectionY, 95, 34, 3, 3, 'FD');

    // QR Image 26 x 26 mm
    doc.addImage(qrDataUrl, 'PNG', margin + 3, qrSectionY + 4, 26, 26);

    // Explications à côté du QR
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(24, 24, 27);
    doc.text('Règlement Sécurisé en Ligne', margin + 32, qrSectionY + 9);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text('Scannez pour payer par Carte Bancaire', margin + 32, qrSectionY + 15);
    doc.text('(Stripe) ou Mobile Money (Wave, Orange,', margin + 32, qrSectionY + 19.5);
    doc.text('MTN MoMo via CinetPay en Francs CFA).', margin + 32, qrSectionY + 24);

    // Lien interactif cliquable sur tout le bloc QR
    doc.link(margin, qrSectionY, 95, 34, { url: paymentLink });

    doc.setFontSize(7);
    doc.setTextColor(37, 99, 235); // Blue 600
    doc.text('Cliquer ici pour ouvrir le paiement direct', margin + 32, qrSectionY + 29.5);
  } catch (err) {
    console.warn('Erreur génération QR Code:', err);
  }

  // 8. Mentions Légales & Pied de Page
  const footerY = pageHeight - margin - 12;
  doc.setDrawColor(228, 228, 231);
  doc.line(margin, footerY - 4, pageWidth - margin, footerY - 4);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(82, 82, 91);
  doc.text(
    'MARK KANICH QXERO FINANCIAL OS PRO • Système financier d’exploitation multi-devises',
    pageWidth / 2,
    footerY,
    { align: 'center' }
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text(
    'Conforme aux normes de facturation électronique. En cas de retard de paiement, pénalité de 3 fois le taux d’intérêt légal.',
    pageWidth / 2,
    footerY + 4,
    { align: 'center' }
  );
  doc.text(
    `Document généré automatiquement le ${new Date().toLocaleDateString('fr-FR')} • Page 1 / 1`,
    pageWidth / 2,
    footerY + 8,
    { align: 'center' }
  );

  return doc;
}

/**
 * Télécharge directement le PDF généré pour une facture donnée.
 */
export async function downloadInvoicePdf(
  invoice: Invoice,
  entity: Entity,
  displayCurrency: Currency
): Promise<void> {
  const doc = await generateInvoicePdf(invoice, entity, displayCurrency);
  doc.save(`Facture_${invoice.invoiceNumber}.pdf`);
}
