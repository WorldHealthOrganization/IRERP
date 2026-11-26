import {
  PROTOCOL_DECISION_TYPES,
  PROTOCOL_FORM_SUBMISSION_TYPE,
} from '@/constants/protocols';
import { IResponse } from '@/interface/api.interface';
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
import useFetch from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Button,
  Group,
  rem,
  Select,
  Stack,
  Text,
  Textarea,
  Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { overallCommentQueryOptions } from '@pages/auth/protocolReview/hooks/useOverallComment';
import useProtocolActiveReview, {
  protocolActiveReviewQueryOptions,
} from '@pages/auth/protocolReview/hooks/useProtocolActiveReview';
import { IconArrowRight, IconX } from '@tabler/icons-react';
import { toastApiError } from '@utils/api.utils';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import useReviewSummary from '../../../../../hooks/useReviewSummary';

export default function ForwardToLSModal() {
  const { id, type } = useParams<ProtocolReviewParams>();
  const [activeReviewer] = useProtocolActiveReview();
  const userId = useSelector((state: RootState) => state.user.profile?.id);
  const { status } = useReviewSummary();
  const isProtocolUnderReview =
    type === PROTOCOL_FORM_SUBMISSION_TYPE.UNDER_REVIEW;
  const protocolDecisionOptions = Object.values(PROTOCOL_DECISION_TYPES).map(
    (item) => ({ value: item, label: normalizeSnakeCase(item) }),
  );
  const forwardToLeadSecretaryMutation = useFetch<
    'post',
    IResponse<IProtocolReviewer>
  >(`/protocols/reviewers/${activeReviewer?.id}/submit-review/`, 'post', {
    enabled: !!activeReviewer?.id,
  });

  const form = useForm<TProtocolReviewForm>({
    initialValues: {
      decision: null,
      overall_comment: '',
    },
    validate: zodResolver(protocolReviewFormSchema(isProtocolUnderReview)),
  });
  function handleSubmit(data: TProtocolReviewForm) {
    const _payload = {
      ...(isProtocolUnderReview && { reviewer_decision: data.decision }),
      overall_comment: data.overall_comment,
    };
    try {
      forwardToLeadSecretaryMutation.mutate(_payload, {
        onSuccess: () => {
          queryClient.refetchQueries({
            queryKey: protocolReViewQueryOptions(id as ID).queryKey,
          });
          queryClient.refetchQueries({
            queryKey: protocolActiveReviewQueryOptions(id as ID).queryKey,
          });
          queryClient.fetchQuery(
            overallCommentQueryOptions(userId as ID, id as ID, status),
          );
          notifications.show({
            title: 'Success',
            message: 'Protocol forwarded to lead secretary successfully',
            color: 'green',
          });
          modals.close('forward-to-lead-secretary-modal');
        },
        onError: (error) => toastApiError(error),
      });
    } catch (err) {
      toastApiError(err);
    }
  }

  return (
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
              onClick={() => modals.close('forward-to-lead-secretary-modal')}
            >
              <IconX size={rem(16)} />
            </ActionIcon>
          </Group>
          <Text fz="caption_l" c="dimmed" fw={400}>
            <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.secretary.forwardLSModal.desc" />
          </Text>
        </Stack>
        {isProtocolUnderReview && (
          <Select
            type="select"
            id="decision"
            data={protocolDecisionOptions}
            w="50%"
            label="Protocol Decision"
            placeholder="Select your decision"
            {...form.getInputProps('decision')}
          />
        )}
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
  );
}

export function handleOpenForwardToLSModal() {
  modals.open({
    centered: true,
    modalId: 'forward-to-lead-secretary-modal',
    withCloseButton: false,
    size: rem(600),
    children: <ForwardToLSModal />,
  });
}
