import { PROTOCOL_DECISION_TYPES } from '@/constants/protocols';
import { IResponse, IResponseError } from '@/interface/api.interface';
import {
  IProtocolReviewer,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import { protocolReViewQueryOptions } from '@/queries/protocolQuery';
import { RootState } from '@/redux/store';
import {
  protocolReviewFormSchema,
  TProtocolReviewForm,
} from '@/validations/protocol/protocolReview.validation';
import Translation from '@components/Translation';
import { FormValues } from '@hocs/withForm/devTools/FormValues';
import useFetch from '@hooks/useFetch';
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
import { protocolReviewerQueryOptions } from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import { IconArrowRight, IconX } from '@tabler/icons-react';
import toastError from '@utils/toastError';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import useReviewSummary from '../../../hooks/useReviewSummary';

export default function ForwardChairmanToLSModal({
  decision,
}: {
  decision?: PROTOCOL_DECISION_TYPES;
}) {
  const { id } = useParams<ProtocolReviewParams>();
  const userId = useSelector((state: RootState) => state.user?.profile?.id);
  const { status, isChairman } = useReviewSummary();
  const forwardToLeadSecretaryMutation = useFetch<
    'post',
    IResponse<IProtocolReviewer>
  >(`/protocols/about/${id}/approve/`, 'post', {
    enabled: !!id,
  });

  const form = useForm<TProtocolReviewForm>({
    initialValues: {
      decision: decision,
      overall_comment: '',
    },
    validate: zodResolver(protocolReviewFormSchema(true)),
  });

  function handleSubmit(data: TProtocolReviewForm) {
    const _payload = {
      decision: data.decision,
      comment: data.overall_comment,
    };
    try {
      forwardToLeadSecretaryMutation.mutate(_payload, {
        onSuccess: () => {
          queryClient.refetchQueries({
            queryKey: protocolReViewQueryOptions(id as ID).queryKey,
          });
          queryClient.fetchQuery({
            queryKey: protocolReviewerQueryOptions(
              id as ID,
              {
                enabled: !!isChairman,
              },
              `reviewer=${userId}`,
            ).queryKey,
          });
          queryClient.fetchQuery(
            overallCommentQueryOptions(userId as ID, id as ID, status),
          );
          modals.close('forward-to-chairman-to-ls-modal');
        },
      });
    } catch (err) {
      toastError(err as IResponseError);
    }
  }

  return (
    <>
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack>
          <Stack gap={0}>
            <Group justify="space-between">
              <Title order={6} fw={600}>
                <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.secretary.forwardLSModal.title" />
              </Title>
              <ActionIcon
                variant="subtle"
                bg="gray.1"
                c="gray"
                radius="lg"
                p={rem(4)}
                onClick={() => modals.close('forward-to-chairman-to-ls-modal')}
              >
                <IconX size={rem(16)} />
              </ActionIcon>
            </Group>
            <Text fz="caption_l" c="dimmed" fw={400}>
              <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.secretary.forwardLSModal.desc" />
            </Text>
          </Stack>

          <Textarea
            label={
              <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.myComments.recommendationLabel" />
            }
            rows={3}
            resize="vertical"
            placeholder="Enter your recommendation comments here..."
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
              <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.secretary.forwardLSModal.submitButtonLabel" />
            </Button>
          </Group>
        </Stack>
      </form>
      <FormValues form={form} mode="controlled" formState={null} />
    </>
  );
}

export function handleOpenForwardChairmanToLSModal(
  decision?: PROTOCOL_DECISION_TYPES,
) {
  modals.open({
    centered: true,
    modalId: 'forward-to-chairman-to-ls-modal',
    withCloseButton: false,
    size: rem(600),
    children: <ForwardChairmanToLSModal decision={decision} />,
  });
}
