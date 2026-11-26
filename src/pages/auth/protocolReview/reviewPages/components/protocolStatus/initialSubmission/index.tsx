import initialSubmissionImage from '@/assets/ircReview/submission-review.png';
import { PROTOCOL_STATUS } from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { Card, Image, rem, Stack, Text } from '@mantine/core';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { useParams } from 'react-router-dom';
import ProtocolStatusInitialSubmissionAction from './components/InitialSubmissionAction';
import ProtocolStatusInitialSubmissionContent from './components/InitialSubmissionContent';
export default function ProtocolStatusInitialSubmission() {
  const { id } = useParams<ProtocolReviewParams>();
  const { isAmendment, status } = useProtocolReviewUtils({
    protocolId: id as string,
  });
  // Once screened, the stage stays "initial submission" but the protocol is under review
  const isUnderReview = status === PROTOCOL_STATUS.UNDER_REVIEW;
  const title = isUnderReview
    ? isAmendment
      ? 'Amendment Under Review'
      : 'Protocol Under Review'
    : isAmendment
      ? 'Amendment Initial Submission'
      : 'Initial Submission';

  return (
    <>
      <Card py={rem(50)} radius="lg" shadow="none" bg="transparent">
        <Stack justify="center" align="center" py="lg" gap={rem(8)}>
          <Image src={initialSubmissionImage} alt={title} h={90} w={90} />
          <Text
            fz="body_l"
            fw={500}
            ta="center"
            c={isUnderReview ? 'blue.7' : 'orange.7'}
            data-testid="protocol-status-title"
          >
            {title}
          </Text>
          <ProtocolStatusInitialSubmissionContent />
          <ProtocolStatusInitialSubmissionAction />
        </Stack>
      </Card>
    </>
  );
}
