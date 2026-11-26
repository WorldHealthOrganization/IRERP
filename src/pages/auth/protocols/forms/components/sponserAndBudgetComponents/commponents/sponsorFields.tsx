import { FieldsMap } from '@/interface/fields.interface';
import { IProtocolForm } from '@/interface/protocol.interface';
import FormGenerator, { TFieldSet } from '@components/Form';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import { UseFormReturnType } from '@mantine/form';
import { useMemo } from 'react';
import AddressFields from '../../AddressFields';
import { useSponsor } from '../hooks/useSponsor';

type Props = {
  form: UseFormReturnType<IProtocolForm>;
  fieldPrefix: string;
  reduxState: FieldsMap;
};

export default function SponsorFields({
  form,
  fieldPrefix,
  reduxState,
}: Props) {
  const { t } = useTranslation();

  const parts = fieldPrefix.split('.');
  const currentIndex = Number(parts[parts.length - 1]);

  const { sponsorsOptions, getSponsorById } = useSponsor({
    form,
    currentIndex: isNaN(currentIndex) ? undefined : currentIndex,
  });

  const sponsorId =
    form.getValues()?.sponsorship_budget?.sponsors?.[currentIndex]?.sponsor;

  const sponsor = sponsorId ? getSponsorById[sponsorId] : undefined;

  form.watch(`${fieldPrefix}.sponsor`, ({ value }) => {
    const isManualEntry = typeof value === 'string' && isNaN(Number(value));
    const sponsor = getSponsorById[value as string];
    if (!value || isManualEntry) {
      form.setFieldValue(`${fieldPrefix}.name`, isManualEntry ? value : '');
      form.setFieldValue(`${fieldPrefix}.state`, '');
      form.setFieldValue(`${fieldPrefix}.district`, '');
      form.setFieldValue(`${fieldPrefix}.country`, '');
      form.setFieldValue(`${fieldPrefix}.address`, '');
    } else {
      form.setFieldValue(`${fieldPrefix}.name`, sponsor?.name || '');
      form.setFieldValue(`${fieldPrefix}.country`, sponsor?.country || '');
      form.setFieldValue(`${fieldPrefix}.state`, sponsor?.state || '');
      form.setFieldValue(`${fieldPrefix}.district`, sponsor?.district || '');
      form.setFieldValue(`${fieldPrefix}.address`, sponsor?.address || '');
    }
  });

  const fieldSets: TFieldSet[] = useMemo(
    () => [
      {
        fields: [
          {
            id: `${fieldPrefix}.sponsor`,
            reference: 'sponsor',
            type: 'select',
            span: 12,
            withAsterisk: true,
            label: (
              <Translation tkey="protocols.steps.sponsorAndBudget.secondarySponsor.inputs.secondarySponsor.label" />
            ),
            placeholder: t(
              'protocols.steps.sponsorAndBudget.secondarySponsor.inputs.secondarySponsor.placeholder',
            ),
            searchable: true,
            creatable: true,
            data: sponsorsOptions,
          },
          {
            id: `${fieldPrefix}.name`,
            reference: 'name',
            type: 'text',
            span: 12,
            withAsterisk: true,

            label: (
              <Translation tkey="protocols.steps.sponsorAndBudget.secondarySponsor.inputs.secondarySponsorName.label" />
            ),
            description: (
              <Translation tkey="protocols.steps.sponsorAndBudget.secondarySponsor.inputs.secondarySponsorName.desc" />
            ),
            placeholder: t(
              'protocols.steps.sponsorAndBudget.secondarySponsor.inputs.secondarySponsorName.placeholder',
            ),
            disabled: !!sponsor,
          },
          <AddressFields
            withAsterisk
            key={fieldPrefix}
            fieldPrefix={fieldPrefix}
            disabled={!!sponsor}
          />,
        ],
      },
    ],
    [
      form.getValues().sponsorship_budget?.sponsors?.[currentIndex],
      form.getValues().sponsorship_budget?.sponsors?.[currentIndex]?.country,
      form.getValues().sponsorship_budget?.sponsors?.[currentIndex]?.district,
      form.getValues().sponsorship_budget?.sponsors?.[currentIndex]?.state,
      sponsor,
      sponsorsOptions,
      t,
    ],
  );

  return (
    <>
      <FormGenerator form={form} fields={fieldSets} reduxState={reduxState} />
    </>
  );
}
