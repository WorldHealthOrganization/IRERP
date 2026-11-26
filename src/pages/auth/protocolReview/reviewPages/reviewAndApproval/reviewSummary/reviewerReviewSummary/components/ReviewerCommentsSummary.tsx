import {
  PROTOCOL_FORM_ROUTE_STEPS,
  PROTOCOL_REVIEW_STATUS,
} from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { RootState } from '@/redux/store';
import { PROTOCOL_REVIEW_ROUTE } from '@/route-names';
import useTranslation from '@hooks/useTranslation';
import { Anchor, Group, Paper, Stack, Text } from '@mantine/core';
import useProtocolActiveReview from '@pages/auth/protocolReview/hooks/useProtocolActiveReview';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import { formatDate, isValidDate } from '@utils/date.utils';
import { createRoutePath } from '@utils/route.utils';
import { ReactNode } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import ReviewerDecisionBadge from '../../components/protocolReviewers/components/ReviewerDecisionBadge';
import ReviewerOverallComment from '../../components/ReviewerOverallComment';
import NextStepCard from '../../components/workflow/NextStepCard';
import SectionCommentCards, {
  CommentWithReplies,
  formStepOf,
  sortSections,
} from '../../components/workflow/SectionCommentCards';
import { handleOpenForwardToLSModal } from '../../secretaryReviewSummary/screeningReviewSummary/components/assistantSecretaryProtocolActions/components/ForwardToLSModal';

const REVIEWER =
  'protocolReview.tabs.review.tabs.reviewSummary.reviewer.summary';

export default function ReviewerCommentsSummary({
  assignment,
}: {
  assignment?: ReactNode;
} = {}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id, type } = useParams<ProtocolReviewParams>();
  const profileId = useSelector((state: RootState) => state.user.profile?.id);
  const [activeReview] = useProtocolActiveReview();
  const [groups] = useProtocolComments(id as ID, {
    filters: `created_by=${profileId}`,
  });

  const isSubmitted = activeReview?.status === PROTOCOL_REVIEW_STATUS.COMPLETED;
  const sections = sortSections(groups);
  const total = sections.reduce((n, s) => n + s.comments.length, 0);
  const submittedOn = isValidDate(activeReview?.review_submitted_date)
    ? formatDate(activeReview?.review_submitted_date)
    : '';

  const openSection = (step: PROTOCOL_FORM_ROUTE_STEPS) =>
    navigate(
      createRoutePath(
        { type: type as string, step, id: id as string },
        PROTOCOL_REVIEW_ROUTE,
      ),
    );
  const firstStep =
    sections.map((s) => formStepOf(s.tab)).find(Boolean) ??
    PROTOCOL_FORM_ROUTE_STEPS.ABOUT_YOUR_RESEARCH;

  return (
    <Stack gap="lg" data-testid="reviewer-comments-summary">
      {isSubmitted ? (
        <NextStepCard
          message={t(`${REVIEWER}.submitted`, { date: submittedOn })}
          waiting
        />
      ) : (
        <NextStepCard
          message={t(`${REVIEWER}.next`, {
            count: total,
            sections: sections.length,
          })}
          action={{
            label: t(`${REVIEWER}.submit`),
            onClick: () => handleOpenForwardToLSModal(),
          }}
        />
      )}

      {assignment}

      {isSubmitted && (
        <Paper
          withBorder
          radius="lg"
          p={{ base: 'sm', sm: 'md' }}
          data-testid="reviewer-decision"
        >
          <Stack gap="sm">
            <Group justify="space-between" gap="sm">
              <Text fz="body_s" fw={500}>
                {t(`${REVIEWER}.yourDecision`)}
              </Text>
              {activeReview && (
                <ReviewerDecisionBadge reviewer={activeReview} />
              )}
            </Group>
            <ReviewerOverallComment
              createrId={profileId as ID}
              title={t(`${REVIEWER}.yourOverallComment`)}
            />
          </Stack>
        </Paper>
      )}

      {!!total && (
        <Stack gap="md">
          <Stack gap={0}>
            <Text fz="body_m" fw={500}>
              {t(`${REVIEWER}.commentsTitle`, { count: total })}
            </Text>
            <Text fz="caption_l" c="dimmed">
              {t(
                `${REVIEWER}.${isSubmitted ? 'commentsDescSubmitted' : 'commentsDesc'}`,
              )}
            </Text>
          </Stack>
          <SectionCommentCards
            sections={sections}
            color="blue"
            countLabel={(count) => t(`${REVIEWER}.commentCount`, { count })}
            openSection={
              isSubmitted
                ? undefined
                : { label: t(`${REVIEWER}.openSection`), onOpen: openSection }
            }
            renderComment={(comment) => (
              <CommentWithReplies comment={comment} testId="reviewer-comment" />
            )}
          />
          {!isSubmitted && (
            <Anchor
              component="button"
              type="button"
              fz="caption_l"
              fw={500}
              w="fit-content"
              onClick={() => openSection(firstStep)}
              data-testid="continue-reviewing"
            >
              {t(`${REVIEWER}.continue`)}
            </Anchor>
          )}
        </Stack>
      )}
    </Stack>
  );
}
