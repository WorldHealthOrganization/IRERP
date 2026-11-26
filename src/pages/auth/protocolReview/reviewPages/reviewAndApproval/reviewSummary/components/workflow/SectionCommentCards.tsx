import {
  PROTOCOL_FORM_ROUTE_STEPS,
  routeStepsKebab,
} from '@/constants/protocols';
import { Comment } from '@/interface/comment.interface';
import { IProtocolComment } from '@/interface/protocol.interface';
import {
  Badge,
  Button,
  Divider,
  Flex,
  Group,
  Paper,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import { IconFileText } from '@tabler/icons-react';
import { formatDate } from '@utils/date.utils';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { snakeToKebabCase } from '@utils/stringUtils';
import useTranslation from '@hooks/useTranslation';
import { Fragment, ReactNode } from 'react';
import { useCommentTabTitle } from '../../../components/CommentList';
import useCommenterRoleLabel from '../../../reviewerComments/hooks/useCommenterRoleLabel';
import { WORKFLOW } from './WorkflowStep';

export const formStepOf = (tab: string) => {
  const step = snakeToKebabCase(tab ?? '') as PROTOCOL_FORM_ROUTE_STEPS;
  return Object.values(PROTOCOL_FORM_ROUTE_STEPS).includes(step)
    ? step
    : undefined;
};

export function sortSections(
  groups: IProtocolComment[],
  keep: (comment: Comment) => boolean = () => true,
) {
  const rank = (tab: string) => {
    const index = routeStepsKebab.indexOf(tab);
    return index === -1 ? routeStepsKebab.length : index;
  };
  return groups
    .map((group) => ({ tab: group.tab, comments: group.comments.filter(keep) }))
    .filter((group) => group.comments.length)
    .sort((a, b) => rank(a.tab) - rank(b.tab));
}

export default function SectionCommentCards({
  sections,
  color,
  countLabel,
  renderComment,
  openSection,
}: {
  sections: { tab: string; comments: Comment[] }[];
  color: string;
  countLabel: (count: number) => ReactNode;
  renderComment: (comment: Comment) => ReactNode;
  openSection?: {
    label: ReactNode;
    onOpen: (step: PROTOCOL_FORM_ROUTE_STEPS) => void;
  };
}) {
  const tabTitle = useCommentTabTitle();

  return (
    <>
      {sections.map((section, index) => {
        const step = formStepOf(section.tab);
        return (
          <Paper
            key={section.tab}
            withBorder
            radius="lg"
            p={{ base: 'sm', sm: 'md' }}
            data-testid="revision-section"
          >
            <Flex
              direction={{ base: 'column', sm: 'row' }}
              justify="space-between"
              align={{ base: 'stretch', sm: 'center' }}
              gap="sm"
            >
              <Group gap="sm" wrap="nowrap">
                <ThemeIcon size={28} radius="xl" color={color} variant="light">
                  <Text fz="caption_l" fw={500}>
                    {index + 1}
                  </Text>
                </ThemeIcon>
                <Text fz="body_s" fw={500}>
                  {tabTitle(section.tab)}
                </Text>
                <Badge color={color} variant="light" tt="none">
                  {countLabel(section.comments.length)}
                </Badge>
              </Group>
              {step && openSection && (
                <Button
                  variant="light"
                  fw={500}
                  fz="caption_l"
                  size="xs"
                  w={{ base: '100%', sm: 'fit-content' }}
                  leftSection={<IconFileText size={14} />}
                  onClick={() => openSection.onOpen(step)}
                  data-testid="open-section"
                >
                  {openSection.label}
                </Button>
              )}
            </Flex>
            <Divider color="gray.2" mt="sm" />
            {section.comments.map((comment, i) => (
              <Fragment key={comment.id}>
                {i > 0 && <Divider color="gray.1" />}
                {renderComment(comment)}
              </Fragment>
            ))}
          </Paper>
        );
      })}
    </>
  );
}

export function SectionComment({
  comment,
  meta,
  children,
  testId = 'revision-comment',
}: {
  comment: Comment;
  meta: ReactNode;
  children?: ReactNode;
  testId?: string;
}) {
  return (
    <Stack gap={4} py="sm" data-testid={testId}>
      <Text fz="caption_m" fw={500} c="dimmed" tt="uppercase">
        {normalizeSnakeCase(comment.field_name)}
      </Text>
      <Text fz="body_s" c="dark.8" className="whitespace-pre-wrap break-words">
        {comment.comment_text || '-'}
      </Text>
      <Text fz="caption_m" c="dimmed">
        {meta}
      </Text>
      {children}
    </Stack>
  );
}

const commentDate = (comment: Comment) =>
  formatDate(comment.submission_date || comment.created_at);

export function CommentWithReplies({
  comment,
  testId,
}: {
  comment: Comment;
  testId?: string;
}) {
  const { t } = useTranslation();
  const roleLabel = useCommenterRoleLabel();
  return (
    <SectionComment
      comment={comment}
      testId={testId}
      meta={
        <Group gap="xs" component="span">
          <span>{commentDate(comment)}</span>
          {comment.is_resolved && (
            <Badge color="green" variant="light" tt="none" size="sm">
              {t(`${WORKFLOW}.commentResolved`)}
            </Badge>
          )}
        </Group>
      }
    >
      {!!comment.replies?.length && (
        <Stack
          gap="xs"
          mt={4}
          pl={{ base: 'sm', sm: 'md' }}
          style={{ borderLeft: '2px solid var(--mantine-color-gray-3)' }}
        >
          {comment.replies.map((reply) => (
            <Stack key={reply.id} gap={0}>
              <Text fz="caption_m" c="dimmed">
                {`${roleLabel(reply.comment_by)} · ${commentDate(reply)}`}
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
    </SectionComment>
  );
}
