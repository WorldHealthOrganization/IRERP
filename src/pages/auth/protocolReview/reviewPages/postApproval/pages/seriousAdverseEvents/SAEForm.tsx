import {
  POST_APPROVAL_REPORT_TYPES,
  POST_APPROVAL_SAE_REPORT_TYPES,
} from '@/constants/protocols';
import {
  postApprovalReportFormSchema,
  TPostApprovalReportForm,
} from '@/validations/protocol/postApproval.validation';
import FormElements from '@components/Form/Elements';
import { FormValues } from '@hocs/withForm/devTools/FormValues';
import { Button, Card, Grid, Text } from '@mantine/core';
import { useForm } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import dayjs from 'dayjs';
import { useParams } from 'react-router-dom';
import PostApprovalTitleComponent from '../../components/TitleComponent';
import { usePostApprovalReportsMutation } from '../../hooks/usePostApprovalReportMutation';

const SAE_TYPES = Object.values(POST_APPROVAL_SAE_REPORT_TYPES).map((t) => ({
  value: t,
  label: normalizeSnakeCase(t),
}));

export default function SAEForm() {
  const { reportId, id } = useParams<{ reportId?: string; id: string }>();
  const mutation = usePostApprovalReportsMutation();
  const form = useForm<TPostApprovalReportForm>({
    initialValues: {
      protocol: id as ID,
      action_title: '',
      action_details: '',
      sae_report_type: null,
      date_of_initial_report: null,
      date_of_onset_of_sae: null,
      additional_notes: '',
      report_type: POST_APPROVAL_REPORT_TYPES.SAE_REPORT,
      status: 'draft',
    },
    validate: zodResolver(postApprovalReportFormSchema()),
    transformValues(values) {
      values.date_of_initial_report =
        values.sae_report_type === POST_APPROVAL_SAE_REPORT_TYPES.FOLLOWUP
          ? dayjs(values.date_of_initial_report).format('YYYY-MM-DD')
          : null;
      values.date_of_onset_of_sae = dayjs(values.date_of_onset_of_sae).format(
        'YYYY-MM-DD',
      );
      return values;
    },
  });

  function onSubmit(values: TPostApprovalReportForm) {
    mutation.mutate(values);
  }
  const isFollowUp =
    form.getValues().sae_report_type ===
    POST_APPROVAL_SAE_REPORT_TYPES.FOLLOWUP;

  return (
    <Card component="form" onSubmit={form.onSubmit(onSubmit)}>
      <PostApprovalTitleComponent
        title={`${reportId ? 'Update' : 'Add'} Serious Adverse Event`}
        subtitle="You are about to submit the SAE report for your approved protocol. Please review all details before submission."
      />
      <Grid mt="md">
        <Grid.Col>
          <FormElements
            type="text"
            label="SAE Title"
            placeholder="Enter SAE Title"
            {...form.getInputProps('action_title')}
          />
        </Grid.Col>
        <Grid.Col>
          <FormElements
            type="select"
            label="SAE Report Type"
            data={SAE_TYPES}
            placeholder="Select SAE Report Type"
            {...form.getInputProps('sae_report_type')}
          />
        </Grid.Col>
        {isFollowUp && (
          <Grid.Col span={6}>
            <FormElements
              type="date-picker"
              label="Date of Initial Report"
              placeholder="Select Date of Initial Report"
              {...form.getInputProps('date_of_initial_report')}
            />
          </Grid.Col>
        )}
        <Grid.Col span={isFollowUp ? 6 : 12}>
          <FormElements
            type="date-picker"
            label="Date of Onset of SAE"
            placeholder="Select Date of Onset of SAE"
            maxDate={new Date()}
            {...form.getInputProps('date_of_onset_of_sae')}
          />
        </Grid.Col>
        <Grid.Col>
          <FormElements
            type="textarea"
            label="Description of SAE"
            placeholder="Describe the SAE"
            {...form.getInputProps('action_details')}
          />
        </Grid.Col>
        {/* <Grid.Col>
          <Flex justify="space-between" align="center">
            <Text fw={500}>Participant Details</Text>
            <Button
              size="sm"
              variant="outline"
              rightSection={
                <ThemeIcon size="xs" variant="transparent">
                  <IconPlus />
                </ThemeIcon>
              }
            >
              Add Participant
            </Button>
          </Flex>
          <Card bg="gray.0">
            <ParticipantForm<TSAEForm> prefix="participants.0" form={form} />
          </Card>
        </Grid.Col> */}
        <Grid.Col>
          <FormElements
            type="textarea"
            label={
              <>
                Additional Notes{' '}
                <Text fz="xs" c="dimmed" span>
                  (Optional)
                </Text>
              </>
            }
            placeholder="any special instruction or notes for this visit"
            {...form.getInputProps('additional_notes')}
          />
        </Grid.Col>
        <Grid.Col span={6}>
          <Button variant="outline" fullWidth>
            Cancel
          </Button>
        </Grid.Col>
        <Grid.Col span={6}>
          <Button type="submit" fullWidth>
            Draft Serious Adverse Event
          </Button>
        </Grid.Col>
        <FormValues form={form} formState={{}} mode="uncontrolled" />
      </Grid>
    </Card>
  );
}
