import { PROTOCOL_REVIEW_STATUS } from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import Translation from '@components/Translation';
import { Button, Flex } from '@mantine/core';
import CompleteScreeningButton from '@pages/auth/protocolReview/components/protocolActions/components/CompleteScreeningButton';
import useProtocolActiveReview from '@pages/auth/protocolReview/hooks/useProtocolActiveReview';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import { IconArrowRight } from '@tabler/icons-react';
import { useParams } from 'react-router-dom';
import { handleOpenForwardToSubmitterModal } from '../secretaryProtocolActions/components/ForwardToSubmitterModal';
import { handleOpenForwardToLSModal } from './components/ForwardToLSModal';

export default function ScreeningAssistantSecretaryProtocolActions() {
  const { id } = useParams<ProtocolReviewParams>();
  const [flaggedComments, { isLoading }] = useProtocolComments(id as ID, {
    filters: 'is_actionable=true',
  });
  const [activeReviewer] = useProtocolActiveReview();

  const isReviewCompleted =
    !!activeReviewer &&
    activeReviewer?.status === PROTOCOL_REVIEW_STATUS.COMPLETED;
  if (isReviewCompleted || isLoading) {
    return null;
  }
  const hasFlagged = flaggedComments.some((tab) =>
    tab.comments.some((c) => !c.is_resolved),
  );

  // Overall comments are enough to forward: field comments are not required
  const forwardToLead = (
    <Button
      variant={hasFlagged ? 'filled' : 'default'}
      w={{ base: '100%', sm: 'fit-content' }}
      fw={500}
      fz="body_s"
      rightSection={<IconArrowRight size={16} stroke={2} />}
      type="button"
      onClick={() => handleOpenForwardToLSModal()}
      data-testid="forward-to-lead"
    >
      <Translation tkey="protocolReview.tabs.review.actions.forwardToLS" />
    </Button>
  );

  return (
    <Flex
      direction={{ base: 'column', sm: 'row' }}
      gap="sm"
      data-testid="assistant-screening-actions"
    >
      {hasFlagged ? (
        <>
          {forwardToLead}
          <Button
            variant="default"
            w={{ base: '100%', sm: 'fit-content' }}
            fw={500}
            fz="body_s"
            rightSection={<IconArrowRight size={16} stroke={2} />}
            type="button"
            onClick={() => handleOpenForwardToSubmitterModal()}
            data-testid="send-for-revision"
          >
            <Translation tkey="protocolReview.tabs.review.actions.forwardToSubmitter" />
          </Button>
        </>
      ) : (
        <>
          <CompleteScreeningButton />
          {forwardToLead}
        </>
      )}
    </Flex>
  );
}
