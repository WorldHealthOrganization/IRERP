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
import valueExtractor from '@utils/valueExtractor';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
const { useProtocolFormContext } = protocolFormContext;

export function ConflictOfInterest({ fieldKey }: { fieldKey: string }) {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const { t } = useTranslation();

  const {
    form: { research_team },
  } = useSelector(selectProtocol);

  const hasConflictOfInterest = valueExtractor(
    form.getValues(),
    `${fieldKey}.has_conflict_of_interest`,
  );

  form.watch(`${fieldKey}.has_conflict_of_interest`, ({ value }) => {
    if (value !== 'yes') {
      form.setFieldValue(`${fieldKey}.declaration_of_coi`, '');
    }
  });

  const fieldSets: TFieldSet[] = useMemo(
    () => [
      {
        fields: [
          {
            span: 12,
            id: `${fieldKey}.has_conflict_of_interest`,
            type: 'segmented',
            label: (
              <Translation tkey="protocols.steps.researchTeams.conflictOfInterest.label" />
            ),
            data: [
              {
                value: 'yes',
                label: (
                  <Center style={{ gap: 10 }}>
                    Yes
                    {hasConflictOfInterest === 'yes' && <IconCheck />}
                  </Center>
                ),
              },
              {
                value: 'not_sure',
                label: (
                  <Center style={{ gap: 10 }}>
                    Not Sure
                    {hasConflictOfInterest === 'not_sure' && <IconCheck />}
                  </Center>
                ),
              },
              {
                value: 'no',
                label: (
                  <Center style={{ gap: 10 }}>
                    No
                    {hasConflictOfInterest === 'no' && <IconCheck />}
                  </Center>
                ),
              },
            ],
            placeholder: 'Select risk level',
          },

          ...(spreadOnCondition(hasConflictOfInterest === 'yes', [
            {
              span: 12,
              id: `${fieldKey}.declaration_of_coi`,
              type: 'textarea',
              label: (
                <Translation tkey="protocols.steps.researchTeams.conflictOfInterest.declarationOfCoi.label" />
              ),
              placeholder: t(
                'protocols.steps.researchTeams.conflictOfInterest.declarationOfCoi.placeholder',
              ),
            },
            <HelperText
              helperText={
                <Translation tkey="protocols.steps.researchTeams.conflictOfInterest.declarationOfCoi.helperText" />
              }
            />,
          ]) as []),
        ],
      },
    ],
    [hasConflictOfInterest, t],
  );

  return (
    <FormGenerator reduxState={research_team} form={form} fields={fieldSets} />
  );
}
