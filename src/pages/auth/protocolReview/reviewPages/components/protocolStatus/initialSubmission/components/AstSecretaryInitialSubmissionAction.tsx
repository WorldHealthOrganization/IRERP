import {
  PROTOCOL_REVIEW_ROUTE_STEPS,
  PROTOCOL_REVIEW_STATUS,
  PROTOCOL_REVIEWER_STATUS,
} from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { Button, Group } from '@mantine/core';
import useProtocolActiveReview from '@pages/auth/protocolReview/hooks/useProtocolActiveReview';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { handleOpenForwardToLSModal } from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/secretaryReviewSummary/screeningReviewSummary/components/assistantSecretaryProtocolActions/components/ForwardToLSModal';
import { IconArrowRight } from '@tabler/icons-react';
import { useNavigate, useParams } from 'react-router-dom';

export default function AstSecretaryInitialSubmissionAction() {
  const { id, step } = useParams<ProtocolReviewParams>();
  const navigate = useNavigate();
  const { protocolReviewRoute, isAssistantSecretaryRole } =
    useProtocolReviewUtils({
      routeProps: {
        id: id as string,
        step: PROTOCOL_REVIEW_ROUTE_STEPS.ABOUT_YOUR_RESEARCH,
      },
    });
  const [activeReview] = useProtocolActiveReview({
    protocolId: id as ID,
    queryOptions: {
      enabled: isAssistantSecretaryRole,
    },
  });
  const canShowStartReviewButton =
    activeReview?.status === PROTOCOL_REVIEW_STATUS.ASSIGNED &&
    activeReview?.reviewer_status === PROTOCOL_REVIEWER_STATUS.ACCEPTED;

  return (
    <>
      <Group justify="center" align="center">
        {step === PROTOCOL_REVIEW_ROUTE_STEPS.REVIEW_AND_APPROVAL ? (
          <Button
            type="button"
            size="sm"
            rightSection={<IconArrowRight size={16} />}
            onClick={() => handleOpenForwardToLSModal()}
          >
            Provide Feedback & Forward to Lead Secretary
          </Button>
        ) : (
          canShowStartReviewButton && (
            <Button
              type="button"
              size="sm"
              rightSection={<IconArrowRight size={16} />}
              onClick={() => navigate(protocolReviewRoute)}
            >
              Start Review
            </Button>
          )
        )}
      </Group>
    </>
  );
}
