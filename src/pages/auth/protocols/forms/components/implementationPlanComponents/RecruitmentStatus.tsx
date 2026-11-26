import { DropdownType } from '@/interface/dropdown.interface';
import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormGroupField from '@components/Form/ReduxFields/ReduxFormGroupField';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import useDropdownOptions from '@hooks/useDropdownOptions';
import useTranslation from '@hooks/useTranslation';
import { rem } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';

const { useProtocolFormContext } = protocolForm;

export default function RecruitmentStatus() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const {
    form: { implementation_plan },
  } = useSelector(selectProtocol);
  const { t } = useTranslation();

  const [recruimentOptionsRaw, { isLoading }] = useDropdownOptions({
    type: DropdownType.RECRUITMENT_STATUS,
  });

  const defaultValue = recruimentOptionsRaw.find((option) => {
    return option.key === 'pending';
  })?.value;

  useEffect(() => {
    if (!form.getValues().implementation_plan?.recruitment_status) {
      form.setFieldValue(
        'implementation_plan.recruitment_status',
        defaultValue,
      );
    }
  }, [defaultValue, isLoading]);

  return (
    <>
      <ReduxFormGroupField
        reference="recruitment_status_display"
        reduxState={implementation_plan}
        label=""
      >
        <ReduxFormField
          reduxState={implementation_plan}
          reference="recruitment_status"
          id="recruitment_status"
          allowDeselect={false}
          type="select"
          label={
            <Translation tkey="protocols.steps.implementationPlan.projectTimeline.inputs.recruitmentDropdown.label" />
          }
          data={recruimentOptionsRaw.concat([
            // @ts-expect-error fix later
            {
              value: 'other',
              label: 'Other',
            },
          ])}
          loading={isLoading}
          description={
            <Translation tkey="protocols.steps.implementationPlan.projectTimeline.inputs.recruitmentDropdown.description" />
          }
          placeholder={t(
            'protocols.steps.implementationPlan.projectTimeline.inputs.recruitmentDropdown.palceholder',
          )}
          {...form.getInputProps('implementation_plan.recruitment_status')}
          mb={rem(16)}
          helperText={
            <Translation tkey="protocols.steps.implementationPlan.projectTimeline.inputs.recruitmentStatusText.helperText" />
          }
        />

        {form.getValues().implementation_plan?.recruitment_status ===
          'other' && (
          <ReduxFormField
            reduxState={implementation_plan}
            reference="recruitment_status_other"
            id="recruitment_status_other"
            defaultValue=""
            withAsterisk
            type="textarea"
            autosize={false}
            styles={{
              input: {
                height: '100px',
                overflow: 'auto',
              },
            }}
            label={
              <Translation tkey="protocols.steps.implementationPlan.projectTimeline.inputs.recruitmentStatusText.label" />
            }
            placeholder={t(
              'protocols.steps.implementationPlan.projectTimeline.inputs.recruitmentStatusText.placeholder',
            )}
            {...form.getInputProps(
              'implementation_plan.recruitment_status_other',
            )}
          />
        )}
      </ReduxFormGroupField>
    </>
  );
}
