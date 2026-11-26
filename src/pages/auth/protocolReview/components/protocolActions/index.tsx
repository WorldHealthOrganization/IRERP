import {
  PROTOCOL_FORM_SUBMISSION_TYPE,
  PROTOCOL_STAGES,
  PROTOCOL_STATUS,
} from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { Button, Group } from '@mantine/core';
import { IconX } from '@tabler/icons-react';
import { useParams } from 'react-router-dom';
import useProtocolReviewUtils from '../../hooks/useProtocolReviewUtils';
import { handleOpenProtocolDeclineModal } from '../../reviewPages/reviewAndApproval/reviewSummary/components/protocolDecision/components/ProtocolDeclineModal';
import ProtocolPostApprovalEdit from '../protocolPostApprovalEdit';
import ProtocolActionMenu from './components/ProtocolActionMenu';

export default function ProtocolActions() {
  const { id, type } = useParams<ProtocolReviewParams>();
  const { protocol, status, stage, isPureSecretaryRole, isAmendment } =
    useProtocolReviewUtils({
      protocolId: id,
    });
  const baseCondition =
    type === PROTOCOL_FORM_SUBMISSION_TYPE.SCREENING &&
    status === PROTOCOL_STATUS.INITIAL_SCREENING &&
    isPureSecretaryRole &&
    stage !== PROTOCOL_STAGES.PENDING_RESUBMISSION &&
    !!protocol?.review_and_approval?.has_assigned_ms;

  const canDecline = baseCondition && isAmendment;

  return (
    <>
      <Group justify="flex-end" align="center">
        <ProtocolPostApprovalEdit />
        {canDecline && (
          <Button
            color="red"
            variant="outline"
            size="sm"
            fz="body_s"
            fw={500}
            leftSection={<IconX size={18} />}
            onClick={() => {
              handleOpenProtocolDeclineModal();
            }}
          >
            Decline Amendment
          </Button>
        )}
        <ProtocolActionMenu />
      </Group>
    </>
  );
}
