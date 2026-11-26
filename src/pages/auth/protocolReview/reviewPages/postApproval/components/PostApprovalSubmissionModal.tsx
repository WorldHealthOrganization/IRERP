import { POST_APPROVAL_REPORT_TYPES } from '@/constants/protocols';
import { IResponse, IResponseError } from '@/interface/api.interface';
import { ProtocolPostApprovalParams } from '@/interface/protocol.interface';
import { TPostApprovalReportForm } from '@/validations/protocol/postApproval.validation';
import FormGenerator, { TFieldSet } from '@components/Form';
import { FormValues } from '@hocs/withForm/devTools/FormValues';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Button,
  Grid,
  Group,
  rem,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import { modals } from '@mantine/modals';
import { IconX, ReactNode } from '@tabler/icons-react';
import toastError from '@utils/toastError';
import { UploadResponse } from '@utils/uploadFile';
import { useParams } from 'react-router-dom';
import { ZodSchema } from 'zod';
import { postApprovalReportsQueryOptions } from '../hooks/usePostApprovalReports';

interface PostApprovalSubmissionModalProps {
  reportType: POST_APPROVAL_REPORT_TYPES;
  title: ReactNode;
  desc: ReactNode;
  submitButtonLabel: ReactNode;
  fieldSets: TFieldSet[];
  // The modal fills in protocol and report_type
  initialValues: Partial<TPostApprovalReportForm>;
  validationSchema: ZodSchema<TPostApprovalReportForm>;
}

export default function PostApprovalSubmissionModal({
  reportType,
  title,
  desc,
  fieldSets,
  initialValues,
  validationSchema,
  submitButtonLabel,
}: PostApprovalSubmissionModalProps) {
  const { id } = useParams<ProtocolPostApprovalParams>();
  const { t } = useTranslation();
  const submissionMutation = useFetch<
    'post',
    IResponse<TPostApprovalReportForm>
  >(`/protocols/actionable-reports/`, 'post');
  const form = useForm<TPostApprovalReportForm>({
    // Fields not given by the caller start empty; validation catches missing ones
    initialValues: {
      ...initialValues,
      report_type: reportType,
      protocol: id as ID,
    } as TPostApprovalReportForm,
    validate: zodResolver(validationSchema),
  });
  function handleSubmit(data: TPostApprovalReportForm) {
    try {
      const payload = {
        ...data,
        report_type: reportType,
        protocol: id,
        related_files: (data?.related_files as UploadResponse[])?.map(
          (file) => file.id,
        ),
      };
      submissionMutation.mutate(payload, {
        onSuccess: () => {
          queryClient.fetchQuery(
            postApprovalReportsQueryOptions(reportType, {
              filters: `status=requested`,
              protocolId: id,
            }),
          );
          queryClient.refetchQueries(
            postApprovalReportsQueryOptions(reportType, {
              protocolId: id,
            }),
          );
          modals.close('post-approval-submission-modal');
        },
      });
    } catch (err) {
      toastError(err as IResponseError);
    }
  }

  return (
    <form onSubmit={form.onSubmit(handleSubmit)}>
      <Stack gap={rem(16)}>
        <Stack gap={0}>
          <Group justify="space-between">
            <Title order={6} fw={600}>
              {title}
            </Title>
            <ActionIcon
              variant="subtle"
              bg="gray.1"
              c="gray"
              radius="lg"
              p={rem(4)}
              onClick={() => modals.close('post-approval-submission-modal')}
            >
              <IconX size={rem(16)} />
            </ActionIcon>
          </Group>
          <Text fz="caption_l" c="dimmed" fw={400}>
            {desc}
          </Text>
        </Stack>
        <FormGenerator fields={fieldSets} form={form} />
        <Grid w="full" gutter={rem(8)}>
          <Grid.Col span={6}>
            <Button
              variant="default"
              fw={500}
              fz="caption_l"
              type="button"
              size="sm"
              onClick={() => modals.close('post-approval-submission-modal')}
              w="100%"
            >
              {t('common.buttons.cancel')}
            </Button>
          </Grid.Col>
          <Grid.Col span={6}>
            <Button
              variant="filled"
              fw={500}
              fz="caption_l"
              type="submit"
              size="sm"
              w="100%"
              disabled={submissionMutation.isPending}
            >
              {submitButtonLabel || 'Submit'}
            </Button>
          </Grid.Col>
          {import.meta.env.DEV && (
            <FormValues form={form} mode="controlled" formState={{}} />
          )}
        </Grid>
      </Stack>
    </form>
  );
}

export function handleOpenPostApprovalSubmissionModal({
  ...props
}: PostApprovalSubmissionModalProps) {
  modals.open({
    centered: true,
    modalId: 'post-approval-submission-modal',
    withCloseButton: false,
    padding: rem(24),
    size: 'lg',
    children: <PostApprovalSubmissionModal {...props} />,
  });
}
