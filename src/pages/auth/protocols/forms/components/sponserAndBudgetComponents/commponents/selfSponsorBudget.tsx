import { IProtocolForm } from '@/interface/protocol.interface';
import FormElements from '@components/Form/Elements';
import useTranslation from '@hooks/useTranslation';
import { Flex, rem } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { getUniqueCurrencyOptions } from '../utils/currency.utils';

interface SelfSponsorBudgetProps {
  form: UseFormReturnType<IProtocolForm>;
}

export default function SelfSponsorBudget({ form }: SelfSponsorBudgetProps) {
  const { t } = useTranslation();
  const currencyOptions = getUniqueCurrencyOptions();

  return (
    <Flex px={rem(12)}>
      <FormElements
        id="sponsorship_budget.total_budget"
        type="currency-amount"
        label={t('protocols.steps.sponsorAndBudget.inputs.currency.label')}
        placeholder={t(
          'protocols.steps.sponsorAndBudget.inputs.localCurrency.placeholder',
        )}
        {...form.getInputProps(`sponsorship_budget.total_budget`)}
        // @ts-expect-error fix later
        currencyFieldProps={{
          data: currencyOptions || [],
          ...form.getInputProps(`sponsorship_budget.total_budget_currency`),
        }}
      />
    </Flex>
  );
}
