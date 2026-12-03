import React, { useState } from 'react';
import {
  FolderTree,
  FileCode,
  Copy,
  Check,
  X,
  Database,
  Server,
  Smartphone,
  Cpu,
  Layers,
  BarChart3,
} from 'lucide-react';

interface ArchitectureDocsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ArchitectureDocsModal: React.FC<ArchitectureDocsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [activeCodeTab, setActiveCodeTab] = useState<'prisma' | 'stripe' | 'analytics' | 'ai' | 'mobile' | 'infra'>('prisma');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const codeSnippets: Record<string, { title: string; filename: string; code: string }> = {
    prisma: {
      title: 'Prisma Database Schema',
      filename: 'packages/db/schema.prisma',
      code: `datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client { provider = "prisma-client-js" }

model User {
  id            String    @id @default(cuid())
  email         String    @unique
  passwordHash  String    @map("password_hash")
  fullName      String    @map("full_name")
  entities      Entity[]
  referralCode  ReferralCode?
  createdAt     DateTime  @default(now())
}

model Entity {
  id                String    @id @default(cuid())
  userId            String    @map("user_id")
  name              String
  type              String    // COMPANY, FREELANCE
  currency          String    @default("XOF") // EUR, USD, XOF
  stripeAccountId   String?   @unique
  stripeOnboarded   Boolean   @default(false)
  bankAccounts      BankAccount[]
  transactions      Transaction[]
  invoices          Invoice[]
  user              User      @relation(fields: [userId], references: [id])
}

model PaymentIntent {
  id               String    @id @default(cuid())
  invoiceId        String?   @unique
  entityId         String
  amount           Decimal   @db.Decimal(15, 2)
  currency         String    @default("XOF")
  provider         String    // STRIPE, PAYSTACK, CINETPAY
  providerFee      Decimal   @db.Decimal(15, 2)
  qzeroFee         Decimal   @db.Decimal(15, 2) // 1.5% take rate
  netAmount        Decimal   @db.Decimal(15, 2)
  status           String    // PENDING, SUCCEEDED
  createdAt        DateTime  @default(now())
}`,
    },
    analytics: {
      title: 'tRPC Analytics Router (Revenus & Croissance)',
      filename: 'packages/api/routers/analytics.ts',
      code: `import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';
import { aggregateTransactionsAndInvoices } from '../../../src/lib/analytics';

export const analyticsRouter = router({
  getMonthlyRevenueGrowth: protectedProcedure
    .input(z.object({
      entityId: z.string().min(1),
      displayCurrency: z.enum(['EUR', 'XOF', 'USD']).default('EUR'),
      months: z.number().int().min(3).max(24).default(6),
    }))
    .query(async ({ input, ctx }) => {
      const [invoices, transactions, bankAccounts] = await Promise.all([
        ctx.prisma.invoice.findMany({ where: { entityId: input.entityId } }),
        ctx.prisma.transaction.findMany({ where: { entityId: input.entityId } }),
        ctx.prisma.bankAccount.findMany({ where: { entityId: input.entityId } }),
      ]);
      return aggregateTransactionsAndInvoices({
        invoices, transactions, bankAccounts,
        sourceCurrency: input.displayCurrency,
        displayCurrency: input.displayCurrency,
        months: input.months,
      });
    }),
});`,
    },
    stripe: {
      title: 'tRPC Stripe Connect Router & 1.5% Take Rate',
      filename: 'packages/api/routers/stripe.ts',
      code: `import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2023-10-16' });

export const stripeRouter = router({
  createConnectAccount: protectedProcedure
    .input(z.object({ entityId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const account = await stripe.accounts.create({
        type: 'express',
        country: 'FR',
        capabilities: { card_payments: { requested: true }, transfers: { requested: true } },
      });
      return { url: accountLink.url };
    }),

  createInvoiceCheckout: protectedProcedure
    .input(z.object({ invoiceId: z.string(), entityId: z.string() }))
    .mutation(async ({ input }) => {
      const QZERO_TAKE_RATE = 0.015; // 1.5% commission
      const applicationFeeAmount = Math.round(invoice.totalAmount * 100 * QZERO_TAKE_RATE);

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        mode: 'payment',
        payment_intent_data: {
          application_fee_amount: applicationFeeAmount, // Compte plateforme Qzero
          transfer_data: { destination: invoice.entity.stripeAccountId }, // Compte utilisateur
        },
      });
      return { url: session.url };
    }),
});`,
    },
    ai: {
      title: 'AI Expense Categorization Router',
      filename: 'packages/api/routers/ai.ts',
      code: `export const aiRouter = router({
  categorize: protectedProcedure
    .input(z.object({ transactionId: z.string(), entityId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const tx = await ctx.prisma.transaction.findUnique({ where: { id: input.transactionId } });
      
      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{
          role: "user",
          content: \`Catégorise cette dépense pro: "\${tx.description}". Réponds en JSON: {"category": "string", "confidence": 0.95}\`
        }],
        response_format: { type: "json_object" }
      });

      const result = JSON.parse(response.choices[0].message.content);
      return await ctx.prisma.transaction.update({
        where: { id: tx.id },
        data: {
          category: result.category,
          aiConfidence: result.confidence,
          status: result.confidence > 0.9 ? 'RECONCILED' : 'PENDING'
        }
      });
    }),
});`,
    },
    mobile: {
      title: 'React Native Swipe To Reconcile',
      filename: 'apps/mobile/app/reconcile.tsx',
      code: `import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';

export default function SwipeToReconcile({ transaction }) {
  const translateX = useSharedValue(0);
  const gesture = Gesture.Pan()
    .onUpdate((e) => (translateX.value = e.translationX))
    .onEnd((e) => {
      if (Math.abs(e.translationX) > 100) {
        translateX.value = withSpring(e.translationX > 0 ? 500 : -500);
        // Appeler l'API pour valider/rejeter
      } else {
        translateX.value = withSpring(0);
      }
    });

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={{ transform: [{ translateX }] }}>
        <Text>{transaction.description}</Text>
        <Text>{transaction.amount} €</Text>
      </Animated.View>
    </GestureDetector>
  );
}`,
    },
    infra: {
      title: 'CI/CD GitHub Actions & Monorepo Deploy',
      filename: 'infra/.github/workflows/deploy.yml',
      code: `name: Qxero Production Deploy
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Run Security Audit (Snyk)
        run: npm run audit
      - name: Run E2E Tests (Playwright)
        run: npm run test:e2e
      - name: Deploy Web to Vercel
        run: npx vercel deploy --prod --token=$VERCEL_TOKEN
      - name: Deploy Mobile to Expo (EAS)
        run: eas build --platform all --non-interactive`,
    },
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(codeSnippets[activeCodeTab].code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-4xl h-[85vh] rounded-3xl bg-zinc-900 border border-zinc-700 shadow-2xl flex flex-col overflow-hidden">
        {/* Top Header */}
        <div className="px-6 py-4 bg-zinc-950 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
              <FolderTree className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-base font-bold text-white">
                Architecture & Spécification Monorepo <code className="text-emerald-400 font-mono">qxero/</code>
              </h3>
              <p className="text-xs text-zinc-400">
                Next.js 15, Expo React Native, Prisma PostgreSQL, tRPC Routers & Stripe Connect
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex items-center gap-1 px-6 py-2.5 bg-zinc-900 border-b border-zinc-800 overflow-x-auto text-xs">
          {(
            [
              ['prisma', 'Database Schema (Prisma)', Database],
              ['stripe', 'Stripe Connect Router (1.5%)', Server],
              ['analytics', 'Analytics Router (tRPC)', BarChart3],
              ['ai', 'AI Categorizer (OpenAI)', Cpu],
              ['mobile', 'Swipe Gesture (React Native)', Smartphone],
              ['infra', 'CI/CD Workflows', Layers],
            ] as const
          ).map(([key, label, Icon]) => (
            <button
              key={key}
              onClick={() => setActiveCodeTab(key)}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl font-medium transition-all ${
                activeCodeTab === key
                  ? 'bg-zinc-800 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
              }`}
            >
              <Icon className="w-3.5 h-3.5 text-indigo-400" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Code Content */}
        <div className="flex-1 overflow-hidden flex flex-col bg-zinc-950">
          <div className="px-6 py-2 bg-zinc-900/60 border-b border-zinc-800/60 flex items-center justify-between text-xs font-mono">
            <span className="text-indigo-400 font-medium">
              {codeSnippets[activeCodeTab].filename}
            </span>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copié' : 'Copier'}</span>
            </button>
          </div>

          <pre className="flex-1 p-6 font-mono text-xs text-zinc-300 overflow-y-auto leading-relaxed select-text">
            <code>{codeSnippets[activeCodeTab].code}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};
