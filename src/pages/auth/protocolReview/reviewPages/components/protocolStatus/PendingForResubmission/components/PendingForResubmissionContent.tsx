import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { rem, Stack, Text } from '@mantine/core';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { useParams } from 'react-router-dom';
import { protocolStatusMessage } from '../../protocolStatusMessage.constants';

export default function ProtocolStatusPendingForResubmissionContent() {
  const { id } = useParams<ProtocolReviewParams>();
  const { effectiveRole, status, stage } = useProtocolReviewUtils({
    protocolId: id,
  });

  return (
    <>
      <Stack gap={rem(2)} justify="center" align="center">
        <Text ta="center" c={'gray'} fw={400} fz="body_s" w="30vw" mb={rem(8)}>
          {(effectiveRole &&
            protocolStatusMessage[effectiveRole]?.[status]?.[stage]) ||
            ''}
        </Text>
      </Stack>
    </>
  );
}
