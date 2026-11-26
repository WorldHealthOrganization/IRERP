import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { Button } from '@mantine/core';
import { IconEdit } from '@tabler/icons-react';
import { useParams } from 'react-router-dom';
import useProtocolReviewUtils from '../../hooks/useProtocolReviewUtils';
import { openProtocolEditFormModal } from './components/ProtocolEditFormModal';

export default function ProtocolPostApprovalEdit() {
  const { id } = useParams<ProtocolReviewParams>();
  const { isSubmitterRole, isApproved } = useProtocolReviewUtils({
    protocolId: id,
  });

  if (!isSubmitterRole || !isApproved) {
    return;
  }

  return (
    <>
      <Button
        type="button"
        w="fit-content"
        size="sm"
        radius="xl"
        fz="caption_l"
        variant="filled"
        fw={400}
        leftSection={<IconEdit size={16} />}
        onClick={openProtocolEditFormModal}
      >
        Edit Protocol
      </Button>
    </>
  );
}
