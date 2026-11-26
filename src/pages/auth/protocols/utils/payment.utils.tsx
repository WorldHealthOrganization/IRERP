import { ISponsorAndBudget } from '@/interface/protocol.interface';

export function getCurrencyBasedOnEstimatedBudget(
  sponsorFormValues: ISponsorAndBudget,
) {
  return sponsorFormValues?.is_self_sponsored === 'yes'
    ? sponsorFormValues?.total_budget_currency
    : sponsorFormValues?.sponsors?.find(
        (sponsor) => sponsor?.type === 'primary',
      )?.estimated_budget_currency;
}
