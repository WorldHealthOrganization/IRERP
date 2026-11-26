import useTranslation from '@hooks/useTranslation';
import {
  ActionIcon,
  Badge,
  Box,
  Collapse,
  Group,
  Paper,
  rem,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconCheck, IconChevronDown, IconChevronUp } from '@tabler/icons-react';
import { PropsWithChildren, ReactNode, useEffect } from 'react';

export const WORKFLOW =
  'protocolReview.tabs.review.tabs.reviewSummary.workflow';

export type TStepState = 'done' | 'current' | 'upcoming';

interface IWorkflowStepProps {
  id: string;
  number: number;
  title: ReactNode;
  state: TStepState;
  summary?: ReactNode;
  badge?: ReactNode;
}

const LOOK: Record<
  TStepState,
  { bg: string; border: string; marker: string; text: string }
> = {
  done: {
    bg: 'white',
    border: '1px solid var(--mantine-color-gray-3)',
    marker: 'green',
    text: 'dark.7',
  },
  current: {
    bg: 'white',
    border: '2px solid var(--mantine-color-blue-5)',
    marker: 'blue',
    text: 'dark.9',
  },
  upcoming: {
    bg: 'var(--mantine-color-gray-0)',
    border: '1px dashed var(--mantine-color-gray-4)',
    marker: 'gray',
    text: 'gray.6',
  },
};

export default function WorkflowStep({
  id,
  number,
  title,
  state,
  summary,
  badge,
  children,
}: PropsWithChildren<IWorkflowStepProps>) {
  const { t } = useTranslation();
  const look = LOOK[state];
  const canOpen = state !== 'upcoming' && !!children;
  const [opened, { toggle, open, close }] = useDisclosure(state === 'current');
  useEffect(() => {
    if (state === 'current') open();
    else close();
  }, [state, open, close]);

  return (
    <Paper
      id={id}
      radius="lg"
      p={{ base: 'sm', sm: 'md' }}
      data-testid={`workflow-step-${id}`}
      data-state={state}
      style={{
        scrollMarginTop: rem(80),
        background: look.bg,
        border: look.border,
        boxShadow:
          state === 'current' ? '0 2px 10px rgba(34, 139, 230, 0.12)' : 'none',
      }}
    >
      <Stack gap={opened ? 'md' : 0}>
        <Group
          justify="space-between"
          wrap="nowrap"
          gap="md"
          className={
            canOpen
              ? '-m-2 cursor-pointer rounded-md p-2 transition-colors hover:bg-[var(--mantine-color-gray-0)]'
              : undefined
          }
          onClick={canOpen ? toggle : undefined}
        >
          <Group gap="md" wrap="nowrap" style={{ minWidth: 0 }}>
            <ThemeIcon
              radius="xl"
              size={32}
              color={look.marker}
              variant={state === 'upcoming' ? 'outline' : 'filled'}
            >
              {state === 'done' ? (
                <IconCheck size={18} />
              ) : (
                <Text fw={500} fz="caption_l">
                  {number}
                </Text>
              )}
            </ThemeIcon>
            <Box style={{ minWidth: 0 }}>
              <Group gap="xs">
                <Text fz="body_s" fw={500} c={look.text}>
                  {title}
                </Text>
                {badge}
                {state === 'current' && (
                  <Badge size="sm" color="blue" variant="filled" tt="none">
                    {t(`${WORKFLOW}.current`)}
                  </Badge>
                )}
              </Group>
              {summary && (
                <Text fz="caption_l" c="dimmed" mt={2}>
                  {summary}
                </Text>
              )}
            </Box>
          </Group>
          {canOpen && (
            <ActionIcon
              variant="subtle"
              color="gray"
              aria-label={t(`${WORKFLOW}.${opened ? 'collapse' : 'expand'}`)}
            >
              {opened ? (
                <IconChevronUp size={18} />
              ) : (
                <IconChevronDown size={18} />
              )}
            </ActionIcon>
          )}
        </Group>
        {canOpen && (
          <Collapse in={opened}>
            <Box pl={{ base: 0, sm: rem(48) }}>{children}</Box>
          </Collapse>
        )}
      </Stack>
    </Paper>
  );
}
