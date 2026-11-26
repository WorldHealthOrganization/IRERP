import waiting from '@/assets/ircReview/pending-approval.png';
import {
  PROTOCOL_FORM_ROUTE_STEPS,
  PROTOCOL_FORM_SUBMISSION_TYPE,
  PROTOCOL_STATUS,
} from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import { ROUTEMAP } from '@/route-names';
import { Button } from '@mantine/core';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import StatusCard from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/StatusCard';
import { IconArrowRight } from '@tabler/icons-react';
import { Link, useParams } from 'react-router-dom';

const AmendmentRequestStatus = () => {
  const { id } = useParams<ProtocolReviewParams>();
  const { isSubmitterRole } = useProtocolReviewUtils({});
  const [_protocolData] = useProtocolReview({
    protocolId: id as ID,
  });
  const canSubmitAmendmentRequest =
    _protocolData?.summary?.status === PROTOCOL_STATUS.APPROVED &&
    isSubmitterRole;

  return (
    <>
      <StatusCard
        image={waiting}
        title="Protocol Amendment Request"
        description="The protocol has been submitted for amendment. You'll be notified once the amendment is approved or rejected."
        additionalContent={
          canSubmitAmendmentRequest && (
            <Link
              to={ROUTEMAP.PROTOCOL_SUBMISSION_FORM_ROUTE.replace(
                ':type/:step/:id?',
                `${PROTOCOL_FORM_SUBMISSION_TYPE.AMENDMENT}/${PROTOCOL_FORM_ROUTE_STEPS.ABOUT_YOUR_RESEARCH}/${id}`,
              )}
            >
              <Button
                size="sm"
                variant="filled"
                rightSection={<IconArrowRight size={16} />}
              >
                Submit Amendment Request
              </Button>
            </Link>
          )
        }
      />
    </>
  );
};

export default AmendmentRequestStatus;
