import {
  PROTOCOL_DECISION_TYPES,
  PROTOCOL_FORM_SUBMISSION_TYPE,
  PROTOCOL_REVIEW_ROUTE_STEPS,
  PROTOCOL_STAGES,
} from '@/constants/protocols';
import { IResponse, IResponseError } from '@/interface/api.interface';
import {
  IProtocolReviewer,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import { protocolReViewQueryOptions } from '@/queries/protocolQuery';
import useFetch from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Button,
  Group,
  rem,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { IconX } from '@tabler/icons-react';
import toastError from '@utils/toastError';
import { t } from '@utils/translation';
import { useNavigate, useParams } from 'react-router-dom';
import useReviewSummary from '../../../hooks/useReviewSummary';
import DecisionLetterSignableMembers from './DecisionLetterSignableMembers';

export default function ProtocolApproveModal() {
  const navigate = useNavigate();
  const { id } = useParams<ProtocolReviewParams>();
  const { stage } = useReviewSummary();
  const isProtocolReviewingByLS = [
    PROTOCOL_STAGES.INITIAL_SUBMISSION,
    PROTOCOL_STAGES.REVISED_RESUBMISSION,
  ].includes(stage);

  const form = useForm({
    initialValues: {
      signed_by: '',
    },
    validate: {
      signed_by: (value: string) =>
        isProtocolReviewingByLS && !value
          ? 'Please, Select a signatory member'
          : null,
    },
  });
  const { protocolReviewRoute } = useProtocolReviewUtils({
    routeProps: {
      id,
      type: PROTOCOL_FORM_SUBMISSION_TYPE.APPROVED,
      step: PROTOCOL_REVIEW_ROUTE_STEPS.SUMMARY,
    },
  });

  const protocolApproveMutation = useFetch<
    'post',
    IResponse<IProtocolReviewer>
  >(`/protocols/about/${id}/approve/`, 'post', {
    enabled: !!id,
  });

  function handleSubmit() {
    const { hasErrors } = form.validate();
    if (hasErrors) return;

    try {
      const _payload = {
        ...(isProtocolReviewingByLS && { signed_by: form.values.signed_by }),
        decision: PROTOCOL_DECISION_TYPES.APPROVED,
      };
      protocolApproveMutation.mutate(_payload, {
        onSuccess: () => {
          notifications.show({
            color: 'green',
            title: t(
              'protocolReview.tabs.review.tabs.reviewSummary.decision.approveModal.successTitle',
            ),
            message: t(
              'protocolReview.tabs.review.tabs.reviewSummary.decision.approveModal.successMessage',
            ),
          });
          queryClient.refetchQueries({
            queryKey: protocolReViewQueryOptions(id as ID).queryKey,
          });
          modals.close('protocol-approve-modal');
          navigate(protocolReviewRoute);
        },
      });
    } catch (err) {
      toastError(err as IResponseError);
    }
  }

  return (
    <>
      <Stack>
        <Stack gap={0}>
          <Group justify="space-between">
            <Title order={6} fw={600}>
              {t(
                'protocolReview.tabs.review.tabs.reviewSummary.decision.approveModal.title',
              )}
            </Title>
            <ActionIcon
              variant="subtle"
              bg="gray.1"
              c="gray"
              radius="lg"
              p={rem(4)}
              onClick={() => modals.close('protocol-approve-modal')}
            >
              <IconX size={rem(16)} />
            </ActionIcon>
          </Group>
          <Text fz="caption_l" c="dimmed" fw={400}>
            {t(
              'protocolReview.tabs.review.tabs.reviewSummary.decision.approveModal.desc',
            )}
          </Text>
        </Stack>
        {isProtocolReviewingByLS && (
          <DecisionLetterSignableMembers
            setValue={(val) => form.setFieldValue('signed_by', val)}
            form={form}
          />
        )}
        <Group justify="flex-end">
          <Button
            variant="default"
            w="fit-content"
            fw={500}
            fz="body_s"
            type="button"
            size="sm"
            onClick={() => modals.close('protocol-approve-modal')}
          >
            {t(
              'protocolReview.tabs.review.tabs.reviewSummary.decision.approveModal.cancelButtonLabel',
            )}
          </Button>
          <Button
            variant="filled"
            w="fit-content"
            fw={500}
            fz="body_s"
            type="button"
            size="sm"
            onClick={() => handleSubmit()}
          >
            {t(
              'protocolReview.tabs.review.tabs.reviewSummary.decision.approveModal.submitButtonLabel',
            )}
          </Button>
        </Group>
      </Stack>
    </>
  );
}

export function handleOpenProtocolApproveModal() {
  modals.open({
    modalId: 'protocol-approve-modal',
    withCloseButton: false,
    size: rem(500),
    centered: true,
    children: <ProtocolApproveModal />,
  });
}
