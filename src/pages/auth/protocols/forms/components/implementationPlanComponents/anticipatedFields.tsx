import { IProtocolForm } from '@/interface/protocol.interface';
import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormGroupField from '@components/Form/ReduxFields/ReduxFormGroupField';
import ReduxFormField from '@components/Form/ReduxFormField';
import Translation from '@components/Translation';
import { Grid, Stack, Text } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { addDays, startOfTomorrow } from 'date-fns';
import dayjs from 'dayjs';
import { useSelector } from 'react-redux';

const { useProtocolFormContext } = protocolForm;

export default function AnticipatedFields() {
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();
  const {
    form: { implementation_plan },
  } = useSelector(selectProtocol);

  const enrollmentStartDate =
    form.getValues().implementation_plan?.enrollment_start_date;

  const enrollmentCompletionDate =
    form.getValues().implementation_plan?.enrollment_completion_date;

  const enrollmentCompletionDateFieldMinValue = addDays(
    new Date(enrollmentStartDate as string),
    1,
  );

  const studyCompletionDateFieldMinValue = addDays(
    new Date(enrollmentCompletionDate as string),
    1,
  );

  return (
    <ReduxFormGroupField
      reference="timeline"
      reduxState={implementation_plan}
      label={
        <Stack gap={0} mb="sm">
          <Text fw={600} fz="body_m">
            <Translation tkey="protocols.steps.implementationPlan.projectTimeline.title" />
          </Text>
          <Text fz="caption_l" c="dimmed">
            <Translation tkey="protocols.steps.implementationPlan.projectTimeline.desc" />
          </Text>
        </Stack>
      }
    >
      <Grid>
        <Grid.Col span={4}>
          <ReduxFormField
            id="implementation_plan.enrollment_start_date"
            type="date-picker"
            placeholder={dayjs().format('MMM DD, YYYY')}
            reference="enrollment_start_date"
            withAsterisk
            reduxState={implementation_plan}
            label={
              <Translation tkey="protocols.steps.implementationPlan.projectTimeline.inputs.anticipatedStartDate.label" />
            }
            helperText={
              <Translation tkey="protocols.steps.implementationPlan.projectTimeline.inputs.anticipatedStartDate.helperText" />
            }
            minDate={startOfTomorrow()}
            clearable
            {...form.getInputProps(`implementation_plan.enrollment_start_date`)}
          />
        </Grid.Col>

        <Grid.Col span={4}>
          <ReduxFormField
            id="implementation_plan.enrollment_completion_date"
            type="date-picker"
            withAsterisk
            placeholder={dayjs().format('MMM DD, YYYY')}
            reduxState={implementation_plan}
            reference="enrollment_completion_date"
            label={
              <Translation tkey="protocols.steps.implementationPlan.projectTimeline.inputs.anticipatedEndDate.label" />
            }
            helperText={
              <Translation tkey="protocols.steps.implementationPlan.projectTimeline.inputs.anticipatedEndDate.helperText" />
            }
            disabled={!enrollmentStartDate}
            minDate={enrollmentCompletionDateFieldMinValue}
            clearable
            {...form.getInputProps(
              `implementation_plan.enrollment_completion_date`,
            )}
          />
        </Grid.Col>

        <Grid.Col span={4}>
          <ReduxFormField
            id="implementation_plan.study_completion_date"
            type="date-picker"
            withAsterisk
            placeholder={dayjs().format('MMM DD, YYYY')}
            reduxState={implementation_plan}
            reference="study_completion_date"
            label={
              <Translation tkey="protocols.steps.implementationPlan.projectTimeline.inputs.anticipatedStudyCompletionDate.label" />
            }
            helperText={
              <Translation tkey="protocols.steps.implementationPlan.projectTimeline.inputs.anticipatedStudyCompletionDate.helperText" />
            }
            disabled={!enrollmentCompletionDate}
            minDate={studyCompletionDateFieldMinValue}
            clearable
            {...form.getInputProps(`implementation_plan.study_completion_date`)}
          />
        </Grid.Col>
      </Grid>
    </ReduxFormGroupField>
  );
}
