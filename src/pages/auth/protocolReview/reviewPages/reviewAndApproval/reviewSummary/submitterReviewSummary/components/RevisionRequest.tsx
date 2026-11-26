import { PROTOCOL_FORM_ROUTE_STEPS } from '@/constants/protocols';
import { Comment } from '@/interface/comment.interface';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { PROTOCOL_SUBMISSION_FORM_ROUTE } from '@/route-names';
import useTranslation from '@hooks/useTranslation';
import {
  Button,
  Flex,
  Group,
  Paper,
  rem,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import CommentListSkeleton from '@pages/auth/protocolReview/components/protocolReviewSkeletons.tsx/reviewAndApprovalSkeletons.tsx/CommentListSkeleton';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import { IconArrowRight, IconPencil, IconSend } from '@tabler/icons-react';
import { formatDate } from '@utils/date.utils';
import { createRoutePath } from '@utils/route.utils';
import { RootState } from '@/redux/store';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import useCommenterRoleLabel from '../../../reviewerComments/hooks/useCommenterRoleLabel';
import ReviewerOverallComment from '../../components/ReviewerOverallComment';
import ReviewersOverallComments from '../../components/ReviewersOverallComments';
import SectionCommentCards, {
  formStepOf,
  SectionComment,
  sortSections,
} from '../../components/workflow/SectionCommentCards';

const REVISION =
  'protocolReview.tabs.review.tabs.reviewSummary.submitter.revision';

const commentDate = (comment: Comment) =>
  formatDate(comment.submission_date || comment.created_at);

const isOwnReply = (reply: Comment) => reply.comment_by === 'submitter';

function RevisionComment({
  comment,
  resubmitted,
}: {
  comment: Comment;
  resubmitted: boolean;
}) {
  const { t } = useTranslation();
  const roleLabel = useCommenterRoleLabel();
  const responded = !!comment.replies?.some(isOwnReply);
  return (
    <SectionComment
      comment={comment}
      meta={`${roleLabel(comment.comment_by)} · ${commentDate(comment)}`}
    >
      {!!comment.replies?.length && (
        <Stack
          gap="xs"
          mt={rem(4)}
          pl={{ base: 'sm', sm: 'md' }}
          style={{ borderLeft: '2px solid var(--mantine-color-gray-3)' }}
        >
          {comment.replies.map((reply) => (
            <Stack
              key={reply.id}
              gap={0}
              {...(isOwnReply(reply) && {
                bg: 'blue.0',
                p: 'xs',
                style: { borderRadius: 'var(--mantine-radius-md)' },
                'data-testid': 'own-response',
              })}
            >
              <Text fz="caption_m" c={isOwnReply(reply) ? 'blue.8' : 'dimmed'}>
                {isOwnReply(reply)
                  ? `${t(`${REVISION}.yourResponse`)} · ${commentDate(reply)}`
                  : `${roleLabel(reply.comment_by)} · ${commentDate(reply)}`}
              </Text>
              <Text
                fz="caption_l"
                c="dark.7"
                className="whitespace-pre-wrap break-words"
              >
                {reply.comment_text || '-'}
              </Text>
            </Stack>
          ))}
        </Stack>
      )}
      {resubmitted && !responded && (
        <Text fz="caption_m" c="dimmed" fs="italic" data-testid="no-response">
          {t(`${REVISION}.noResponse`)}
        </Text>
      )}
    </SectionComment>
  );
}

export default function RevisionRequest({
  resubmitted = false,
}: {
  resubmitted?: boolean;
} = {}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id, type } = useParams<ProtocolReviewParams>();
  const profileId = useSelector((state: RootState) => state.user.profile?.id);
  const [groups, { isLoading }] = useProtocolComments(id as ID, {
    filters: resubmitted ? undefined : 'is_actionable=true',
  });

  const openForm = (step: PROTOCOL_FORM_ROUTE_STEPS) =>
    navigate(
      createRoutePath(
        { type: type as string, step, id: id as string },
        PROTOCOL_SUBMISSION_FORM_ROUTE,
      ),
    );

  const sections = sortSections(
    groups,
    (comment) => resubmitted || !comment.is_resolved,
  );
  const total = sections.reduce((n, s) => n + s.comments.length, 0);
  const responded = sections.reduce(
    (n, s) => n + s.comments.filter((c) => c.replies?.some(isOwnReply)).length,
    0,
  );
  const color = resubmitted ? 'blue' : 'orange';
  const firstStep =
    sections.map((s) => formStepOf(s.tab)).find(Boolean) ??
    PROTOCOL_FORM_ROUTE_STEPS.ABOUT_YOUR_RESEARCH;

  return (
    <Stack gap="lg" data-testid="revision-request">
      <Paper
        radius="lg"
        p={{ base: 'sm', sm: 'md' }}
        bg={`${color}.0`}
        data-testid="revision-header"
        data-resubmitted={resubmitted}
        style={{
          borderLeft: `${rem(5)} solid var(--mantine-color-${color}-6)`,
        }}
      >
        <Flex
          direction={{ base: 'column', sm: 'row' }}
          justify="space-between"
          align={{ base: 'stretch', sm: 'center' }}
          gap="md"
        >
          <Group gap="md" wrap="nowrap" align="flex-start" style={{ flex: 1 }}>
            <ThemeIcon size={36} radius="xl" color={color} variant="light">
              {resubmitted ? <IconSend size={18} /> : <IconPencil size={18} />}
            </ThemeIcon>
            <Stack gap={2} style={{ minWidth: 0 }}>
              <Text fz="caption_m" fw={500} c={`${color}.8`} tt="uppercase">
                {t(`${REVISION}.${resubmitted ? 'resubmittedLabel' : 'label'}`)}
              </Text>
              <Text fz="body_s" c="dark.8">
                {resubmitted
                  ? t(`${REVISION}.resubmittedMessage`, {
                      responded,
                      count: total,
                    })
                  : total
                    ? t(`${REVISION}.message`, {
                        count: total,
                        sections: sections.length,
                      })
                    : t(`${REVISION}.messageNoComments`)}
              </Text>
            </Stack>
          </Group>
          {!resubmitted && (
            <Button
              fw={500}
              fz="body_s"
              color="orange"
              w={{ base: '100%', sm: 'fit-content' }}
              rightSection={<IconArrowRight size={16} />}
              onClick={() => openForm(firstStep)}
              data-testid="revise-protocol"
            >
              {t(`${REVISION}.revise`)}
            </Button>
          )}
        </Flex>
      </Paper>

      {resubmitted ? (
        <ReviewerOverallComment
          createrId={profileId as ID}
          title={t(`${REVISION}.yourOverallResponse`)}
        />
      ) : (
        <ReviewersOverallComments />
      )}

      {isLoading ? (
        <CommentListSkeleton />
      ) : (
        !!sections.length && (
          <Stack gap="md">
            <Stack gap={0}>
              <Text fz="body_m" fw={500}>
                {t(
                  `${REVISION}.${resubmitted ? 'responsesTitle' : 'sectionsTitle'}`,
                )}
              </Text>
              <Text fz="caption_l" c="dimmed">
                {t(`${REVISION}.sectionsDesc`)}
              </Text>
            </Stack>

            <SectionCommentCards
              sections={sections}
              color={color}
              countLabel={(count) => t(`${REVISION}.commentCount`, { count })}
              openSection={
                resubmitted
                  ? undefined
                  : { label: t(`${REVISION}.openSection`), onOpen: openForm }
              }
              renderComment={(comment) => (
                <RevisionComment comment={comment} resubmitted={resubmitted} />
              )}
            />
          </Stack>
        )
      )}
    </Stack>
  );
}
