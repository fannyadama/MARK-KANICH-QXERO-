import { initTRPC, TRPCError } from '@trpc/server';
import type { BankAccount, Currency, Invoice, Transaction } from '../../src/types/qxero';

export interface AnalyticsPrismaClient {
  entity: {
    findUnique: (args: { where: { id: string } }) => Promise<{
      id: string;
      userId: string;
      currency: Currency;
    } | null>;
  };
  invoice: {
    findMany: (args: { where: { entityId: string } }) => Promise<Invoice[]>;
  };
  transaction: {
    findMany: (args: { where: { entityId: string } }) => Promise<Transaction[]>;
  };
  bankAccount: {
    findMany: (args: { where: { entityId: string } }) => Promise<BankAccount[]>;
  };
}

export interface TrpcContext {
  user: {
    id: string;
    email: string;
  } | null;
  prisma: AnalyticsPrismaClient;
}

const t = initTRPC.context<TrpcContext>().create();

export const router = t.router;
export const publicProcedure = t.procedure;

const isAuthed = t.middleware(({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'Authentification requise pour accéder aux analytics financiers.',
    });
  }
  return next({
    ctx: {
      ...ctx,
      user: ctx.user,
    },
  });
});

export const protectedProcedure = t.procedure.use(isAuthed);
