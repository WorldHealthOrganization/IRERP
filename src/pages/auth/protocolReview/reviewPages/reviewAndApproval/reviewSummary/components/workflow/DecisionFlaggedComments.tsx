import { Comment } from '@/interface/comment.interface';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import CommentActions from '@components/comment/commentActions';
import useTranslation from '@hooks/useTranslation';
import {
  Anchor,
  Divider,
  Group,
  Paper,
  rem,
  Spoiler,
  Stack,
  Text,
} from '@mantine/core';
import useProtocolComments from '@pages/auth/protocolReview/hooks/useProtocolComments';
import { IconFlag } from '@tabler/icons-react';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { Fragment, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useCommentTabTitle } from '../../../components/CommentList';
import useCommenterRoleLabel from '../../../reviewerComments/hooks/useCommenterRoleLabel';
import FlaggedComments from '../flaggedComments';
import { WORKFLOW } from './WorkflowStep';

const COLLAPSED_HEIGHT = 480;
const LONG_COMMENT = 220;

function FlaggedCommentRow({ comment }: { comment: Comment }) {
  const { t } = useTranslation();
  const tabTitle = useCommentTabTitle();
  const roleLabel = useCommenterRoleLabel();
  const [expanded, setExpanded] = useState(false);
  const text = comment.comment_text || '-';
  const isLong = text.length > LONG_COMMENT || text.split('\n').length > 3;
  const author = comment.created_by_fullname || roleLabel(comment.comment_by);

  return (
    <Stack gap={rem(4)} py="sm" data-testid="decision-flagged-comment">
      <Group justify="space-between" align="center" gap="xs">
        <Text fz="caption_m" c="dimmed" style={{ minWidth: 0 }}>
          <Text span fz="caption_m" fw={500} c="dark.6">
            {tabTitle(comment.tab)} › {normalizeSnakeCase(comment.field_name)}
          </Text>
          {` · ${author}`}
          {!!comment.replies?.length &&
            ` · ${t(`${WORKFLOW}.decision.replies`, { count: comment.replies.length })}`}
        </Text>
        <CommentActions
          comment={comment}
          type="review"
          groupedComment
          hideActions={{ edit: true, delete: true }}
        />
      </Group>
      <Text
        fz="caption_l"
        c="dark.8"
        lineClamp={isLong && !expanded ? 3 : undefined}
        className="whitespace-pre-wrap break-words"
        data-testid="decision-flagged-comment-text"
      >
        {text}
      </Text>
      {isLong && (
        <Anchor
          component="button"
          type="button"
          fz="caption_m"
          fw={500}
          w="fit-content"
          onClick={() => setExpanded((open) => !open)}
        >
          {t(`${WORKFLOW}.decision.${expanded ? 'readLess' : 'readMore'}`)}
        </Anchor>
      )}
    </Stack>
  );
}

export default function DecisionFlaggedComments({ count }: { count: number }) {
  const { t } = useTranslation();
  const { id } = useParams<ProtocolReviewParams>();
  const [groups] = useProtocolComments(id as ID, {
    filters: 'is_actionable=true',
  });

  if (!count) {
    return <FlaggedComments withHeader={false} />;
  }

  const comments = groups.flatMap((group) =>
    group.comments.filter((comment) => !comment.is_resolved),
  );

  return (
    <Stack gap="xs" data-testid="decision-flagged-comments">
      <Group gap="xs" wrap="nowrap">
        <IconFlag size={16} color="var(--mantine-color-orange-6)" />
        <Text fz="body_s" fw={500}>
          {t(`${WORKFLOW}.decision.toResearcher`, { count })}
        </Text>
      </Group>
      <Paper withBorder radius="md" px={{ base: 'sm', sm: 'md' }} py={rem(4)}>
        <Spoiler
          maxHeight={COLLAPSED_HEIGHT}
          showLabel={t(`${WORKFLOW}.decision.showAll`, { count })}
          hideLabel={t(`${WORKFLOW}.decision.showLess`)}
          styles={{
            control: {
              fontSize: 'var(--mantine-font-size-caption_l)',
              fontWeight: 500,
              marginBottom: rem(8),
            },
          }}
        >
          {comments.map((comment, index) => (
            <Fragment key={comment.id}>
              {index > 0 && <Divider color="gray.2" />}
              <FlaggedCommentRow comment={comment} />
            </Fragment>
          ))}
        </Spoiler>
      </Paper>
    </Stack>
  );
}
