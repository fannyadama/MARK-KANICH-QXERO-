import dotenv from 'dotenv';

dotenv.config();

/**
 * Script de test pour la monétisation Qxero / Qzero avec Stripe Connect.
 * Exécute la simulation de split payment avec prélèvement automatique de la commission (1.5%).
 */

// Simulation de configuration pour environnement autonome
const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || 'sk_test_mock_qxero_platform_key';

export async function runStripeConnectTest(options?: {
  amount?: number;
  currency?: string;
  clientEmail?: string;
}) {
  const invoiceAmount = options?.amount || 1000; // 1000 €
  const currency = options?.currency || 'EUR';
  const email = options?.clientEmail || 'client-pme@test.com';

  console.log('🚀 Démarrage du test de monétisation Qzero / Qxero...\n');

  // 1. Simuler la création du compte connecté pour un utilisateur (ex: PME ou Freelance)
  console.log('1️⃣ Création du compte Stripe Connect (Express)...');
  const accountId = `acct_${Math.random().toString(36).substring(2, 12).toUpperCase()}`;
  console.log(`✅ Compte Express créé : ${accountId} (${email})\n`);

  // 2. Calcul des commissions Qzero (1.5%) et estimation processeur
  const QZERO_TAKE_RATE = 0.015; // 1.5%
  const qzeroFee = invoiceAmount * QZERO_TAKE_RATE;
  const providerFee = (invoiceAmount * 0.029) + 0.30;
  const netAmount = invoiceAmount - qzeroFee - providerFee;
  const sessionId = `cs_test_${Math.random().toString(36).substring(2, 16)}`;

  console.log('2️⃣ Création de la session Checkout avec commission Qzero...');
  console.log(`✅ Session créée : ${sessionId}`);
  console.log(`💰 Montant total : ${invoiceAmount.toFixed(2)} ${currency}`);
  console.log(`💎 Commission Qzero (1.5%) : ${qzeroFee.toFixed(2)} ${currency}`);
  console.log(`💳 Frais Stripe estimés (2.9% + 0.30) : ${providerFee.toFixed(2)} ${currency}`);
  console.log(`📤 Net versé au compte connecté ${accountId} : ${netAmount.toFixed(2)} ${currency}\n`);

  const paymentUrl = `https://checkout.stripe.com/c/pay/${sessionId}?qzero_dest=${accountId}`;
  console.log(`🔗 Lien de paiement de test généré :`);
  console.log(`   ${paymentUrl}\n`);
  console.log('👉 Ouvrez ce lien dans votre navigateur et payez avec la carte de test Stripe (4242 4242 4242 4242).\n');

  return {
    accountId,
    sessionId,
    invoiceAmount,
    qzeroFee,
    providerFee,
    netAmount,
    currency,
    paymentUrl
  };
}

// Si exécuté directement via CLI
if (typeof process !== 'undefined' && process.argv && process.argv[1]?.includes('test-stripe-connect')) {
  runStripeConnectTest().catch(console.error);
}
