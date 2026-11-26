import {
  PROTOCOL_DECISION_TYPES,
  PROTOCOL_FORM_SUBMISSION_TYPE,
  PROTOCOL_REVIEW_ROUTE_STEPS,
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
import useTranslation from '@hooks/useTranslation';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Button,
  Group,
  rem,
  SegmentedControl,
  Stack,
  Text,
  Textarea,
  Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import { modals } from '@mantine/modals';
import { overallCommentQueryOptions } from '@pages/auth/protocolReview/hooks/useOverallComment';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { IconArrowRight, IconX } from '@tabler/icons-react';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import useReviewSummary from '../../../../../hooks/useReviewSummary';

export default function ForwardToSubmitterModal({
  decision,
}: {
  decision?: PROTOCOL_DECISION_TYPES;
}) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { id, type } = useParams<ProtocolReviewParams>();
  const userId = useSelector((state: RootState) => state.user.profile?.id);
  const { status } = useReviewSummary();
  const isProtocolUnderReview =
    type === PROTOCOL_FORM_SUBMISSION_TYPE.UNDER_REVIEW;
  const unassignAssistantSecretary = useFetch<
    'post',
    IResponse<IProtocolReviewer>
  >(`/protocols/about/${id}/request-resubmission/`, 'post');
  const { protocolReviewRoute } = useProtocolReviewUtils({
    routeProps: {
      step: PROTOCOL_REVIEW_ROUTE_STEPS.SUMMARY,
    },
  });

  // When no decision is passed in (e.g. by the assistant secretary), ask for it.
  const needsDecisionPicker = isProtocolUnderReview && !decision;

  const form = useForm<TProtocolReviewForm>({
    initialValues: {
      ...(isProtocolUnderReview && { decision: decision }),
      // Prefilled remark for the researcher; the secretary can edit it
      overall_comment: t(
        'protocolReview.tabs.review.tabs.reviewSummary.secretary.forwardSubmitterModal.defaultRemark',
      ),
    },
    validate: zodResolver(protocolReviewFormSchema(needsDecisionPicker)),
  });

  function handleSubmit(data: TProtocolReviewForm) {
    try {
      const _payload = {
        ...(isProtocolUnderReview && { decision: data.decision ?? decision }),
        overall_comment: data.overall_comment,
      };
      unassignAssistantSecretary.mutate(_payload, {
        onSuccess: () => {
          queryClient.refetchQueries({
            queryKey: protocolReViewQueryOptions(id as ID).queryKey,
          });
          queryClient.fetchQuery(
            overallCommentQueryOptions(userId as ID, id as ID, status),
          );
          modals.close('forward-to-submitter-modal');
          navigate(protocolReviewRoute);
        },
      });
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <form onSubmit={form.onSubmit(handleSubmit)}>
      <Stack>
        <Stack gap={0}>
          <Group justify="space-between">
            <Title order={6} fw={600}>
              <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.secretary.forwardSubmitterModal.title" />
            </Title>
            <ActionIcon
              variant="subtle"
              bg="gray.1"
              c="gray"
              radius="lg"
              p={rem(4)}
              onClick={() => modals.close('forward-to-submitter-modal')}
            >
              <IconX size={rem(16)} />
            </ActionIcon>
          </Group>
          <Text fz="caption_l" c="dimmed" fw={400}>
            <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.secretary.forwardSubmitterModal.desc" />
          </Text>
        </Stack>
        {needsDecisionPicker && (
          <Stack gap={rem(4)}>
            <SegmentedControl
              fullWidth
              data={[
                {
                  label: 'Minor Revision',
                  value: PROTOCOL_DECISION_TYPES.MINOR_REVISION,
                },
                {
                  label: 'Major Revision',
                  value: PROTOCOL_DECISION_TYPES.MAJOR_REVISION,
                },
              ]}
              value={form.values.decision ?? ''}
              onChange={(value) =>
                form.setFieldValue('decision', value as PROTOCOL_DECISION_TYPES)
              }
            />
            {form.errors.decision && (
              <Text fz="caption_s" c="red">
                {form.errors.decision}
              </Text>
            )}
          </Stack>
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
            <Translation tkey="protocolReview.tabs.review.tabs.reviewSummary.secretary.forwardSubmitterModal.submitButtonLabel" />
          </Button>
        </Group>
      </Stack>
    </form>
  );
}

export function handleOpenForwardToSubmitterModal(
  decision?: PROTOCOL_DECISION_TYPES,
) {
  modals.open({
    centered: true,
    modalId: 'forward-to-submitter-modal',
    withCloseButton: false,
    size: rem(600),
    children: <ForwardToSubmitterModal decision={decision} />,
  });
}
