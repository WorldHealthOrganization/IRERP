import {
  PROTOCOL_REVIEW_STATUS,
  PROTOCOL_REVIEWER_ROLES,
  PROTOCOL_REVIEWER_STATUS,
  PROTOCOL_STAGES,
} from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import HoverButton from '@components/HoverButton';
import useTranslation from '@hooks/useTranslation';
import { Group, rem } from '@mantine/core';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import useProtocolReviewer from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { IconArrowRight } from '@tabler/icons-react';
import { useParams } from 'react-router-dom';
import { handleOpenForwardToSubmitterModal } from './components/ForwardToSubmitterModal';

export default function ScreeningSecretaryProtocolActions() {
  const { id } = useParams<ProtocolReviewParams>();
  const { t } = useTranslation();
  const { stage } = useProtocolReviewUtils({ protocolId: id });
  const [comments] = useProtocolComments(id as ID, {
    filters: 'is_actionable=true',
  });
  const [assistantSecretaries] = useProtocolReviewer({
    filters: `reviewer_role=${PROTOCOL_REVIEWER_ROLES.ASSISTANT_SECRETARY}&reviewer_status=${PROTOCOL_REVIEWER_STATUS.ACCEPTED}`,
  });
  const isAstSecretaryStillReviewing =
    stage !== PROTOCOL_STAGES.REVISED_RESUBMISSION &&
    assistantSecretaries?.length > 0
      ? assistantSecretaries?.every(
          (as) => as?.status !== PROTOCOL_REVIEW_STATUS.COMPLETED,
        )
      : false;

  // Nothing to send back without flagged comments, so hide the action.
  if (!comments?.length) {
    return null;
  }

  return (
    <Group gap={rem(8)} mt={rem(16)}>
      <HoverButton
        disabled={isAstSecretaryStillReviewing}
        label={t('protocolReview.tabs.review.actions.forwardToSubmitter')}
        hoverText="Please wait for Assistant Secretary to complete their review."
        buttonProps={{
          rightSection: <IconArrowRight size={16} stroke={2} />,
          onClick: () => handleOpenForwardToSubmitterModal(),
        }}
        hoverCardProps={{
          width: rem(240),
        }}
      />
    </Group>
  );
}
