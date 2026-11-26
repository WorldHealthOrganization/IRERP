import {
  PROTOCOL_REVIEW_ROUTE_STEPS,
  PROTOCOL_STAGES,
  PROTOCOL_STATUS,
  ROLES,
} from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import useTranslation from '@hooks/useTranslation';
import { Box, rem, Stack, Text } from '@mantine/core';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { useParams } from 'react-router-dom';
import ProtocolAssignee from '../../../protocolAssignee';
import { protocolStatusMessage } from '../../protocolStatusMessage.constants';

// Review states with their own summary message (see lang protocol.yaml reviewState);
// select_review_type keeps the default under-review message.
const REVIEW_STATE_MESSAGE_KEYS = [
  'assign_reviewers',
  'replace_declined',
  'waiting_acceptance',
  'reviews_in_progress',
  'review_overdue',
  'review_resubmission',
  'reviews_in',
  'mark_for_meeting',
  'waiting_meeting',
  'meeting_held',
  'meeting_decided',
  'exempt_decide',
];

export default function ProtocolStatusInitialSubmissionContent() {
  const { id } = useParams<ProtocolReviewParams>();
  const { isPureSecretaryRole, effectiveRole, status, stage } =
    useProtocolReviewUtils({
      routeProps: {
        id: id as string,
        step: PROTOCOL_REVIEW_ROUTE_STEPS.ABOUT_YOUR_RESEARCH,
      },
    });
  const { t } = useTranslation();
  const [protocolData] = useProtocolReview({ protocolId: id as ID });
  const isProtocolUnderScreening = status === PROTOCOL_STATUS.INITIAL_SCREENING;

  // Under review, the lead secretary's message follows where the review stands
  // (review type, reviewers, meeting) instead of one fixed text.
  const reviewState = protocolData?.review_and_approval?.review_state;
  // The assistant secretary follows the same review progress, in their own words
  const isAssistantSecretary = effectiveRole === ROLES.ASSISTANT_SECRETARY;
  const reviewStateKey = `protocolReview.statusPage.${
    isAssistantSecretary ? 'assistantSecretary' : 'secretary'
  }.reviewState.${reviewState?.key}`;
  const reviewStateMessage =
    status === PROTOCOL_STATUS.UNDER_REVIEW &&
    [
      PROTOCOL_STAGES.INITIAL_SUBMISSION,
      PROTOCOL_STAGES.REVISED_RESUBMISSION,
    ].includes(stage as PROTOCOL_STAGES) &&
    [
      ROLES.SECRETARY,
      ROLES.ADMIN_SECRETARY,
      ROLES.ASSISTANT_SECRETARY,
    ].includes(effectiveRole as ROLES) &&
    REVIEW_STATE_MESSAGE_KEYS.includes(reviewState?.key ?? '')
      ? t(reviewStateKey, {
          progress: reviewState?.progress ?? '',
          decision: reviewState?.decision ?? '',
        })
      : null;

  const canShowProtocolAssignee =
    isPureSecretaryRole && isProtocolUnderScreening;

  return (
    <>
      <Stack gap={rem(2)} justify="center" align="center">
        <Text ta="center" c={'gray'} fw={400} fz="body_s" w="30vw" mb={rem(8)}>
          {reviewStateMessage ||
            (effectiveRole &&
              protocolStatusMessage[effectiveRole]?.[
                status as PROTOCOL_STATUS
              ]?.[stage as PROTOCOL_STAGES]) ||
            ''}
        </Text>
        {canShowProtocolAssignee && (
          <Box w="25vw">
            <ProtocolAssignee />
          </Box>
        )}
      </Stack>
    </>
  );
}
