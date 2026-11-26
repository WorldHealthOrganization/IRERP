// import currencyCodes from '@/data/currencyCodes.json' assert { type: 'json' };

export type Sponsor = {
  estimated_budget?: string;
  local_budget?: string;
  estimated_budget_currency?: string;
  local_budget_currency?: string;
};

export interface Currency {
  currency_code: string;
}

export const getUniqueCurrencyOptions = () => {
  // const uniqueCurrencyCodes: Currency[] = Array.from(
  //   new Map(currencyCodes.map((c) => [c.currency_code, c])).values(),
  // );
  const allowedCurrencies = ['USD', 'NPR'];

  return allowedCurrencies.map((code) => ({
    value: code,
    label: code,
  }));
};

export function calculateTotalBudget(
  sponsors: Sponsor[],
  localCurrency?: string,
): number {
  return sponsors.reduce((total, sponsor) => {
    const isLocal = sponsor.estimated_budget_currency === localCurrency;
    const budget = parseFloat(
      isLocal ? sponsor.estimated_budget || '0' : sponsor.local_budget || '0',
    );
    return total + (isNaN(budget) ? 0 : budget);
  }, 0);
}

export function formatCurrencyBudget(
  amount: number,
  currencyCode?: string,
): string {
  try {
    const validCurrency =
      currencyCode && currencyCode.trim() !== '' ? currencyCode : 'NPR';

    const formatter = new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: validCurrency,
      maximumFractionDigits: 2,
      currencyDisplay: 'code',
    });

    return formatter.format(amount);
  } catch {
    return `${currencyCode} ${amount.toLocaleString('en-IN')}`;
  }
}
