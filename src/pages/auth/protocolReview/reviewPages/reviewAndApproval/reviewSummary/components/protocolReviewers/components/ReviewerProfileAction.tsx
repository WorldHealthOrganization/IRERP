import {
  PROTOCOL_REVIEW_STATUS,
  PROTOCOL_REVIEWER_ROLES,
  PROTOCOL_REVIEWER_STATUS,
  PROTOCOL_STAGES,
} from '@/constants/protocols';
import { IProtocolReviewer } from '@/interface/protocol.interface';
import { Button, Group, rem, Tooltip } from '@mantine/core';
import { handleOpenRejectProtocolModal } from '@pages/auth/protocolReview/reviewPages/components/protocolStatus/reviewProtocolApplication/components/RejectProtocolModal';
import { IconRefresh, IconX } from '@tabler/icons-react';
import useReviewSummary from '../../../hooks/useReviewSummary';
import { handleUnassignSecretaryModal } from '../../assistantSecretary/components/UnassignSecretaryModal';
import { handleOpenReassignReviewerModal } from './ReassignReviewerModal';

export default function ReviewerProfileAction({
  data,
}: {
  data: IProtocolReviewer;
}) {
  const { stage, isAdminSecretaryRole } = useReviewSummary();
  const isReviewer = data?.reviewer_role === PROTOCOL_REVIEWER_ROLES.REVIEWER;
  const hasUnassignableStatus = [
    PROTOCOL_REVIEWER_STATUS.ACCEPTED,
    PROTOCOL_REVIEWER_STATUS.INVITED,
  ].includes(data?.reviewer_status);

  const isUnassignableStage = [
    PROTOCOL_STAGES.INITIAL_SUBMISSION,
    PROTOCOL_STAGES.REVISED_RESUBMISSION,
  ].includes(stage);

  const isReassignable =
    isAdminSecretaryRole &&
    isReviewer &&
    data?.reviewer_status === PROTOCOL_REVIEWER_STATUS.ACCEPTED &&
    data?.status === PROTOCOL_REVIEW_STATUS.COMPLETED &&
    !!data?.can_submit_resubmission_review;

  if (!isAdminSecretaryRole) {
    return;
  }

  if (!hasUnassignableStatus && !isReassignable) {
    return;
  }

  return (
    <Group gap={rem(4)}>
      {isReassignable && (
        <Button
          variant="subtle"
          c="blue.7"
          size="compact-sm"
          fw={500}
          leftSection={<IconRefresh size={16} />}
          onClick={() => handleOpenReassignReviewerModal(data)}
        >
          Reassign
        </Button>
      )}
      {hasUnassignableStatus && isUnassignableStage && (
        <Tooltip
          label={
            isReviewer
              ? 'Unassign as Reviewer'
              : 'Unassign as Assistant Secretary'
          }
        >
          <Button
            variant="subtle"
            c="red.7"
            size="compact-sm"
            fw={500}
            leftSection={<IconX size={16} />}
            onClick={() =>
              isReviewer
                ? handleOpenRejectProtocolModal(data, true)
                : handleUnassignSecretaryModal(data)
            }
          >
            Unassign
          </Button>
        </Tooltip>
      )}
    </Group>
  );
}
