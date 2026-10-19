import { Currency } from '../types/qxero';

// Taux indicatifs de conversion
export const FX_RATES: Record<Currency, number> = {
  EUR: 1.0,
  XOF: 655.957, // 1 EUR = 655.957 XOF (Franc CFA)
  USD: 1.08,    // 1 EUR = 1.08 USD
};

export function formatCurrency(amount: number, currency: Currency = 'EUR'): string {
  if (currency === 'XOF') {
    return new Intl.NumberFormat('fr-FR', {
      maximumFractionDigits: 0,
    }).format(amount) + ' FCFA';
  }

  if (currency === 'USD') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2,
    }).format(amount);
  }

  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 2,
  }).format(amount);
}

export function convertAmount(amount: number, from: Currency, to: Currency): number {
  if (from === to) return amount;
  // Convert to base EUR first
  const inEur = amount / FX_RATES[from];
  return inEur * FX_RATES[to];
}
