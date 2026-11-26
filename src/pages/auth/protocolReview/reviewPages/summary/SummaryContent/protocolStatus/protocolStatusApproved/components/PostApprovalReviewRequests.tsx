import initialSubmissionImage from '@/assets/ircReview/submission-review.png';
import { IListReponse, IResponse } from '@/interface/api.interface';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { PROTOCOL_REVIEW_POST_APPROVAL_ROUTE } from '@/route-names';
import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import {
  Button,
  Card,
  Flex,
  Group,
  Image,
  rem,
  Stack,
  Text,
} from '@mantine/core';
import { PostApprovalActiveReview } from '@pages/auth/protocolReview/reviewPages/postApproval/protocolPostApproval.interface';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { createRoutePath } from '@utils/route.utils';
import { snakeToKebabCase } from '@utils/stringUtils';
import { useParams } from 'react-router-dom';

export default function PostApprovalReviewRequests() {
  const { id } = useParams<ProtocolReviewParams>();
  const activeReviewQuery = useFetch<
    'get',
    IListReponse<PostApprovalActiveReview>
  >(`/protocols/actionable-report-reviewers/active-reviews/`, 'get');
  const activeReviews = activeReviewQuery?.data?.data?.results || [];
  const _getReviewRoute = (type: string) =>
    createRoutePath(
      {
        id: id as string,
        reportType: snakeToKebabCase(type),
      },
      PROTOCOL_REVIEW_POST_APPROVAL_ROUTE,
    );
  const reviewStatusMutation = useFetch<
    'patch',
    IResponse<PostApprovalActiveReview>
  >(`/protocols/actionable-report-reviewers/`, 'patch', {
    onSuccess: () => {
      activeReviewQuery.refetch();
    },
  });

  if (activeReviews.length === 0) {
    return <NoPostApprovalReviewRequests />;
  }

  function handleAcceptReview(review: PostApprovalActiveReview) {
    reviewStatusMutation.mutate({
      id: review.id,
      status: 'reviewing',
    });
  }

  function handleDeclineReview(review: PostApprovalActiveReview) {
    reviewStatusMutation.mutate({
      id: review.id,
      status: 'cancelled',
    });
  }

  return (
    <>
      <Stack>
        <Stack gap={0}>
          <Text fw={500} fz="body_l">
            <Translation tkey="postApproval.summary.reviewRequests.title" />
          </Text>
          <Text fw={400} fz="caption_l" c="dimmed">
            <Translation
              tkey="postApproval.summary.reviewRequests.desc"
              options={{
                count: activeReviews.length,
              }}
            />
          </Text>
        </Stack>
        <Card
          withBorder
          radius="xl"
          bg="orange.0"
          p="sm"
          styles={(theme) => ({
            root: {
              borderColor: theme.colors.orange[7],
            },
          })}
        >
          <Stack>
            <Text fz="caption_l" fw={500} c="orange.9">
              <Translation tkey="postApproval.summary.reviewRequests.title" />
            </Text>
            <Stack gap={rem(8)}>
              {activeReviews.map((review) => (
                <Card
                  key={review.id}
                  bg="white"
                  shadow="none"
                  radius="xl"
                  p={rem(16)}
                >
                  <Flex justify="space-between" align="center">
                    <Stack gap={0}>
                      <Text fz="caption_l" fw={500}>
                        {normalizeSnakeCase(
                          review.actionable_report?.report_type,
                        ) || '-'}
                      </Text>
                      <Text fz="body_s" fw={500} c="dimmed">
                        {review.actionable_report.action_title}
                      </Text>
                    </Stack>
                    {review.status === 'assigned' && (
                      <Group gap={rem(8)} wrap="nowrap">
                        <Button
                          size="xs"
                          color="red.7"
                          onClick={() => handleDeclineReview(review)}
                        >
                          Decline
                        </Button>
                        <Button
                          size="xs"
                          color="green.7"
                          onClick={() => handleAcceptReview(review)}
                        >
                          Accept
                        </Button>
                      </Group>
                    )}
                  </Flex>
                </Card>
              ))}
            </Stack>
          </Stack>
        </Card>
      </Stack>
    </>
  );
}

function NoPostApprovalReviewRequests() {
  return (
    <>
      <Card py={rem(50)} radius="lg" shadow="none" bg="transparent">
        <Stack justify="center" align="center" py="lg" gap={rem(8)}>
          <Image
            src={initialSubmissionImage}
            alt="Pending Review Requests"
            h={90}
            w={90}
          />
          <Text fz="body_l" fw={500} ta="center" c="orange.7">
            <Translation tkey="postApproval.summary.reviewRequests.title" />
          </Text>
          <Stack gap={rem(2)} justify="center" align="center">
            <Text
              ta="center"
              c="gray"
              fw={400}
              fz="body_s"
              w="30vw"
              mb={rem(8)}
            >
              <Translation tkey="postApproval.summary.reviewRequests.noDataDesc" />
            </Text>
          </Stack>
        </Stack>
      </Card>
    </>
  );
}
