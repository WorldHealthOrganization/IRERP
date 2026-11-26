export type SponsorType = 'primary' | 'secondary';

// Pure helper: callers pass the default currency from useDefaultCurrency()
export function getEmptySponsor(type: SponsorType, defaultCurrency: string) {
  return {
    sponsor: '',
    type,
    name: '',
    country: '',
    state: '',
    district: '',
    address: '',
    estimated_budget_currency: defaultCurrency,
    estimated_budget: '',
    local_budget: '',
    local_budget_currency: '',
  };
}
