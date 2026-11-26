import { Comment } from '@/interface/comment.interface';
import {
  IProtocolComment,
  ProtocolReviewParams,
} from '@/interface/protocol.interface';
import { PROTOCOL_REVIEW_ROUTE } from '@/route-names';
import useTranslation from '@hooks/useTranslation';
import { Anchor, Divider, Group, rem, Stack, Text } from '@mantine/core';
import { IconArrowRight } from '@tabler/icons-react';
import { createRoutePath } from '@utils/route.utils';
import { snakeToKebabCase } from '@utils/stringUtils';
import { Link, useParams } from 'react-router-dom';
import { useCommentTabTitle } from '../../components/CommentList';
import EmptyState from '../../reviewSummary/components/EmptyState';
import { REVIEWER_COMMENTS_PREFIX } from '../constants';
import useCommentSelection from '../hooks/useCommentSelection';
import { ICommentAuthor } from '../types';
import ReadableCommentCard from './ReadableCommentCard';

interface ICommentSectionsProps {
  groups: IProtocolComment[];
  authorOf: (comment: Comment) => ICommentAuthor;
  showFormLink: boolean;
  showActions: boolean;
  selection?: ReturnType<typeof useCommentSelection>;
}

export default function CommentSections({
  groups,
  authorOf,
  showFormLink,
  showActions,
  selection,
}: ICommentSectionsProps) {
  const { id, type } = useParams<ProtocolReviewParams>();
  const { t } = useTranslation();
  const tabTitle = useCommentTabTitle();

  if (!groups.length) {
    return (
      <EmptyState
        title={t(`${REVIEWER_COMMENTS_PREFIX}.noMatchTitle`)}
        description={t(`${REVIEWER_COMMENTS_PREFIX}.noMatchDesc`)}
      />
    );
  }

  const formLink = (tab: string) =>
    createRoutePath(
      { id: id as string, type, step: snakeToKebabCase(tab) },
      PROTOCOL_REVIEW_ROUTE,
    );

  return (
    <Stack gap="lg">
      {groups.map((group) => (
        <Stack key={group.tab} gap="sm" data-testid="comment-section">
          <Stack gap={rem(6)}>
            <Group justify="space-between" gap="xs">
              <Text fz="body_s" fw={500}>
                {tabTitle(group.tab)}{' '}
                <Text span fz="caption_l" c="dimmed">
                  · {group.comments.length}
                </Text>
              </Text>
              {showFormLink && (
                <Anchor
                  component={Link}
                  to={formLink(group.tab)}
                  fz="caption_l"
                >
                  <Group gap={4} wrap="nowrap">
                    {t(`${REVIEWER_COMMENTS_PREFIX}.openInForm`)}
                    <IconArrowRight size={14} />
                  </Group>
                </Anchor>
              )}
            </Group>
            <Divider />
          </Stack>
          {group.comments.map((comment) => (
            <ReadableCommentCard
              key={comment.id}
              comment={comment}
              authorOf={authorOf}
              showActions={showActions}
              selection={
                selection
                  ? {
                      selected: selection.isSelected(comment.id),
                      onToggle: () => selection.toggle(comment.id),
                    }
                  : undefined
              }
            />
          ))}
        </Stack>
      ))}
    </Stack>
  );
}
