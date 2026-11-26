import { PROTOCOL_STATUS } from '@/constants/protocols';
import useTranslation from '@hooks/useTranslation';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';

const REVIEWER = 'protocolReview.tabs.review.tabs.reviewSummary.reviewer';

export default function useReviewerAssignmentLock(protocolId?: string) {
  const { t } = useTranslation();
  const { status } = useProtocolReviewUtils({ protocolId });
  const locked = !!status && status !== PROTOCOL_STATUS.UNDER_REVIEW;
  const reason = locked
    ? t(
        `${REVIEWER}.${
          status === PROTOCOL_STATUS.APPROVED
            ? 'assignDisabledApproved'
            : 'assignDisabledClosed'
        }`,
      )
    : '';
  return { locked, reason };
}
