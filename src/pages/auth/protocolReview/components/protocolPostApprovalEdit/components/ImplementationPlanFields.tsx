import { DropdownType } from '@/interface/dropdown.interface';
import { TProtocolEditForm } from '@/validations/protocol/postApproval.validation';
import FormElements from '@components/Form/Elements';
import Translation from '@components/Translation';
import useDropdownOptions from '@hooks/useDropdownOptions';
import useTranslation from '@hooks/useTranslation';
import { Grid } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { addDays, startOfTomorrow } from 'date-fns';
import dayjs from 'dayjs';
import { useEffect } from 'react';

export default function ImplementationPlanFields({
  form,
}: {
  form: UseFormReturnType<TProtocolEditForm>;
}) {
  const { t } = useTranslation();

  const [recruimentOptionsRaw, { isLoading }] = useDropdownOptions({
    type: DropdownType.RECRUITMENT_STATUS,
  });

  const defaultValue = recruimentOptionsRaw.find((option) => {
    return option.key === 'pending';
  })?.value;

  useEffect(() => {
    if (!form.getValues().recruitment_status && defaultValue) {
      form.setFieldValue('recruitment_status', defaultValue);
    }
  }, [defaultValue, isLoading]);

  const enrollmentStartDate = form.getValues().enrollment_start_date;

  const enrollmentCompletionDate = form.getValues().enrollment_completion_date;

  const enrollmentCompletionDateFieldMinValue = addDays(
    new Date(enrollmentStartDate as string),
    1,
  );

  const studyCompletionDateFieldMinValue = addDays(
    new Date(enrollmentCompletionDate as string),
    1,
  );

  return (
    <Grid>
      <Grid.Col span={4}>
        <FormElements
          id="enrollment_start_date"
          type="date-picker"
          placeholder={dayjs().format('MMM DD, YYYY')}
          label={
            <Translation tkey="protocols.steps.implementationPlan.projectTimeline.inputs.anticipatedStartDate.label" />
          }
          minDate={startOfTomorrow()}
          clearable
          {...form.getInputProps(`enrollment_start_date`)}
        />
      </Grid.Col>

      <Grid.Col span={4}>
        <FormElements
          id="enrollment_completion_date"
          type="date-picker"
          placeholder={dayjs().format('MMM DD, YYYY')}
          label={
            <Translation tkey="protocols.steps.implementationPlan.projectTimeline.inputs.anticipatedEndDate.label" />
          }
          disabled={!enrollmentStartDate}
          minDate={enrollmentCompletionDateFieldMinValue}
          clearable
          {...form.getInputProps(`enrollment_completion_date`)}
        />
      </Grid.Col>

      <Grid.Col span={4}>
        <FormElements
          id="study_completion_date"
          type="date-picker"
          placeholder={dayjs().format('MMM DD, YYYY')}
          label={
            <Translation tkey="protocols.steps.implementationPlan.projectTimeline.inputs.anticipatedStudyCompletionDate.label" />
          }
          disabled={!enrollmentCompletionDate}
          minDate={studyCompletionDateFieldMinValue}
          clearable
          {...form.getInputProps(`study_completion_date`)}
        />
      </Grid.Col>
      <Grid.Col span={12}>
        <FormElements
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
          {...form.getInputProps('recruitment_status')}
        />
      </Grid.Col>
    </Grid>
  );
}
