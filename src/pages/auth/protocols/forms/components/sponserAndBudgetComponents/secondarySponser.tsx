import { selectProtocol } from '@/redux/slices/protocol.slice';
import FormElements from '@components/Form/Elements';
import ReduxFormGroupField from '@components/Form/ReduxFields/ReduxFormGroupField';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import {
  ActionIcon,
  Button,
  Fieldset,
  Group,
  Paper,
  rem,
  Stack,
  Text,
} from '@mantine/core';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { IconPlus, IconX } from '@tabler/icons-react';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import SponsorFields from './commponents/sponsorFields';
import { useDefaultCurrency } from '@hooks/useDefaultCurrency';
import { getEmptySponsor } from './utils/sponsor';

const { useProtocolFormContext } = protocolForm;

export default function SecondarySponsor() {
  const form = useProtocolFormContext();
  const {
    form: { sponsorship_budget },
  } = useSelector(selectProtocol);

  const sponsors = form.getValues().sponsorship_budget?.sponsors || [];
  const { t } = useTranslation();

  const defaultCurrency = useDefaultCurrency();
  const secondarySponsor = getEmptySponsor('secondary', defaultCurrency);
  const isSecondary = form.getValues().sponsorship_budget?.is_secondary_sponsor;

  useEffect(() => {
    if (isSecondary) {
      if (sponsors.length === 1) {
        form.insertListItem('sponsorship_budget.sponsors', secondarySponsor);
      }
    } else {
      for (let i = sponsors.length - 1; i >= 1; i--) {
        form.removeListItem('sponsorship_budget.sponsors', i);
      }
    }
  }, [isSecondary]);

  useEffect(() => {
    const primaryCurrency =
      form.getValues().sponsorship_budget?.sponsors?.[0]
        ?.estimated_budget_currency;

    if (!primaryCurrency) return;

    sponsors.slice(1).forEach((_: unknown, i: number) => {
      const index = i + 1;
      const sponsor = form.getValues().sponsorship_budget?.sponsors?.[index];

      if (sponsor && sponsor.estimated_budget_currency !== primaryCurrency) {
        form.setFieldValue(
          `sponsorship_budget.sponsors.${index}.estimated_budget_currency`,
          primaryCurrency,
        );
      }
    });
  }, [
    form.values.sponsorship_budget?.sponsors?.[0]?.estimated_budget_currency,
    sponsors.length,
  ]);

  const addSecondarySponsor = () =>
    form.insertListItem('sponsorship_budget.sponsors', secondarySponsor);

  const removeSecondarySponsor = (index: number) =>
    form.removeListItem('sponsorship_budget.sponsors', index);
  return (
    <ReduxFormGroupField
      reference="secondary_sponsor"
      reduxState={sponsorship_budget}
      label={
        <Text fz="body_m" fw={600} mb={rem(8)}>
          <Translation
            tkey="protocols.steps.sponsorAndBudget.secondarySponsor.title"
            // @ts-expect-error fix later
            components={{
              Text: <Text c="dimmed" component="span" size="caption_l" />,
            }}
          />
        </Text>
      }
    >
      <ReduxFormField
        reduxState={sponsorship_budget}
        reference="is_secondary_sponsor"
        id="is_secondary_sponsor"
        type="switch"
        label={
          <Translation tkey="protocols.steps.sponsorAndBudget.secondarySponsor.inputs.isSecondarySponsor.label" />
        }
        {...form.getInputProps('sponsorship_budget.is_secondary_sponsor', {
          type: 'checkbox',
        })}
      />

      {isSecondary && (
        <Paper bg="gray.0">
          <Fieldset>
            <Stack gap={rem(16)}>
              {sponsors.slice(1).map((_: unknown, i: number) => {
                const index = i + 1;
                const primaryCurrency =
                  form.getValues().sponsorship_budget?.sponsors?.[0]
                    ?.estimated_budget_currency || '';
                return (
                  <Paper key={index} pos="relative" bg="gray.1" p={rem(16)}>
                    {sponsors.length > 2 && (
                      <ActionIcon
                        variant="subtle"
                        bg="gray.2"
                        color="gray.10"
                        pos="absolute"
                        right={rem(12)}
                        top={rem(16)}
                        onClick={() => removeSecondarySponsor(index)}
                      >
                        <IconX size={16} />
                      </ActionIcon>
                    )}

                    <SponsorFields
                      form={form}
                      fieldPrefix={`sponsorship_budget.sponsors.${index}`}
                      reduxState={sponsorship_budget}
                    />

                    <Stack gap={rem(8)}>
                      <Group mx={rem(12)}>
                        <FormElements
                          type="currency-amount"
                          label={t(
                            'protocols.steps.sponsorAndBudget.inputs.currency.label',
                          )}
                          placeholder={t(
                            'protocols.steps.sponsorAndBudget.inputs.localCurrency.placeholder',
                          )}
                          withAsterisk
                          {...form.getInputProps(
                            `sponsorship_budget.sponsors.${index}.estimated_budget`,
                          )}
                          currencyFieldProps={{
                            disabled: true,
                            data: primaryCurrency
                              ? [
                                  {
                                    value: primaryCurrency,
                                    label: primaryCurrency,
                                  },
                                ]
                              : [],
                            ...form.getInputProps(
                              `sponsorship_budget.sponsors.${index}.estimated_budget_currency`,
                            ),
                          }}
                        />
                      </Group>

                      <Stack gap={0}>
                        <ReduxFormField
                          reference={`sponsorship_budget.sponsors.${index}.primary_sponsor_file`}
                          reduxState={sponsorship_budget}
                          id="sponsorship_budget.sponsors.[index].primary_sponsor_file"
                          type="file"
                          arrformat
                          label="Sponsor Grant Agreement"
                          DropzoneProps={{
                            accept: {
                              'application/pdf':
                                ___ACCEPTED_PDF_FILE_EXTENSIONS__,
                              'application/msword':
                                ___ACCEPTED_WORD_FILE_EXTENSIONS__,
                            },
                            multiple: true,
                          }}
                          classNames={{
                            root: '!py-4 !my-0',
                          }}
                          containerClassName="!p-0 !mx-4 !my-0"
                          key={form.key(
                            `sponsorship_budget.sponsors.${index}.primary_sponsor_file`,
                          )}
                          {...form.getInputProps(
                            `sponsorship_budget.sponsors.${index}.primary_sponsor_file`,
                          )}
                          buttonContent={
                            <Translation tkey="protocols.steps.ethicsAndRisk.humanStudyDetails.inputs.compensationPlan.buttonLabel" />
                          }
                        />
                      </Stack>
                    </Stack>
                  </Paper>
                );
              })}
            </Stack>
          </Fieldset>

          <Button
            leftSection={<IconPlus />}
            variant="outline"
            fz="caption_l"
            onClick={addSecondarySponsor}
          >
            <Translation tkey="protocols.steps.sponsorAndBudget.secondarySponsor.btnText" />
          </Button>
        </Paper>
      )}
    </ReduxFormGroupField>
  );
}
