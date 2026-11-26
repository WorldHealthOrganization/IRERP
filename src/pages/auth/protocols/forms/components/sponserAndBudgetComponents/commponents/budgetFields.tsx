import { IProtocolForm } from '@/interface/protocol.interface';
import FormElements from '@components/Form/Elements';
import { useDefaultCurrency } from '@hooks/useDefaultCurrency';
import useTranslation from '@hooks/useTranslation';
import { Flex, rem } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import valueExtractor from '@utils/valueExtractor';
import { useEffect } from 'react';
import { getUniqueCurrencyOptions } from '../utils/currency.utils';

interface SelfSponsorBudgetProps {
  form: UseFormReturnType<IProtocolForm>;
  fieldPrefix: string;
}

export default function BudgetFields({
  form,
  fieldPrefix,
}: SelfSponsorBudgetProps) {
  const { t } = useTranslation();

  const currencyCode = useDefaultCurrency();

  const fieldValues = valueExtractor(form.getValues(), fieldPrefix) as {
    estimated_budget_currency?: string;
  };

  const showLocalCurrency =
    fieldValues?.estimated_budget_currency &&
    fieldValues.estimated_budget_currency !== currencyCode;

  const currencyOptions = getUniqueCurrencyOptions();

  useEffect(() => {
    if (showLocalCurrency) {
      form.setFieldValue(`${fieldPrefix}.local_budget_currency`, currencyCode);
    }
  }, [showLocalCurrency, currencyCode, fieldPrefix]);

  return (
    <Flex gap={rem(16)}>
      <FormElements
        type="currency-amount"
        label={t('protocols.steps.sponsorAndBudget.inputs.currency.label')}
        placeholder={t(
          'protocols.steps.sponsorAndBudget.inputs.localCurrency.placeholder',
        )}
        {...form.getInputProps(`${fieldPrefix}.estimated_budget`)}
        // @ts-expect-error fix later
        currencyFieldProps={{
          data: currencyOptions || [],
          ...form.getInputProps(`${fieldPrefix}.estimated_budget_currency`),
        }}
      />
    </Flex>
  );
}
