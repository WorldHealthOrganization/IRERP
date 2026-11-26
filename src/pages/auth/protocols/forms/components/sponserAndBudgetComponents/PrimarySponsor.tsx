import { selectProtocol } from '@/redux/slices/protocol.slice';
import FormElements from '@components/Form/Elements';
import ReduxFormGroupField from '@components/Form/ReduxFields/ReduxFormGroupField';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import { Group, Paper, rem, Stack, Text } from '@mantine/core';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import SponsorFields from './commponents/sponsorFields';
import { getUniqueCurrencyOptions } from './utils/currency.utils';
import { useDefaultCurrency } from '@hooks/useDefaultCurrency';
import { getEmptySponsor } from './utils/sponsor';

const { useProtocolFormContext } = protocolForm;

export default function PrimarySponsor() {
  const form = useProtocolFormContext();

  const {
    form: { sponsorship_budget },
  } = useSelector(selectProtocol);
  const { t } = useTranslation();
  const currencyOptions = getUniqueCurrencyOptions();

  const isSelfSponsored = form.watch('sponsorship_budget.is_self_sponsored');
  const defaultCurrency = useDefaultCurrency();
  const primarySponsor = getEmptySponsor('primary', defaultCurrency);

  useEffect(() => {
    const sponsors = form.getValues().sponsorship_budget?.sponsors ?? [];
    if (!sponsors.length) {
      form.insertListItem('sponsorship_budget.sponsors', primarySponsor);
    } else {
      form.setFieldValue('sponsorship_budget.sponsors.0.type', 'primary');
    }
  }, [isSelfSponsored]);

  form.watch(
    'sponsorship_budget.sponsors.0.estimated_budget_currency',
    ({ value }: { value: string }) => {
      const sponsors = form.getValues().sponsorship_budget?.sponsors ?? [];

      if (value && sponsors?.length > 1) {
        sponsors.forEach((_: unknown, index: number) => {
          if (index > 0) {
            form.setFieldValue(
              `sponsorship_budget.sponsors.${index}.estimated_budget_currency`,
              value,
            );
          }
        });
      }
    },
  );

  return (
    <>
      <ReduxFormGroupField
        reference="primary_sponsor"
        reduxState={sponsorship_budget}
        label={
          <Text fz="body_m" fw={600} mb={rem(8)}>
            <Translation tkey="protocols.steps.sponsorAndBudget.sponsorShip.title" />
          </Text>
        }
      >
        <Stack mb={rem(16)} gap={0}>
          <Paper bg="gray.0" p={rem(16)}>
            <Stack gap={rem(0)} mb={rem(8)}>
              <Text fz="body_m" fw={500}>
                <Translation tkey="protocols.steps.sponsorAndBudget.sponsorShip.subTitle" />
              </Text>
              <Text fz="caption_l" c="dimmed">
                <Translation tkey="protocols.steps.sponsorAndBudget.sponsorShip.desc" />
              </Text>
            </Stack>
            <SponsorFields
              fieldPrefix="sponsorship_budget.sponsors.0"
              form={form}
              reduxState={sponsorship_budget}
            />
            <Stack>
              <Group mx={rem(12)}>
                <FormElements
                  type="currency-amount"
                  label={t(
                    'protocols.steps.sponsorAndBudget.inputs.currency.label',
                  )}
                  placeholder={t(
                    'protocols.steps.sponsorAndBudget.inputs.localCurrency.placeholder',
                  )}
                  {...form.getInputProps(
                    `sponsorship_budget.sponsors.0.estimated_budget`,
                  )}
                  currencyFieldProps={{
                    data: currencyOptions || [],
                    ...form.getInputProps(
                      `sponsorship_budget.sponsors.0.estimated_budget_currency`,
                    ),
                  }}
                />
              </Group>
              <Stack gap={0}>
                <ReduxFormField
                  reference="sponsorship_budget.sponsors.0.primary_sponsor_file"
                  reduxState={sponsorship_budget}
                  id="sponsorship_budget.sponsors.0.primary_sponsor_file"
                  type="file"
                  label="Sponsor Grant Agreement"
                  arrformat
                  DropzoneProps={{
                    accept: {
                      'application/pdf': ___ACCEPTED_PDF_FILE_EXTENSIONS__,
                      'application/msword': ___ACCEPTED_WORD_FILE_EXTENSIONS__,
                    },
                    multiple: true,
                  }}
                  classNames={{
                    root: '!py-4 !my-0',
                  }}
                  containerClassName="!py-0 !my-0"
                  key={form.key(
                    'sponsorship_budget.sponsors.0.primary_sponsor_file',
                  )}
                  {...form.getInputProps(
                    'sponsorship_budget.sponsors.0.primary_sponsor_file',
                  )}
                  buttonContent={
                    <Translation tkey="protocols.steps.ethicsAndRisk.humanStudyDetails.inputs.compensationPlan.buttonLabel" />
                  }
                />
              </Stack>
            </Stack>
          </Paper>
        </Stack>
      </ReduxFormGroupField>
    </>
  );
}
