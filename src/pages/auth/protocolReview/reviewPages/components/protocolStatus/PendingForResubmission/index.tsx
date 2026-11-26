import initialSubmissionImage from '@/assets/ircReview/submission-review.png';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { Card, Image, rem, Stack, Text } from '@mantine/core';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { useParams } from 'react-router-dom';
import ProtocolStatusPendingForResubmissionAction from './components/PendingForResubmissionAction';
import ProtocolStatusPendingForResubmissionContent from './components/PendingForResubmissionContent';

export default function ProtocolStatusPendingForResubmission() {
  const { id } = useParams<ProtocolReviewParams>();
  const { isAmendment } = useProtocolReviewUtils({
    protocolId: id as string,
  });

  return (
    <>
      <Card py={rem(50)} radius="lg" shadow="none" bg="transparent">
        <Stack justify="center" align="center" py="lg" gap={rem(8)}>
          <Image
            src={initialSubmissionImage}
            alt="Pending For Submission"
            h={90}
            w={90}
          />
          <Text fz="body_l" fw={500} ta="center" c="orange.7">
            {isAmendment
              ? 'Amendment Pending For Resubmission'
              : 'Pending For Resubmission'}
          </Text>
          <ProtocolStatusPendingForResubmissionContent />
          <ProtocolStatusPendingForResubmissionAction />
        </Stack>
      </Card>
    </>
  );
}
