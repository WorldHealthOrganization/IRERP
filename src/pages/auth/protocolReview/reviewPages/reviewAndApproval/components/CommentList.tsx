import {
  PROTOCOL_FORM_ROUTE_STEPS,
  PROTOCOL_FORM_STEPS_TITLE,
  routeStepsKebab,
} from '@/constants/protocols';
import { IProtocolComment } from '@/interface/protocol.interface';
import useTranslation from '@hooks/useTranslation';
import {
  Collapse,
  Divider,
  Flex,
  Paper,
  PaperProps,
  rem,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconChevronDown, IconChevronUp } from '@tabler/icons-react';
import { isEmptyArray } from '@utils/array.utils';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { snakeToKebabCase } from '@utils/stringUtils';
import React from 'react';
import CommentItem from './CommentItem';

export interface CommentSelection {
  selectedIds: ID[];
  onToggle: (id: ID) => void;
}

export interface CommentListProps {
  data: IProtocolComment[];
  enhancedResolveButton?: boolean;
  selection?: CommentSelection;
  styleProps?: {
    containerProps?: PaperProps;
  };
}

export function useCommentTabTitle() {
  const { t } = useTranslation();
  return (tab: string) => {
    // Comment tabs are stored in snake_case, the step titles are keyed in kebab-case.
    const titleKey =
      PROTOCOL_FORM_STEPS_TITLE[
        snakeToKebabCase(tab ?? '') as PROTOCOL_FORM_ROUTE_STEPS
      ];
    return titleKey ? t(titleKey) : normalizeSnakeCase(tab);
  };
}

function CommentItemCard({
  comment,
  data,
  index,
  enhancedResolveButton,
  selection,
}: {
  data: IProtocolComment[];
  comment: IProtocolComment;
  index: number;
  enhancedResolveButton?: boolean;
  selection?: CommentSelection;
}) {
  const tabTitle = useCommentTabTitle();

  const [open, { toggle }] = useDisclosure(index === 0 ? true : false);

  return (
    <React.Fragment>
      <Flex
        role="button"
        title="Click to view comment on this section"
        onClick={toggle}
        justify="space-between"
        className="hover:bg-gray-100 rounded-lg cursor-pointer transition-colors"
        p="xs"
      >
        <Text fz="caption_l" fw={600} c="dark.6">
          {tabTitle(comment.tab)}
          <Text span fz="caption_l" c="dimmed" fw={400}>
            {` (${comment?.comments?.length ?? 0})`}
          </Text>
        </Text>
        <ThemeIcon variant="subtle" color="gray">
          {open ? <IconChevronDown /> : <IconChevronUp />}
        </ThemeIcon>
      </Flex>
      <Collapse in={open}>
        <Stack gap={rem(8)}>
          {comment?.comments?.map((c, i) => (
            <CommentItem
              key={i}
              data={c}
              enhancedResolveButton={enhancedResolveButton}
              selection={selection}
            />
          ))}
        </Stack>
      </Collapse>
      {data?.length - 1 !== index && <Divider color="gray.2" my="xs" />}
    </React.Fragment>
  );
}

export default function CommentList({
  data,
  styleProps,
  enhancedResolveButton,
  selection,
}: CommentListProps) {
  // Show tabs in the same order as the protocol form; unknown tabs go last.
  const tabRank = (tab: string) => {
    const rank = routeStepsKebab.indexOf(tab);
    return rank === -1 ? routeStepsKebab.length : rank;
  };
  const sortedData = [...(data ?? [])].sort(
    (a, b) => tabRank(a.tab) - tabRank(b.tab),
  );
  return (
    <Paper
      withBorder
      radius="md"
      bg="white"
      p="sm"
      styles={(theme) => ({
        root: {
          borderColor: theme.colors.gray[3],
        },
      })}
      {...styleProps?.containerProps}
    >
      {isEmptyArray(data) ? (
        <Text fz="caption_l" c="dimmed">
          No comments found
        </Text>
      ) : (
        sortedData.map((comment, i) => (
          <CommentItemCard
            data={sortedData}
            comment={comment}
            key={i}
            index={i}
            enhancedResolveButton={enhancedResolveButton}
            selection={selection}
          />
        ))
      )}
    </Paper>
  );
}
