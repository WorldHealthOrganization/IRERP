import {
  PROTOCOL_FORM_ROUTE_STEPS,
  PROTOCOL_STAGES,
} from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { RootState } from '@/redux/store';
import { PROTOCOL_REVIEW_ROUTE } from '@/route-names';
import useTranslation from '@hooks/useTranslation';
import { Group, Paper, Stack, Text } from '@mantine/core';
import useOverallComment from '@pages/auth/protocolReview/hooks/useOverallComment';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import useProtocolReviewer from '@pages/auth/protocolReview/hooks/useProtocolReviewer';
import { createRoutePath } from '@utils/route.utils';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import ProtocolDecision from '../../components/protocolDecision';
import ReviewerDecisionBadge from '../../components/protocolReviewers/components/ReviewerDecisionBadge';
import ProtocolReviewPanel from '../../components/ProtocolReviewPanel';
import ReviewerOverallComment from '../../components/ReviewerOverallComment';
import NextStepCard, {
  scrollToStep,
} from '../../components/workflow/NextStepCard';
import SectionCommentCards, {
  CommentWithReplies,
  sortSections,
} from '../../components/workflow/SectionCommentCards';
import useReviewSummary from '../../hooks/useReviewSummary';

const CHAIR = 'protocolReview.tabs.review.tabs.reviewSummary.chairperson';
const DECISION_ID = 'chairperson-decision';

export default function ChairmanUnderReviewApprovalReviewSummary() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id, type } = useParams<ProtocolReviewParams>();
  const profileId = useSelector((state: RootState) => state.user.profile?.id);
  const { protocol } = useReviewSummary();
  const isWithChairperson =
    protocol?.summary?.stage === PROTOCOL_STAGES.UNDER_CHAIRMAN_REVIEW;

  const [groups] = useProtocolComments(id as ID, {
    filters: `created_by=${profileId}`,
  });
  const [records] = useProtocolReviewer({
    protocolId: id as ID,
    filters: `reviewer=${profileId}`,
  });
  const [overallComments] = useOverallComment(profileId as ID);
  const record = records[0];
  const hasDecided = !!record?.reviewer_decision || !!overallComments.length;

  const sections = sortSections(groups);
  const total = sections.reduce((n, s) => n + s.comments.length, 0);

  const openSection = (step: PROTOCOL_FORM_ROUTE_STEPS) =>
    navigate(
      createRoutePath(
        { type: type as string, step, id: id as string },
        PROTOCOL_REVIEW_ROUTE,
      ),
    );

  return (
    <Stack gap="lg" data-testid="chairperson-summary">
      {isWithChairperson ? (
        <NextStepCard
          message={
            total
              ? t(`${CHAIR}.nextWithComments`, {
                  count: total,
                  sections: sections.length,
                })
              : t(`${CHAIR}.next`)
          }
          action={{
            label: t(`${CHAIR}.goToDecision`),
            onClick: () => scrollToStep(DECISION_ID),
          }}
        />
      ) : (
        <NextStepCard
          message={t(`${CHAIR}.${hasDecided ? 'sentBack' : 'waiting'}`)}
          waiting
        />
      )}

      <ProtocolReviewPanel defaultOpen={false} />

      {!isWithChairperson && hasDecided && (
        <Paper
          withBorder
          radius="lg"
          p={{ base: 'sm', sm: 'md' }}
          data-testid="chairperson-decision-made"
        >
          <Stack gap="sm">
            <Group justify="space-between" gap="sm">
              <Text fz="body_s" fw={500}>
                {t(`${CHAIR}.yourDecision`)}
              </Text>
              {record && <ReviewerDecisionBadge reviewer={record} />}
            </Group>
            <ReviewerOverallComment
              createrId={profileId as ID}
              title={t(`${CHAIR}.yourOverallComment`)}
            />
          </Stack>
        </Paper>
      )}

      {!!total && (
        <Stack gap="md">
          <Stack gap={0}>
            <Text fz="body_m" fw={500}>
              {t(`${CHAIR}.commentsTitle`, { count: total })}
            </Text>
            <Text fz="caption_l" c="dimmed">
              {t(`${CHAIR}.commentsDesc`)}
            </Text>
          </Stack>
          <SectionCommentCards
            sections={sections}
            color="grape"
            countLabel={(count) => t(`${CHAIR}.commentCount`, { count })}
            openSection={
              isWithChairperson
                ? { label: t(`${CHAIR}.openSection`), onOpen: openSection }
                : undefined
            }
            renderComment={(comment) => (
              <CommentWithReplies
                comment={comment}
                testId="chairperson-comment"
              />
            )}
          />
        </Stack>
      )}

      {isWithChairperson && (
        <Paper
          id={DECISION_ID}
          withBorder
          radius="lg"
          p={{ base: 'sm', sm: 'md' }}
          style={{ scrollMarginTop: 80 }}
          data-testid="chairperson-decision"
        >
          <Stack gap="md">
            <Stack gap={0}>
              <Text fz="body_m" fw={500}>
                {t(`${CHAIR}.decisionTitle`)}
              </Text>
              <Text fz="caption_l" c="dimmed">
                {t(`${CHAIR}.decisionDesc`)}
              </Text>
            </Stack>
            <ProtocolDecision hideTitle />
          </Stack>
        </Paper>
      )}
    </Stack>
  );
}
