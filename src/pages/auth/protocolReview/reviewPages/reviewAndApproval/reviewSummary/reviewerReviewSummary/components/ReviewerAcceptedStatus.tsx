import { Button } from '@mantine/core';
import { IconArrowRight } from '@tabler/icons-react';
import StatusCard from '../../components/StatusCard';
import { handleOpenForwardToLSModal } from '../../secretaryReviewSummary/screeningReviewSummary/components/assistantSecretaryProtocolActions/components/ForwardToLSModal';

export default function ReviewerAcceptedStatus() {
  return (
    <>
      <StatusCard
        title="Review Protocol Application"
        description="You have accepted the review assignment. Please review the protocol in detail and add comments to individual fields where you identify issues or suggestions. If you do not have specific comments for individual sections, you may still proceed by providing your overall recommendation using the button below."
        image=""
        additionalContent={
          <>
            <Button
              w="fit-content"
              variant="filled"
              rightSection={<IconArrowRight size={16} stroke={2} />}
              onClick={() => handleOpenForwardToLSModal()}
            >
              Provide Feedback & Forward to Lead Secretary
            </Button>
          </>
        }
      />
    </>
  );
}
