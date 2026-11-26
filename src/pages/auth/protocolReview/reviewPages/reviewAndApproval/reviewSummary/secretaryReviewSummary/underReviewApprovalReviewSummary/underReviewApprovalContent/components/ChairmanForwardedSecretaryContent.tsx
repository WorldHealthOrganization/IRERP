import { ROLES } from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { Card, Group, rem, Stack, Text, ThemeIcon } from '@mantine/core';
import useProtocolReviewer from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import ReviewerProfileWrapper from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/components/ReviewerProfileWrapper';
import { IconUsers } from '@tabler/icons-react';
import { useParams } from 'react-router-dom';
import ReviewerComments from '../../../../components/protocolReviewers/components/ReviewerComments';
import ReviewerOverallComment from '../../../../components/ReviewerOverallComment';

export default function ChairmanForwardedSecretaryContent() {
  const { id } = useParams<ProtocolReviewParams>();
  const [reviewers] = useProtocolReviewer({
    protocolId: id as ID,
    filters: `reviewer_role=${ROLES.CHAIRMAN}`,
  });

  return (
    <>
      {reviewers.length > 0 && (
        <Card bg="gray.0" radius="xl" withBorder={false}>
          <Stack gap={rem(8)}>
            <Group gap={rem(4)}>
              <ThemeIcon variant="transparent" color="blue.7">
                <IconUsers size={20} />
              </ThemeIcon>
              <Text fw={500}>Chairperson</Text>
            </Group>
            <Stack gap={rem(8)}>
              <ReviewerProfileWrapper data={reviewers[0]}>
                <ReviewerComments createrId={reviewers[0].reviewer as ID} />
                <ReviewerOverallComment
                  createrId={reviewers[0].reviewer as ID}
                  title="Chairperson Overall Comment"
                />
              </ReviewerProfileWrapper>
            </Stack>
          </Stack>
        </Card>
      )}
    </>
  );
}
