import { PROTOCOL_FORM_SUBMISSION_TYPE } from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { useParams } from 'react-router-dom';
import SecreteryApprovedReviewSummary from './approvedReviewSummary';
import SecretaryScreeningReviewSummary from './screeningReviewSummary';
import SecretaryUnderReviewApprovalReviewSummary from './underReviewApprovalReviewSummary';

export default function SecretaryReviewSummary() {
  const { type } = useParams<ProtocolReviewParams>();

  switch (type) {
    case PROTOCOL_FORM_SUBMISSION_TYPE.SCREENING:
      return <SecretaryScreeningReviewSummary />;
    case PROTOCOL_FORM_SUBMISSION_TYPE.UNDER_REVIEW:
      return <SecretaryUnderReviewApprovalReviewSummary />;
    case PROTOCOL_FORM_SUBMISSION_TYPE.APPROVED:
      return <SecreteryApprovedReviewSummary />;
    default:
      return <></>;
  }
}
