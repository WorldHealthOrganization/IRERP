import { Stack } from '@mantine/core';
import DecisionLetterView from '../../components/protocolDecision/components/DecisionLetterView';
import SecretaryUnderReviewApprovalContent from '../underReviewApprovalReviewSummary/underReviewApprovalContent';

export default function SecreteryApprovedReviewSummary() {
  return (
    <Stack gap="lg">
      <SecretaryUnderReviewApprovalContent readOnly />
      <DecisionLetterView title="Final decision letter of this protocol" />
    </Stack>
  );
}
