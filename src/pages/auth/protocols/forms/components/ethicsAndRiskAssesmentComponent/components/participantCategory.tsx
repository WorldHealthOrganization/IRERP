import { DropdownType } from '@/interface/dropdown.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import useDropdownOptions from '@hooks/useDropdownOptions';
import useTranslation from '@hooks/useTranslation';

import { Center } from '@mantine/core';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { IconCheck } from '@tabler/icons-react';
import { useSelector } from 'react-redux';
const { useProtocolFormContext } = protocolForm;
export function ParticipantCategory() {
  const form = useProtocolFormContext();
  const {
    form: { ethics },
  } = useSelector(selectProtocol);
  const { t } = useTranslation();

  const [participantCategoryOptions] = useDropdownOptions({
    type: DropdownType.PARTICIPANT_CATEGORIES,
  });

  const notApplicableOption = participantCategoryOptions.find(
    (option) => option.key === 'not-applicable',
  );
  const participantCategoryOptionsWithOther =
    participantCategoryOptions?.concat({
      value: 'OTHER',
      key: 'OTHER',
      label: 'Other',
    });
  const visibleParticipantCategory =
    form.getValues().ethics?.has_human_subjects === 'yes';

  return (
    <>
      {visibleParticipantCategory && (
        <>
          <ReduxFormField
            reference="participant_category"
            reduxState={ethics}
            id="ethics.participant_category"
            type="multi-select"
            description={
              <Translation tkey="protocols.steps.ethicsAndRisk.humanStudyDetails.inputs.participantInvolved.desc" />
            }
            label={
              <Translation tkey="protocols.steps.ethicsAndRisk.humanStudyDetails.inputs.participantInvolved.label" />
            }
            placeholder={t(
              'protocols.steps.ethicsAndRisk.humanStudyDetails.inputs.participantInvolved.placeholder',
            )}
            helperText={
              <Translation tkey="protocols.steps.ethicsAndRisk.humanStudyDetails.inputs.participantInvolved.helperText" />
            }
            clearable
            data={participantCategoryOptionsWithOther}
            key={form.key('ethics.participant_category')}
            {...form.getInputProps('ethics.participant_category')}
            onChange={(value: string[]) => {
              let updatedValues = [...value];
              if (
                !!notApplicableOption?.value &&
                value?.pop() === notApplicableOption?.value
              ) {
                form.setFieldValue('ethics.participant_category', [
                  notApplicableOption?.value,
                ]);
                return;
              }
              updatedValues = updatedValues?.filter(
                (v) => v !== notApplicableOption?.value,
              );

              form.setFieldValue('ethics.participant_category', updatedValues);
            }}
          />
          {form.getValues().ethics?.participant_category?.includes('OTHER') && (
            <ReduxFormField
              id="ethics.other_participant_category"
              reduxState={ethics}
              reference="other_participant_category"
              type="text"
              withAsterisk
              maxLength={255}
              label={
                <Translation tkey="protocols.steps.ethicsAndRisk.consentAndRisk.inputs.participantCategoriesOther.label" />
              }
              placeholder={t(
                'protocols.steps.ethicsAndRisk.consentAndRisk.inputs.consentObtainerSpecify.placeholder',
              )}
              {...form.getInputProps('ethics.other_participant_category')}
            />
          )}
          <ReduxFormField
            reference="has_safeguard"
            reduxState={ethics}
            id="has_safeguard"
            type="segmented"
            className="w-1/2 mt-2"
            w="30%"
            label={
              <Translation tkey="protocols.steps.ethicsAndRisk.humanStudyDetails.inputs.vulnerablePopulation.label" />
            }
            data={[
              {
                value: 'yes',
                label: (
                  <Center style={{ gap: 10 }}>
                    Yes
                    {form.getValues().ethics?.has_safeguard === 'yes' && (
                      <IconCheck />
                    )}
                  </Center>
                ),
              },
              {
                value: 'no',
                label: (
                  <Center style={{ gap: 10 }}>
                    No
                    {form.getValues().ethics?.has_safeguard === 'no' && (
                      <IconCheck />
                    )}
                  </Center>
                ),
              },
            ]}
            description={
              <Translation tkey="protocols.steps.ethicsAndRisk.humanStudyDetails.inputs.vulnerablePopulation.desc" />
            }
            key={form.key('ethics.has_safeguard')}
            {...form.getInputProps('ethics.has_safeguard')}
          />
        </>
      )}
    </>
  );
}
