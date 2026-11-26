import { FieldsMap } from '@/interface/fields.interface';
import { IProtocolForm } from '@/interface/protocol.interface';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import { useDefaultCurrency } from '@hooks/useDefaultCurrency';
import { Center, rem } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolFormContext from '@pages/auth/protocols/contexts/protocolFormContext';
import { IconCheck } from '@tabler/icons-react';
import { useEffect } from 'react';
import OutsourcedSponsorsSection from './commponents/OutsourcedSponsorsSection';
import SelfSponsorBudget from './commponents/selfSponsorBudget';

interface SelfSponsorshipSectionProps {
  form: UseFormReturnType<IProtocolForm>;
  reduxState: FieldsMap;
}

const { useProtocolFormContext } = protocolFormContext;

export const SelfSponsorshipSection = ({
  reduxState,
}: SelfSponsorshipSectionProps) => {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const defaultCurrency = useDefaultCurrency();

  // temporary solution
  useEffect(() => {
    const value = form.getValues().sponsorship_budget?.is_self_sponsored;

    if (value === 'no') {
      form.setFieldValue('sponsorship_budget.total_budget', undefined);
    } else if (value === 'yes') {
      form.setFieldValue('sponsorship_budget.is_secondary_sponsor', false);
      form.setFieldValue(
        'sponsorship_budget.sponsors',
        form.getValues().sponsorship_budget?.sponsors?.map((sponsor) => ({
          ...sponsor,
          sponsor: '',
          type: '',
          name: '',
          country: '',
          district: '',
          state: '',
          address: '',
          estimated_budget: undefined,
          estimated_budget_currency: defaultCurrency,
          local_budget: undefined,
          local_budget_currency: defaultCurrency,
        })),
      );
    }
  }, [form.values.sponsorship_budget?.is_self_sponsored]);

  return (
    <>
      <ReduxFormField
        reduxState={reduxState}
        reference="is_self_sponsored"
        id="is_self_sponsored"
        type="segmented"
        w="30%"
        label={
          <Translation tkey="protocols.steps.sponsorAndBudget.inputs.selfSponsored.label" />
        }
        description={
          <Translation tkey="protocols.steps.sponsorAndBudget.inputs.selfSponsored.desc" />
        }
        classNames={{
          root: 'mt-2',
        }}
        data={[
          {
            value: 'yes',
            label: (
              <Center style={{ gap: 10 }}>
                Yes
                {form.getValues().sponsorship_budget?.is_self_sponsored ===
                  'yes' && <IconCheck />}
              </Center>
            ),
          },
          {
            value: 'no',
            label: (
              <Center style={{ gap: 10 }}>
                No
                {form.getValues().sponsorship_budget?.is_self_sponsored ===
                  'no' && <IconCheck />}
              </Center>
            ),
          },
        ]}
        {...form.getInputProps('sponsorship_budget.is_self_sponsored')}
        mb={rem(16)}
      />

      {form.getValues().sponsorship_budget?.is_self_sponsored === 'yes' ? (
        <>
          <SelfSponsorBudget form={form} />
        </>
      ) : (
        <OutsourcedSponsorsSection />
      )}
    </>
  );
};
