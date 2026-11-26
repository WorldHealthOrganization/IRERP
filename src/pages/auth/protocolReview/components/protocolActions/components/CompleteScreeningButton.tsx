import {
  PROTOCOL_FORM_SUBMISSION_TYPE,
  PROTOCOL_REVIEW_STATUS,
  PROTOCOL_REVIEWER_ROLES,
  PROTOCOL_REVIEWER_STATUS,
  PROTOCOL_STAGES,
  PROTOCOL_STATUS,
} from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { Button, ButtonProps, HoverCard, rem, Text } from '@mantine/core';
import { useParams } from 'react-router-dom';
import useIsLeadSecretary from '../../../hooks/useIsLeadSecretary';
import useProtocolActiveReview from '../../../hooks/useProtocolActiveReview';
import useProtocolComments from '../../../hooks/useProtocolComments';
import useProtocolReviewer from '../../../hooks/useProtocolReviewer';
import useProtocolReviewUtils from '../../../hooks/useProtocolReviewUtils';
import { handleOpenCompleteProtocolScreeningModal } from './CompleteProtocolScreeningModal';

export function useCanCompleteScreening() {
  const { id, type } = useParams<ProtocolReviewParams>();
  const {
    protocol,
    status,
    stage,
    isPureSecretaryRole,
    isAssistantSecretaryRole,
  } = useProtocolReviewUtils({ protocolId: id });
  const isLeadSecretary = useIsLeadSecretary();
  const [activeReview] = useProtocolActiveReview({
    protocolId: id as ID,
    queryOptions: { enabled: !!id && isAssistantSecretaryRole },
  });
  const isScreening =
    type === PROTOCOL_FORM_SUBMISSION_TYPE.SCREENING &&
    status === PROTOCOL_STATUS.INITIAL_SCREENING &&
    stage !== PROTOCOL_STAGES.PENDING_RESUBMISSION;
  const [assistants] = useProtocolReviewer({
    filters: `reviewer_role=${PROTOCOL_REVIEWER_ROLES.ASSISTANT_SECRETARY}`,
  });
  const isAssistantScreening =
    stage !== PROTOCOL_STAGES.REVISED_RESUBMISSION &&
    assistants.some(
      (a) =>
        [
          PROTOCOL_REVIEWER_STATUS.ACCEPTED,
          PROTOCOL_REVIEWER_STATUS.INVITED,
        ].includes(a.reviewer_status) &&
        a.status === PROTOCOL_REVIEW_STATUS.ASSIGNED,
    );
  const isLead =
    isPureSecretaryRole &&
    isLeadSecretary &&
    !!protocol?.review_and_approval?.has_assigned_ms &&
    !isAssistantScreening;
  const isAssignedAssistant =
    isAssistantSecretaryRole &&
    activeReview?.status === PROTOCOL_REVIEW_STATUS.ASSIGNED;
  return isScreening && (isLead || isAssignedAssistant);
}

export default function CompleteScreeningButton(buttonProps: ButtonProps) {
  const { id } = useParams<ProtocolReviewParams>();
  const canCompleteScreening = useCanCompleteScreening();
  const [comments, { isLoading }] = useProtocolComments(id as ID, {
    filters: 'is_actionable=true',
  });
  const disabled = isLoading || !!comments.length;

  if (!canCompleteScreening) return null;
  return (
    <HoverCard withArrow width={rem(180)} disabled={!disabled}>
      <HoverCard.Target>
        <Button
          w="fit-content"
          fw={500}
          fz="body_s"
          type="button"
          size="sm"
          variant={disabled ? 'light' : 'filled'}
          c={disabled ? 'gray.5' : 'white'}
          data-testid="complete-screening"
          onClick={() => {
            if (disabled) {
              return;
            }
            handleOpenCompleteProtocolScreeningModal();
          }}
          {...buttonProps}
        >
          Complete Screening
        </Button>
      </HoverCard.Target>
      <HoverCard.Dropdown p={rem(12)}>
        <Text fz="caption_s" fw={500} c="dimmed" ta="start">
          After resolving all flagged comments, you will be able to complete
          protocol screening process.
        </Text>
      </HoverCard.Dropdown>
    </HoverCard>
  );
}
