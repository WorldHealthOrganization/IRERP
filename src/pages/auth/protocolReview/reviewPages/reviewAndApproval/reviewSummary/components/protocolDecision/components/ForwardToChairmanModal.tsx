import { IResponse, IResponseError } from '@/interface/api.interface';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { protocolReViewQueryOptions } from '@/queries/protocolQuery';
import { RootState } from '@/redux/store';
import { TProtocolReviewForm } from '@/validations/protocol/protocolReview.validation';
import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Button,
  Group,
  rem,
  Stack,
  Text,
  Textarea,
  Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import { modals } from '@mantine/modals';
import { overallCommentQueryOptions } from '@pages/auth/protocolReview/hooks/useOverallComment';
import { IconArrowRight, IconX } from '@tabler/icons-react';
import toastError from '@utils/toastError';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import z from 'zod';
import useReviewSummary from '../../../hooks/useReviewSummary';

export default function ForwardToChairmanModal() {
  const { id } = useParams<ProtocolReviewParams>();
  const { t } = useTranslation();
  const userId = useSelector((state: RootState) => state.user?.profile?.id);
  const { status } = useReviewSummary();

  const forwardToChairmanMutation = useFetch<'post', IResponse<unknown>>(
    `/protocols/about/${id}/forward-to-chairman/`,
    'post',
  );

  const form = useForm<TProtocolReviewForm>({
    initialValues: {
      decision: null,
      overall_comment: '',
    },
    validate: zodResolver(
      z.object({
        overall_comment: z.string().min(1, 'Remarks is required'),
      }),
    ),
  });

  function handleSubmit(data: TProtocolReviewForm) {
    try {
      const _payload = {
        reason: data.overall_comment,
      };
      forwardToChairmanMutation.mutate(_payload, {
        onSuccess: () => {
          queryClient.refetchQueries({
            queryKey: protocolReViewQueryOptions(id as ID).queryKey,
          });
          queryClient.fetchQuery(
            overallCommentQueryOptions(userId as ID, id as ID, status),
          );
          modals.close('forward-to-chairman-modal');
        },
      });
    } catch (err) {
      toastError(err as IResponseError);
    }
  }

  return (
    <form onSubmit={form.onSubmit(handleSubmit)}>
      <Stack>
        <Stack gap={0}>
          <Group justify="space-between">
            <Title order={6} fw={600}>
              {t(
                'protocolReview.tabs.review.tabs.reviewSummary.LS.forwardToChairmanModal.title',
              )}
            </Title>
            <ActionIcon
              variant="subtle"
              bg="gray.1"
              c="gray"
              radius="lg"
              p={rem(4)}
              onClick={() => modals.close('forward-to-chairman-modal')}
            >
              <IconX size={rem(16)} />
            </ActionIcon>
          </Group>
          <Text fz="caption_l" c="dimmed" fw={400}>
            {t(
              'protocolReview.tabs.review.tabs.reviewSummary.LS.forwardToChairmanModal.desc',
            )}
          </Text>
        </Stack>

        <Textarea
          label={t('common.labels.remarks')}
          rows={3}
          resize="vertical"
          placeholder={t('common.placeholders.remarks')}
          {...form.getInputProps('overall_comment')}
        />

        <Group justify="flex-end">
          <Button
            variant="filled"
            w="fit-content"
            rightSection={<IconArrowRight size={16} stroke={2} />}
            fw={500}
            fz="body_s"
            type="submit"
          >
            <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.secretary.forwardSubmitterModal.submitButtonLabel" />
          </Button>
        </Group>
      </Stack>
    </form>
  );
}

export function handleOpenForwardToChairmanModal() {
  modals.open({
    centered: true,
    modalId: 'forward-to-chairman-modal',
    withCloseButton: false,
    size: rem(600),
    children: <ForwardToChairmanModal />,
  });
}
