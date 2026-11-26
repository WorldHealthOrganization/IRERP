import { ROLES } from '@/constants/protocols';
import Translation from '@components/Translation';
import { Card, Group, rem, Stack, Text, ThemeIcon } from '@mantine/core';
import useLatestOverallComments from '@pages/auth/protocolReview/hooks/useLatestOverallComments';
import OverallComment from '@pages/auth/protocolReview/reviewPages/reviewAndApproval/components/OverallComment';
import { IconMessage2 } from '@tabler/icons-react';
import { isNotEmptyArray } from '@utils/array.utils';

const OVERALL_COMMENTS_PREFIX =
  'protocolReview.tabs.review.tabs.reviewSummary.submitter.overallComments';

const REVIEWER_ROLES = new Set([
  ROLES.SECRETARY,
  ROLES.ASSISTANT_SECRETARY,
  ROLES.REVIEWER,
]);

const ROLE_ORDER = [ROLES.SECRETARY, ROLES.ASSISTANT_SECRETARY, ROLES.REVIEWER];

export default function ReviewersOverallComments() {
  const [overallComments] = useLatestOverallComments();

  if (isNotEmptyArray(overallComments)) {
    const reviewers = [...overallComments]
      .filter(
        (comment) =>
          REVIEWER_ROLES.has(comment.comment_by) && comment.comment_text,
      )
      .sort(
        (a, b) =>
          ROLE_ORDER.indexOf(a.comment_by) - ROLE_ORDER.indexOf(b.comment_by),
      );

    if (isNotEmptyArray(reviewers)) {
      let reviewerIndex = 0;
      return (
        <Card
          bg="gray.0"
          radius="xl"
          withBorder={false}
          data-testid="reviewers-overall-comments"
        >
          <Stack gap={rem(8)}>
            <Group gap={rem(4)}>
              <ThemeIcon variant="transparent" color="blue.7">
                <IconMessage2 size={20} />
              </ThemeIcon>
              <Stack gap={0}>
                <Text fw={500}>
                  <Translation tkey={`${OVERALL_COMMENTS_PREFIX}.title`} />
                </Text>
                <Text fz="caption_m" c="dimmed">
                  <Translation tkey={`${OVERALL_COMMENTS_PREFIX}.desc`} />
                </Text>
              </Stack>
            </Group>
            {reviewers.map((comment) => {
              const role = comment.comment_by;
              const isReviewer = role === ROLES.REVIEWER;
              reviewerIndex += isReviewer ? 1 : 0;
              return (
                <OverallComment
                  key={comment.id}
                  data={comment}
                  title={
                    isReviewer ? (
                      <Translation
                        tkey={`${OVERALL_COMMENTS_PREFIX}.reviewerTitle`}
                        options={{ number: reviewerIndex }}
                      />
                    ) : role === ROLES.SECRETARY ? (
                      <Translation
                        tkey={`${OVERALL_COMMENTS_PREFIX}.secretaryTitle`}
                      />
                    ) : (
                      <Translation
                        tkey={`${OVERALL_COMMENTS_PREFIX}.assistantSecretaryTitle`}
                      />
                    )
                  }
                  styleProps={{
                    containerProps: {
                      'data-testid': `overall-comment-${role}`,
                    },
                  }}
                />
              );
            })}
          </Stack>
        </Card>
      );
    }
  }

  return;
}
