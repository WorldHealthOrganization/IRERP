import {
  Badge,
  Box,
  Group,
  Paper,
  rem,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import { IconCheck, IconX } from '@tabler/icons-react';
import React from 'react';

export function SectionHeader({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <Group justify="space-between" align="center" mb={rem(16)}>
      <Group gap={rem(10)}>
        {icon && (
          <ThemeIcon variant="light" color="blue" size="lg" radius="md">
            {icon}
          </ThemeIcon>
        )}
        <Box>
          <Text fz="md" fw={600} c="gray.9">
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
  );
}

export function InfoBlock({
  label,
  value,
  withCard = false,
  highlight = false,
}: {
  label: string;
  value?: string | number | React.ReactNode;
  withCard?: boolean;
  highlight?: boolean;
}) {
  let displayValue: React.ReactNode = value;

  if (
    value !== null &&
    value !== undefined &&
    typeof value === 'object' &&
    !React.isValidElement(value)
  ) {
    const obj = value as unknown as Record<string, unknown>;
    if (obj.name || obj.description || obj.control_arm_description) {
      displayValue = [obj.name, obj.description, obj.control_arm_description]
        .filter(
          (item): item is string => typeof item === 'string' && Boolean(item),
        )
        .join(' — ');
    } else {
      displayValue = JSON.stringify(value);
    }
  }

  const content = (
    <Stack gap={rem(3)}>
      <Text
        fz="xs"
        fw={600}
        c="dimmed"
        tt="uppercase"
        style={{ letterSpacing: '0.4px' }}
      >
        {label}
      </Text>
      <Text
        fz="sm"
        fw={highlight ? 600 : 400}
        c={highlight ? 'blue.9' : 'gray.9'}
        style={{ wordBreak: 'break-word', lineHeight: 1.45 }}
      >
        {displayValue !== undefined &&
        displayValue !== null &&
        displayValue !== ''
          ? displayValue
          : '\u2014'}
      </Text>
    </Stack>
  );

  if (withCard) {
    return (
      <Paper p="xs" px="sm" radius="md" withBorder bg="gray.0">
        {content}
      </Paper>
    );
  }

  return content;
}

export function InfoBlockRow({
  label,
  value,
}: {
  label: string;
  value?: string | number | React.ReactNode;
}) {
  let displayValue: React.ReactNode = value;

  if (
    value !== null &&
    value !== undefined &&
    typeof value === 'object' &&
    !React.isValidElement(value)
  ) {
    displayValue = JSON.stringify(value);
  }

  return (
    <Group justify="space-between" align="flex-start" py={rem(4)}>
      <Text fz="xs" fw={500} c="dimmed">
        {label}
      </Text>
      <Text
        fz="sm"
        fw={500}
        c="gray.9"
        ta="right"
        style={{ wordBreak: 'break-word', maxWidth: '60%' }}
      >
        {displayValue || '\u2014'}
      </Text>
    </Group>
  );
}

export function SubSectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <Box mt={rem(18)} mb={rem(10)}>
      <Group gap={rem(8)} align="center">
        <Box
          w={rem(4)}
          h={rem(16)}
          bg="blue.6"
          style={{ borderRadius: rem(2) }}
        />
        <Text fz="sm" fw={600} c="gray.8">
          {children}
        </Text>
      </Group>
    </Box>
  );
}

export function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <Box pb={rem(4)}>
      <Text
        fz="xs"
        fw={600}
        c="dimmed"
        tt="uppercase"
        style={{ letterSpacing: '0.4px' }}
      >
        {children}
      </Text>
    </Box>
  );
}

export function YesNoBlock({
  label,
  value,
}: {
  label: string;
  value?: boolean | string;
}) {
  const isYes = value === true || value === 'yes' || value === 'Yes';
  return (
    <Group
      justify="space-between"
      py={rem(6)}
      px={rem(10)}
      bg="gray.0"
      style={{ borderRadius: rem(6) }}
    >
      <Text fz="xs" fw={500} c="gray.7">
        {label}
      </Text>
      <Badge
        variant="light"
        color={isYes ? 'green' : 'gray'}
        size="xs"
        leftSection={isYes ? <IconCheck size={10} /> : <IconX size={10} />}
      >
        {isYes ? 'Yes' : 'No'}
      </Badge>
    </Group>
  );
}

export function StatusBadge({ status }: { status?: string }) {
  const s = (status || 'Approved').toLowerCase();
  let color = 'green';
  if (s.includes('reject') || s.includes('disapprov')) color = 'red';
  else if (s.includes('pend') || s.includes('review') || s.includes('draft'))
    color = 'yellow';
  else if (s.includes('amend') || s.includes('revise')) color = 'orange';
  else if (s.includes('inactiv') || s.includes('complet')) color = 'gray';

  return (
    <Badge
      variant="light"
      color={color}
      radius="xl"
      size="md"
      px="sm"
      fw={600}
      tt="capitalize"
    >
      {status || 'Approved'}
    </Badge>
  );
}

export function DetailCard({
  children,
  bg = 'white',
  p = 'md',
}: {
  children: React.ReactNode;
  bg?: string;
  p?: string;
}) {
  return (
    <Paper p={p} radius="md" withBorder bg={bg} shadow="none">
      {children}
    </Paper>
  );
}
