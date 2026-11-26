import { ProtocolPostApprovalParams } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import {
  assignReviewerSchema,
  TAssignReviewer,
  TReviewer,
} from '@/validations/protocol/reviewAndRenewal.validation';
import FormElements from '@components/Form/Elements';
import HelperText from '@components/Form/helperText';
import ProfileAvatar from '@components/profile/viewProfile';
import withForm from '@hocs/withForm';
import queryClient from '@libs/queryClient';
import { Button, Divider, em, Group, rem, Stack, Text } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { kebabToSnakeCase } from '@utils/stringUtils';
import toastError from '@utils/toastError';
import { t } from '@utils/translation';
import dayjs from 'dayjs';
import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import AssignedReviewersModalHeader from './components/AssignReviewerModalHeader';

interface ReviewerFormProps {
  form: UseFormReturnType<TAssignReviewer>;
  row: TReviewer;
  reportId?: ID;
}

function ReviewerForm({ form, row, reportId }: ReviewerFormProps) {
  const { id, reportType } = useParams<ProtocolPostApprovalParams>();
  const [, { isLoading, isPending }] = useProtocolReview({
    protocolId: id as ID,
  });
  // A report id means a post-approval report is being reviewed. Do not use
  // the protocol status: an amendment under review moves it out of approved,
  // which sent report reviewers to the amendment submission.
  const isReportReview = !!reportId;

  useEffect(() => {
    if (id && !isReportReview) {
      form.setFieldValue('protocol', id);
    }
    if (row?.id) {
      form.setFieldValue('reviewer', row.id as ID);
    }
    if (isReportReview) {
      form.setFieldValue('report_type', kebabToSnakeCase(reportType as string));
      form.setFieldValue('actionable_report', reportId);
    }
  }, [row?.id, id, isLoading, isPending]);

  return (
    <Stack>
      <AssignedReviewersModalHeader
        title={
          <ProfileAvatar
            src={row?.image}
            alt={row?.fullname}
            radius="full"
            userId={row?.id as ID}
            size={em(40)}
            name={row?.fullname}
            detailsSlot={
              <Text c="dimmed" fz="caption_m" fw={400}>
                {row?.email}
              </Text>
            }
          />
        }
        modalId="reviewerForm"
      />

      <Stack gap={0}>
        <FormElements
          id="deadline"
          type="date-picker"
          label="Deadline"
          minDate={dayjs().add(1, 'day').toDate()}
          {...form.getInputProps('deadline')}
        />
        <HelperText helperText="Deadline will always be 2 weeks from assigned date. Assign date is set by default to today's date." />
      </Stack>

      <FormElements
        id="allow_access_research_team"
        type="checkbox"
        label="Allow access to research team and contact information?"
        {...form.getInputProps('allow_access_research_team', {
          type: 'checkbox',
        })}
      />

      <FormElements
        id="allow_access_sponsor"
        type="checkbox"
        label="Allow access to sponsor and budget ?"
        {...form.getInputProps('allow_access_sponsor', {
          type: 'checkbox',
        })}
      />

      {!isReportReview && (
        <FormElements
          id="assign_remarks"
          type="textarea"
          label="Remarks"
          placeholder="Type your remarks"
          {...form.getInputProps('assign_remarks')}
        />
      )}
      <Divider my={rem(8)} />
      <Group justify="flex-end">
        <Button variant="filled" size="sm" type="submit" w="fit-content">
          {t(
            'protocolReview.tabs.review.tabs.reviewSummary.assignSecretaryFields.submitButtonLabel',
          )}
        </Button>
      </Group>
    </Stack>
  );
}

const ReviewerAssignForm = withForm<
  TAssignReviewer,
  { row: TReviewer; reportId?: ID }
>({
  url: '/protocols/reviewers/',
  mode: 'controlled',
  initialValues: {
    deadline: dayjs().add(2, 'week').toDate().toDateString(),
    assign_remarks: 'Please review this protocol and provide your feedback.',
    protocol: '',
    reviewer: '',
    allow_access_research_team: false,
    allow_access_sponsor: false,
  },
  validationSchema: assignReviewerSchema,
  transformData(data) {
    const assignReviewer = {
      ...data,
      deadline: data.deadline
        ? dayjs(data.deadline).format('YYYY-MM-DD')
        : null,
    };
    return assignReviewer;
  },
  containerProps: {
    p: 0,
  },
  submitButton: { custom: true },
  postSubmissionOptions: {
    onSuccess: async () => {
      notifications.show({
        color: 'green',
        title: 'Success!',
        message: 'Reviewer assigned successfully.',
        withCloseButton: true,
      });
      modals.close('reviewerForm');
      // Show the new reviewer and the updated review state without a reload
      queryClient.invalidateQueries({
        predicate: ({ queryKey }) => {
          const key = String(queryKey[0] ?? '');
          return (
            key === 'dwarf-protocol-object' ||
            key.includes('/protocols/reviewers') ||
            key.includes('actionable-report')
          );
        },
      });
    },
    onError: (error) => {
      if (!error?.error) return;
      toastError(error.error);
    },
  },
})({ Component: ReviewerForm });

export default function ReviewerFormModal({
  row,
  reportId,
}: {
  row: TReviewer;
  reportId?: ID;
}) {
  return (
    <ReviewerAssignForm
      submitUrl={
        reportId
          ? '/protocols/actionable-report-reviewers/'
          : '/protocols/reviewers/'
      }
      row={row}
      reportId={reportId}
    />
  );
}

export function handleReviewerFormModal(row: TReviewer, reportId?: ID) {
  modals.open({
    centered: true,
    withCloseButton: false,
    size: rem(600),
    modalId: 'reviewerForm',
    children: <ReviewerFormModal row={row} reportId={reportId} />,
  });
}
