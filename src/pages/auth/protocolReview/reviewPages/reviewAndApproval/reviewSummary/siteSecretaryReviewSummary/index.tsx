import {
  PROTOCOL_REVIEW_STATUS,
  PROTOCOL_REVIEW_TYPES,
  PROTOCOL_REVIEWER_STATUS,
  PROTOCOL_STATUS,
} from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import { Button } from '@mantine/core';
import useProtocolActiveReview from '@pages/auth/protocolReview/hooks/useProtocolActiveReview';
import { IconArrowRight } from '@tabler/icons-react';
import { useParams } from 'react-router-dom';
import StatusCard from '../components/StatusCard';
import { handleOpenForwardToLSModal } from '../secretaryReviewSummary/screeningReviewSummary/components/assistantSecretaryProtocolActions/components/ForwardToLSModal';
import SiteSecretaryProtocolDecision from './components/SiteSecretaryProtocolDecision';

export default function SiteSecretaryReviewSummary() {
  const { id } = useParams<ProtocolReviewParams>();
  const [protocol] = useProtocolReview({
    protocolId: id as ID,
  });
  const [activeReview] = useProtocolActiveReview();
  if (protocol?.summary?.status !== PROTOCOL_STATUS.UNDER_REVIEW) {
    return;
  }
  const isReadyForReview =
    activeReview?.reviewer_status === PROTOCOL_REVIEWER_STATUS.ACCEPTED &&
    activeReview?.status === PROTOCOL_REVIEW_STATUS.ASSIGNED;
  const isReviewCompleted =
    activeReview?.reviewer_status === PROTOCOL_REVIEWER_STATUS.ACCEPTED &&
    activeReview?.status === PROTOCOL_REVIEW_STATUS.COMPLETED;
  const isReviewTypeSelected = [
    PROTOCOL_REVIEW_TYPES.EXPEDITED_REVIEW,
    PROTOCOL_REVIEW_TYPES.FULL_BOARD_REVIEW,
  ].includes(
    protocol?.review_and_approval?.review_type as PROTOCOL_REVIEW_TYPES,
  );

  return isReadyForReview ? (
    <StatusCard
      title="Site Secretary Review Summary"
      description=""
      {...(isReviewTypeSelected && {
        additionalContent: (
          <>
            <Button
              variant="filled"
              type="button"
              size="sm"
              onClick={() => {
                handleOpenForwardToLSModal();
              }}
              rightSection={<IconArrowRight size={16} />}
            >
              Provide Feedback & Forward to Lead Secretary
            </Button>
          </>
        ),
      })}
    />
  ) : isReviewCompleted ? (
    <SiteSecretaryProtocolDecision />
  ) : (
    <></>
  );
}
