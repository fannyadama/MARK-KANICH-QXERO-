import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { router, protectedProcedure } from '../trpc';
import { aggregateTransactionsAndInvoices } from '../../../src/lib/analytics';

const CurrencyEnum = z.enum(['EUR', 'XOF', 'USD']);

export const analyticsRouter = router({
  /**
   * Aggregates monthly revenue, expenses, net cash flow, and MoM growth percentage
   * from Transaction and Invoice records for a given entity.
   */
  getMonthlyRevenueGrowth: protectedProcedure
    .input(
      z.object({
        entityId: z.string().min(1),
        displayCurrency: CurrencyEnum.default('EUR'),
        months: z.number().int().min(3).max(24).default(6),
      })
    )
    .query(async ({ input, ctx }) => {
      const entity = await ctx.prisma.entity.findUnique({
        where: { id: input.entityId },
      });

      if (!entity || entity.userId !== ctx.user.id) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Entité introuvable ou accès non autorisé.',
        });
      }

      const [invoices, transactions, bankAccounts] = await Promise.all([
        ctx.prisma.invoice.findMany({ where: { entityId: input.entityId } }),
        ctx.prisma.transaction.findMany({ where: { entityId: input.entityId } }),
        ctx.prisma.bankAccount.findMany({ where: { entityId: input.entityId } }),
      ]);

      return aggregateTransactionsAndInvoices({
        invoices,
        transactions,
        bankAccounts,
        sourceCurrency: entity.currency,
        displayCurrency: input.displayCurrency,
        months: input.months,
      });
    }),

  /**
   * Returns aggregated collection breakdown by payment gateway (Stripe Connect, Paystack, CinetPay)
   * and invoice collection statistics.
   */
  getProviderPerformance: protectedProcedure
    .input(
      z.object({
        entityId: z.string().min(1),
        displayCurrency: CurrencyEnum.default('EUR'),
      })
    )
    .query(async ({ input, ctx }) => {
      const entity = await ctx.prisma.entity.findUnique({
        where: { id: input.entityId },
      });

      if (!entity || entity.userId !== ctx.user.id) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Entité introuvable ou accès non autorisé.',
        });
      }

      const [invoices, transactions, bankAccounts] = await Promise.all([
        ctx.prisma.invoice.findMany({ where: { entityId: input.entityId } }),
        ctx.prisma.transaction.findMany({ where: { entityId: input.entityId } }),
        ctx.prisma.bankAccount.findMany({ where: { entityId: input.entityId } }),
      ]);

      const aggregated = aggregateTransactionsAndInvoices({
        invoices,
        transactions,
        bankAccounts,
        sourceCurrency: entity.currency,
        displayCurrency: input.displayCurrency,
        months: 6,
      });

      return {
        byProvider: aggregated.byProvider,
        collectionRatePct: aggregated.summary.collectionRatePct,
        averageInvoiceValue: aggregated.summary.averageInvoiceValue,
      };
    }),
});

export type AnalyticsRouter = typeof analyticsRouter;
