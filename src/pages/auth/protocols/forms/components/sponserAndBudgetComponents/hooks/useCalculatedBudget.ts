import { IProtocolForm } from '@/interface/protocol.interface';
import { useDefaultCurrency } from '@hooks/useDefaultCurrency';
import { UseFormReturnType } from '@mantine/form';
import { useEffect, useState } from 'react';
import {
  calculateTotalBudget,
  formatCurrencyBudget,
  Sponsor,
} from '../utils/currency.utils';

export function useCalculatedBudget(form: UseFormReturnType<IProtocolForm>) {
  const fallbackCurrency = useDefaultCurrency();
  const [displayBudget, setDisplayBudget] = useState('0');

  useEffect(() => {
    const values = form.getValues()?.sponsorship_budget;

    const sponsors: Sponsor[] = Array.isArray(values?.sponsors)
      ? (values?.sponsors as Sponsor[])
      : [];

    const primaryCurrency =
      values?.is_self_sponsored === 'no'
        ? sponsors?.[0]?.estimated_budget_currency || fallbackCurrency
        : values?.total_budget_currency || fallbackCurrency;

    let total = 0;

    if (values?.is_self_sponsored === 'yes') {
      total = values?.total_budget || 0;
    } else {
      total = calculateTotalBudget(sponsors, primaryCurrency);
    }

    const formatted = formatCurrencyBudget(total, primaryCurrency);
    setDisplayBudget(formatted);
  }, [
    form.values.sponsorship_budget?.is_self_sponsored,
    form.values.sponsorship_budget?.total_budget,
    form.values.sponsorship_budget?.total_budget_currency,
    form.values.sponsorship_budget?.sponsors,
    fallbackCurrency,
  ]);

  return displayBudget;
}
