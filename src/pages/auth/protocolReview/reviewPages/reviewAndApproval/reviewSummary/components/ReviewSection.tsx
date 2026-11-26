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
import { IconChevronDown, IconChevronUp } from '@tabler/icons-react';
import useTranslation from '@hooks/useTranslation';
import { PropsWithChildren, ReactNode, useEffect } from 'react';

export const MANAGEMENT =
  'protocolReview.tabs.review.tabs.reviewSummary.management';

interface IReviewSectionProps {
  id: string;
  title: ReactNode;
  icon: ReactNode;
  summary?: ReactNode;
  badge?: ReactNode;
  isCurrentStep?: boolean;
  defaultOpened?: boolean;
  actions?: ReactNode;
}

export default function ReviewSection({
  id,
  title,
  icon,
  summary,
  badge,
  isCurrentStep = false,
  defaultOpened = true,
  actions,
  children,
}: PropsWithChildren<IReviewSectionProps>) {
  const { t } = useTranslation();
  const [opened, { toggle, open }] = useDisclosure(defaultOpened);
  useEffect(() => {
    if (isCurrentStep) open();
  }, [isCurrentStep, open]);

  return (
    <Paper
      id={id}
      radius="lg"
      withBorder
      p="md"
      data-testid={`review-section-${id}`}
      style={{
        scrollMarginTop: rem(80),
        borderColor: isCurrentStep
          ? 'var(--mantine-color-blue-5)'
          : 'var(--mantine-color-gray-3)',
        borderWidth: isCurrentStep ? rem(2) : rem(1),
      }}
    >
      <Stack gap={opened ? 'md' : 0}>
        <Group
          justify="space-between"
          wrap="nowrap"
          gap="sm"
          className="-m-2 cursor-pointer rounded-md p-2 transition-colors hover:bg-[var(--mantine-color-gray-0)]"
          onClick={toggle}
        >
          <Group gap="sm" wrap="nowrap" style={{ minWidth: 0 }}>
            <ThemeIcon
              variant="light"
              color={isCurrentStep ? 'blue' : 'gray'}
              radius="xl"
              size={32}
            >
              {icon}
            </ThemeIcon>
            <Box style={{ minWidth: 0 }}>
              <Group gap="xs" wrap="nowrap">
                <Text fz="body_s" fw={600}>
                  {title}
                </Text>
                {badge}
                {isCurrentStep && (
                  <Badge size="sm" color="blue" variant="filled" tt="none">
                    {t(`${MANAGEMENT}.nextStep`)}
                  </Badge>
                )}
              </Group>
              {summary && (
                <Text fz="caption_l" c="dimmed" lineClamp={1}>
                  {summary}
                </Text>
              )}
            </Box>
          </Group>
          <Group gap="xs" wrap="nowrap" onClick={(e) => e.stopPropagation()}>
            {actions}
            <ActionIcon
              variant="subtle"
              color="gray"
              onClick={toggle}
              aria-label={t(
                `${MANAGEMENT}.${opened ? 'collapseSection' : 'expandSection'}`,
              )}
            >
              {opened ? (
                <IconChevronUp size={18} />
              ) : (
                <IconChevronDown size={18} />
              )}
            </ActionIcon>
          </Group>
        </Group>
        <Collapse in={opened}>{children}</Collapse>
      </Stack>
    </Paper>
  );
}
