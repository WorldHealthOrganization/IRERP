import {
  PROTOCOL_FORM_SUBMISSION_TYPE,
  PROTOCOL_REVIEW_ROUTE_STEPS,
} from '@/constants/protocols';
import { IResponse } from '@/interface/api.interface';
import {
  IProtocolReviewer,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import { protocolReViewQueryOptions } from '@/queries/protocolQuery';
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
  Title,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { IconX } from '@tabler/icons-react';
import { useNavigate, useParams } from 'react-router-dom';

export default function CompleteProtocolScreeningModal() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { id } = useParams<ProtocolReviewParams>();
  const { protocolReviewRoute } = useProtocolReviewUtils({
    routeProps: {
      id,
      step: PROTOCOL_REVIEW_ROUTE_STEPS.REVIEW_AND_APPROVAL,
      type: PROTOCOL_FORM_SUBMISSION_TYPE.UNDER_REVIEW,
    },
  });
  const completeScreeningMutation = useFetch<
    'post',
    IResponse<IProtocolReviewer>
  >(`protocols/about/${id}/complete-screening/`, 'post');

  function handleSubmit() {
    try {
      completeScreeningMutation.mutate(
        {},
        {
          onSuccess: () => {
            notifications.show({
              color: 'green',
              title: t('protocolReview.screeningActions.successTitle'),
              message: t('protocolReview.screeningActions.successMessage'),
            });
            queryClient.refetchQueries({
              queryKey: protocolReViewQueryOptions(id as ID).queryKey,
            });
            modals.close('complete-protocol-screening-modal');
            navigate(protocolReviewRoute);
          },
        },
      );
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <Stack gap={rem(24)}>
      <Stack gap={0}>
        <Group justify="space-between" align="flex-start" wrap="nowrap">
          <Title order={6} fw={600} textWrap="wrap">
            <Translation tkey="protocolReview.screeningActions.modalTitle" />
          </Title>
          <ActionIcon
            variant="subtle"
            bg="gray.1"
            c="gray"
            radius="lg"
            p={rem(4)}
            onClick={() => modals.close('complete-protocol-screening-modal')}
          >
            <IconX size={rem(16)} />
          </ActionIcon>
        </Group>
        <Text fz="body_s" c="dimmed" fw={400} w="90%" ta="left">
          <Translation tkey="protocolReview.screeningActions.modalDesc" />
        </Text>
      </Stack>

      <Group justify="flex-end">
        <Button
          variant="light"
          w="fit-content"
          fw={500}
          fz="body_s"
          type="button"
          onClick={() => modals.close('complete-protocol-screening-modal')}
        >
          <Translation tkey="protocolReview.screeningActions.cancelLabel" />
        </Button>
        <Button
          variant="filled"
          w="fit-content"
          fw={500}
          fz="body_s"
          type="button"
          onClick={() => handleSubmit()}
        >
          <Translation tkey="protocolReview.screeningActions.submitLabel" />
        </Button>
      </Group>
    </Stack>
  );
}

export function handleOpenCompleteProtocolScreeningModal() {
  modals.open({
    centered: true,
    modalId: 'complete-protocol-screening-modal',
    withCloseButton: false,
    size: rem(500),
    children: <CompleteProtocolScreeningModal />,
  });
}
