import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import FormGenerator, { TFieldSet } from '@components/Form';
import HelperText from '@components/Form/helperText';
import Translation from '@components/Translation';
import useTranslation from '@hooks/useTranslation';
import { Center } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolFormContext from '@pages/auth/protocols/contexts/protocolFormContext';
import { IconCheck } from '@tabler/icons-react';
import spreadOnCondition from '@utils/spreadOnCondition';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
const { useProtocolFormContext } = protocolFormContext;

export function ConflictOfInterest() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const { t } = useTranslation();

  const {
    form: { ethics },
  } = useSelector(selectProtocol);

  form.watch('ethics.has_conflict_of_interest', ({ value }) => {
    if (value !== 'yes') {
      form.setFieldValue('ethics.declaration_of_coi', '');
    }
  });

  const fieldSets: TFieldSet[] = useMemo(
    () => [
      {
        fields: [
          {
            span: 12,
            id: 'ethics.has_conflict_of_interest',
            type: 'segmented',
            label: (
              <Translation tkey="protocols.steps.ethicsAndRisk.conflictOfInterest.inputs.conflictInterest.label" />
            ),
            data: [
              {
                value: 'yes',
                label: (
                  <Center style={{ gap: 10 }}>
                    Yes
                    {form.getValues().ethics?.has_conflict_of_interest ===
                      'yes' && <IconCheck />}
                  </Center>
                ),
              },
              {
                value: 'not_sure',
                label: (
                  <Center style={{ gap: 10 }}>
                    Not Sure
                    {form.getValues().ethics?.has_conflict_of_interest ===
                      'not_sure' && <IconCheck />}
                  </Center>
                ),
              },
              {
                value: 'no',
                label: (
                  <Center style={{ gap: 10 }}>
                    No
                    {form.getValues().ethics?.has_conflict_of_interest ===
                      'no' && <IconCheck />}
                  </Center>
                ),
              },
            ],
            placeholder: 'Select risk level',
          },

          ...(spreadOnCondition(
            form.getValues().ethics?.has_conflict_of_interest === 'yes',
            [
              {
                span: 12,
                id: 'ethics.declaration_of_coi',
                type: 'textarea',
                label: (
                  <Translation tkey="protocols.steps.ethicsAndRisk.conflictOfInterest.inputs.conflictOfInterest.label" />
                ),
                placeholder: t(
                  'protocols.steps.ethicsAndRisk.conflictOfInterest.inputs.conflictOfInterest.placeholder',
                ),
                validateOnChange: (value: string) => {
                  if (value.trimEnd().split(' ').length < 200) {
                    return true;
                  }
                  return false;
                },
              },
              <HelperText
                helperText={
                  <Translation tkey="protocols.steps.ethicsAndRisk.conflictOfInterest.inputs.conflictOfInterest.helperText" />
                }
              />,
            ],
          ) as []),
        ],
      },
    ],
    [form.getValues().ethics?.has_conflict_of_interest, t],
  );

  return <FormGenerator reduxState={ethics} form={form} fields={fieldSets} />;
}
