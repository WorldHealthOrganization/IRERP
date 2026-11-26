import initialSubmissionImage from '@/assets/ircReview/submission-review.png';
import {
  PROTOCOL_REVIEW_STATUS,
  PROTOCOL_REVIEWER_ROLES,
  PROTOCOL_REVIEWER_STATUS,
  PROTOCOL_STATUS,
} from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { Card, Image, rem, Stack, Text } from '@mantine/core';
import useProtocolReviewer from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { useParams } from 'react-router-dom';
import AsstSecReviewCompletedCard from '../../../summary/components/AsstSecReviewCompletedCard';
import ProtocolStatusRevisedSubmissionAction from './components/RevisedSubmissionAction';
import ProtocolStatusRevisedSubmissionContent from './components/RevisedSubmissionContent';

export default function ProtocolStatusRevisedSubmission() {
  const { id } = useParams<ProtocolReviewParams>();
  const {
    isAmendment,
    protocol: protocolData,
    isPureSecretaryRole,
  } = useProtocolReviewUtils({
    protocolId: id as string,
  });
  const [protocolReviewer] = useProtocolReviewer({
    filters: `reviewer_role=${PROTOCOL_REVIEWER_ROLES.ASSISTANT_SECRETARY}&reviewer_status=${PROTOCOL_REVIEWER_STATUS.ACCEPTED}`,
    queryOptions: {
      enabled:
        protocolData?.summary?.status === PROTOCOL_STATUS.INITIAL_SCREENING,
    },
  });
  const isReviewCompletedByAst =
    protocolData?.summary?.status === PROTOCOL_STATUS.INITIAL_SCREENING &&
    isPureSecretaryRole &&
    protocolReviewer.length > 0 &&
    protocolReviewer[0]?.status === PROTOCOL_REVIEW_STATUS.COMPLETED;

  if (isReviewCompletedByAst) {
    return (
      <AsstSecReviewCompletedCard
        title={
          isAmendment ? 'Amendment Revised Submission' : 'Revised Submission'
        }
      />
    );
  }

  const isUnderReview =
    protocolData?.summary?.status === PROTOCOL_STATUS.UNDER_REVIEW;
  const title = `${isAmendment ? 'Amendment Revised Submission' : 'Revised Submission'}${
    isUnderReview ? ' Under Review' : ''
  }`;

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
          <ProtocolStatusRevisedSubmissionContent />
          <ProtocolStatusRevisedSubmissionAction />
        </Stack>
      </Card>
    </>
  );
}
