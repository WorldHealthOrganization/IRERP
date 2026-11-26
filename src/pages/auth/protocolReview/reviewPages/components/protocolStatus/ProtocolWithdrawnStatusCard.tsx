import withdrawImage from '@/assets/ircReview/pending-approval.png';
import {
  PROTOCOL_FORM_ROUTE_STEPS,
  PROTOCOL_FORM_SUBMISSION_TYPE,
} from '@/constants/protocols';
import { IResponse } from '@/interface/api.interface';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { PROTOCOL_SUBMISSION_FORM_ROUTE } from '@/route-names';
import useFetch from '@hooks/useFetch';
import { Button } from '@mantine/core';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { IconArrowRight } from '@tabler/icons-react';
import { createRoutePath } from '@utils/route.utils';
import { useNavigate, useParams } from 'react-router-dom';
import StatusCard from '../../reviewAndApproval/reviewSummary/components/StatusCard';

export default function ProtocolWithdrawnStatusCard() {
  const { id } = useParams<ProtocolReviewParams>();
  const navigate = useNavigate();
  const { isSubmitterRole } = useProtocolReviewUtils({
    protocolId: id as string,
  });
  const requestResubmissionMutation = useFetch<'post', IResponse<unknown>>(
    `/protocols/about/${id}/resubmit-withdrawal/`,
    'post',
  );

  const draftProtocolFromPath = createRoutePath(
    {
      type: PROTOCOL_FORM_SUBMISSION_TYPE.INITIAL,
      step: PROTOCOL_FORM_ROUTE_STEPS.ABOUT_YOUR_RESEARCH,
      id: id,
    },
    PROTOCOL_SUBMISSION_FORM_ROUTE,
  );

  function handleResubmit() {
    requestResubmissionMutation.mutate(
      {},
      {
        onSuccess: () => {
          navigate(draftProtocolFromPath);
        },
      },
    );
  }

  return (
    <StatusCard
      image={withdrawImage}
      title="Protocol Withdrawn"
      description="The protocol has been withdrawn."
      additionalContent={
        <>
          {isSubmitterRole && (
            <Button
              variant="filled"
              size="sm"
              rightSection={<IconArrowRight size={16} />}
              type="button"
              onClick={handleResubmit}
            >
              Resubmit Protocol
            </Button>
          )}
        </>
      }
    />
  );
}
