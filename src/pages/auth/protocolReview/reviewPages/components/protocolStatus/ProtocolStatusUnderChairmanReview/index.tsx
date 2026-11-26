import initialSubmissionImage from '@/assets/ircReview/submission-review.png';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { Card, Image, rem, Stack, Text } from '@mantine/core';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { useParams } from 'react-router-dom';
import { protocolStatusMessage } from '../protocolStatusMessage.constants';

export default function ProtocolStatusUnderChairmanReview() {
  const { id } = useParams<ProtocolReviewParams>();
  const { isAmendment, status, stage, effectiveRole } = useProtocolReviewUtils({
    protocolId: id as string,
  });

  return (
    <>
      <Card py={rem(50)} radius="lg" shadow="none" bg="transparent">
        <Stack justify="center" align="center" py="lg" gap={rem(8)}>
          <Image
            src={initialSubmissionImage}
            alt="Revised Submission"
            h={90}
            w={90}
          />
          <Text fz="body_l" fw={500} ta="center" c="orange.7">
            {isAmendment
              ? 'Amendment Under Chairperson Review'
              : 'Under Chairperson Review'}
          </Text>
          <Stack gap={rem(2)} justify="center" align="center">
            <Text
              ta="center"
              c={'gray'}
              fw={400}
              fz="body_s"
              w="30vw"
              mb={rem(8)}
            >
              {(effectiveRole &&
                protocolStatusMessage[effectiveRole]?.[status]?.[stage]) ||
                ''}
            </Text>
          </Stack>
        </Stack>
      </Card>
    </>
  );
}
