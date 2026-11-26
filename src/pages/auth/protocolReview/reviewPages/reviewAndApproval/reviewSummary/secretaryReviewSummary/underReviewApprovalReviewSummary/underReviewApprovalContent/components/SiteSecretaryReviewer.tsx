import { ROLES } from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import { Card, Group, rem, Stack, Text, ThemeIcon } from '@mantine/core';
import useProtocolReviewer from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import ReviewerProfileWrapper from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/components/ReviewerProfileWrapper';
import { IconUsers } from '@tabler/icons-react';
import { useParams } from 'react-router-dom';
import ReviewerOverallComment from '../../../../components/ReviewerOverallComment';

export default function SiteSecretaryReviewer() {
  const { id } = useParams<ProtocolReviewParams>();
  const [protocol] = useProtocolReview({
    protocolId: id as ID,
  });
  const [reviewers] = useProtocolReviewer({
    protocolId: id as ID,
    filters: `reviewer_role=${ROLES.SITE_SECRETARY}`,
  });

  if (
    !protocol?.review_and_approval?.has_same_assigned_secretary &&
    reviewers.length > 0
  ) {
    return (
      <Card bg="gray.0" radius="xl" withBorder={false}>
        <Stack gap={rem(8)}>
          <Group gap={rem(4)}>
            <ThemeIcon variant="transparent" color="blue.7">
              <IconUsers size={20} />
            </ThemeIcon>
            <Text fw={500}>Site Secretary</Text>
          </Group>
          <Stack gap={rem(8)}>
            <ReviewerProfileWrapper
              data={{ ...reviewers[0], is_external: 'Site Secretary' }}
            >
              <ReviewerOverallComment
                createrId={reviewers[0].reviewer as ID}
                title="Site Secretary Overall Comment"
              />
            </ReviewerProfileWrapper>
          </Stack>
        </Stack>
      </Card>
    );
  }
}
