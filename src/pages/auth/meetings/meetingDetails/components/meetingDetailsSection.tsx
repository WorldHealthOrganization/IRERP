import { Box, Group, Paper, Text, ThemeIcon } from '@mantine/core';
import { ReactNode } from 'react';

type TMeetingDetailsSectionProps = {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  bordered?: boolean;
  children: ReactNode;
};

export function MeetingDetailsSection({
  icon,
  title,
  description,
  action,
  bordered = true,
  children,
}: TMeetingDetailsSectionProps) {
  return (
    <Paper withBorder={bordered} radius="lg" p="md">
      <Group justify="space-between" align="flex-start" wrap="nowrap" mb="sm">
        <Group gap="sm" align="flex-start" wrap="nowrap">
          {icon && (
            <ThemeIcon
              variant="light"
              color="blue"
              size="md"
              radius="md"
              mt={1}
            >
              {icon}
            </ThemeIcon>
          )}
          <Box>
            <Text fz="sm" fw={600} c="gray.9">
              {title}
            </Text>
            {description && (
              <Text fz="xs" c="dimmed">
                {description}
              </Text>
            )}
          </Box>
        </Group>
        {action}
      </Group>
      {children}
    </Paper>
  );
}

type TMeetingDetailsEmptyProps = {
  icon: ReactNode;
  message: string;
  hint?: string;
};

export function MeetingDetailsEmpty({
  icon,
  message,
  hint,
}: TMeetingDetailsEmptyProps) {
  return (
    <Group
      justify="center"
      py="xl"
      gap="xs"
      style={{ flexDirection: 'column' }}
    >
      <ThemeIcon size={36} radius="xl" variant="light" color="gray">
        {icon}
      </ThemeIcon>
      <Text fz="caption_l" c="dimmed" ta="center">
        {message}
      </Text>
      {hint && (
        <Text fz="caption_s" c="gray.5" ta="center">
          {hint}
        </Text>
      )}
    </Group>
  );
}
