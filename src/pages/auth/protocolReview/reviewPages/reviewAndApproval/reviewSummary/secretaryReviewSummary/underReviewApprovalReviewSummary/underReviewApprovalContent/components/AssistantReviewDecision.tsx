import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { RootState } from '@/redux/store';
import Translation from '@components/Translation';
import { Alert, Button, Card, Group, rem, Stack, Text } from '@mantine/core';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import { IconArrowRight, IconInfoCircle } from '@tabler/icons-react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { handleOpenForwardToSubmitterModal } from '../../../screeningReviewSummary/components/secretaryProtocolActions/components/ForwardToSubmitterModal';
import NotifySecretaryButton from './NotifySecretaryButton';

const PREFIX =
  'protocolReview.tabs.review.tabs.reviewSummary.assistantDecision';

/**
 * The assigned assistant secretary's decision once the reviews are in.
 * With flagged comments the only decision is "Send for revision"; if the
 * assistant added comments of their own they can also notify the secretary.
 * Without flagged comments the lead secretary decides, so they can only notify.
 * Before every reviewer has completed, there is nothing to act on yet.
 */
export default function AssistantReviewDecision({
  canSendForRevision,
  areReviewsIn,
}: {
  canSendForRevision: boolean;
  areReviewsIn: boolean;
}) {
  const { id } = useParams<ProtocolReviewParams>();
  const userId = useSelector((state: RootState) => state.user.profile?.id);
  const [flaggedComments] = useProtocolComments(id as ID, {
    filters: 'is_actionable=true',
  });
  const [ownComments] = useProtocolComments(id as ID, {
    filters: `created_by=${userId}`,
  });

  const hasFlaggedComments = !!flaggedComments?.length;
  const hasOwnComments = !!ownComments?.length;

  // Nothing to act on while reviewers are invited or still reviewing
  if (!areReviewsIn) {
    return (
      <Alert
        variant="light"
        color="blue"
        icon={<IconInfoCircle size={18} />}
        data-testid="assistant-waiting-reviews"
      >
        <Translation prefix={PREFIX} tkey="waitingForReviews" />
      </Alert>
    );
  }

  if (!canSendForRevision || !hasFlaggedComments) {
    return (
      <Group gap={rem(8)}>
        <NotifySecretaryButton />
      </Group>
    );
  }

  return (
    <Stack gap={rem(4)}>
      <Text fz="body_m" fw={500}>
        <Translation prefix={PREFIX} tkey="title" />
      </Text>
      <Card radius="xl" bg="gray.0">
        <Stack gap={rem(12)}>
          <Text fz="caption_l" c="dimmed">
            <Translation
              prefix={PREFIX}
              tkey={hasOwnComments ? 'descWithOwnComments' : 'desc'}
            />
          </Text>
          <Group gap={rem(8)}>
            <Button
              w="fit-content"
              fw={500}
              fz="caption_l"
              type="button"
              rightSection={<IconArrowRight size={16} stroke={2} />}
              onClick={() => handleOpenForwardToSubmitterModal()}
            >
              <Translation prefix={PREFIX} tkey="sendForRevision" />
            </Button>
            {hasOwnComments && <NotifySecretaryButton />}
          </Group>
        </Stack>
      </Card>
    </Stack>
  );
}
