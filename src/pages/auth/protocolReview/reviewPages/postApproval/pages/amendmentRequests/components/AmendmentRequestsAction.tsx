import {
  PROTOCOL_FORM_ROUTE_STEPS,
  PROTOCOL_FORM_SUBMISSION_TYPE,
} from '@/constants/protocols';
import { ProtocolPostApprovalParams } from '@/interface/protocol.interface';
import useProtocolReview, {
  protocolReViewQueryOptions,
} from '@/queries/protocolQuery';
import { ROUTEMAP } from '@/route-names';
import queryClient from '@libs/queryClient';
import { Button, Group } from '@mantine/core';
import { modals } from '@mantine/modals';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { useNavigate, useParams } from 'react-router-dom';
import useAmendmentInit from '../hooks/useAmendmentInit';

export default function AmendmentHeaderAction() {
  const { id } = useParams<ProtocolPostApprovalParams>();
  const navigate = useNavigate();
  const { isSubmitterRole } = useProtocolReviewUtils({});
  const [protocolData] = useProtocolReview({
    protocolId: id as ID,
  });
  const canSubmitAmendmentRequest =
    isSubmitterRole && !protocolData?.summary?.is_amendment;

  const mutation = useAmendmentInit({
    id: id as ID,
    options: {
      onSuccess() {
        queryClient.refetchQueries(protocolReViewQueryOptions(id as ID));
        navigate(
          ROUTEMAP.PROTOCOL_SUBMISSION_FORM_ROUTE.replace(
            ':type/:step/:id?',
            `${PROTOCOL_FORM_SUBMISSION_TYPE.AMENDMENT}/${PROTOCOL_FORM_ROUTE_STEPS.ABOUT_YOUR_RESEARCH}/${id}`,
          ),
        );
      },
    },
  });

  function handleAmendmentInit() {
    modals.openConfirmModal({
      title: 'Submit Amendment Request',
      centered: true,
      children: (
        <div>
          Are you sure you want to submit an amendment request? You will be
          redirected to the amendment submission form.
        </div>
      ),
      labels: { confirm: 'Yes, Proceed', cancel: 'Cancel' },
      onConfirm: () => {
        mutation.mutate(undefined);
      },
    });
  }

  return (
    <Group>
      {canSubmitAmendmentRequest && (
        <Button size="sm" type="button" onClick={handleAmendmentInit}>
          Submit Amendment Requests
        </Button>
      )}
    </Group>
  );
}
