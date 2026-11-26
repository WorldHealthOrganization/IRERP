import { ViewLabel } from '@components/ViewComponents/components/ViewBase';
import {
  Badge,
  Box,
  Divider,
  Group,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import React from 'react';

/** Something worth showing: not empty, not a placeholder */
export function hasValue(value: unknown): boolean {
  if (value === undefined || value === null) return false;
  // <TagList items /> and <Answer value /> are empty when their data is
  if (React.isValidElement(value)) {
    const props = (value.props ?? {}) as Record<string, unknown>;
    if ('items' in props) return hasValue(props.items);
    if ('value' in props) return hasValue(props.value);
    return true;
  }
  if (typeof value === 'string') return value.trim() !== '';
  if (Array.isArray(value)) return value.some(hasValue);
  if (typeof value === 'object' && !React.isValidElement(value))
    return Object.values(value as Record<string, unknown>).some(hasValue);
  return true;
}

/**
 * A page section: heading (an h2 so "On this page" can find it) with a divider,
 * as the system's section headings. `id` is the anchor for the section links.
 */
export function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Stack gap="md" component="section" aria-labelledby={id}>
      <Stack gap={4}>
        <Title
          order={6}
          c="black"
          id={id}
          renderRoot={(props) => <h2 {...props} />}
          style={{ scrollMarginTop: 80 }}
        >
          {title}
        </Title>
        <Divider my={4} />
      </Stack>
      {children}
    </Stack>
  );
}

/** Smaller heading inside a section */
export function SubTitle({ children }: { children: React.ReactNode }) {
  return (
    <Text fz="caption_l" fw={600} c="gray.8">
      {children}
    </Text>
  );
}

/** Label and value, as the system's view fields; nothing when empty */
export function Field({
  label,
  value,
}: {
  label: string;
  value?: React.ReactNode;
}) {
  if (!hasValue(value)) return null;
  return (
    <Stack gap={4}>
      <ViewLabel>{label}</ViewLabel>
      <Box
        fz="caption_l"
        c="dimmed"
        style={{ wordBreak: 'break-word', whiteSpace: 'pre-line' }}
      >
        {value}
      </Box>
    </Stack>
  );
}

/** Fields in two columns (one on phones) */
export function FieldGrid({ children }: { children: React.ReactNode }) {
  return (
    <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="lg" verticalSpacing="md">
      {children}
    </SimpleGrid>
  );
}

/** Soft-tint tags (system palette); nothing when empty */
export function TagList({
  items,
  color = 'blue',
}: {
  items?: string[] | null;
  color?: string;
}) {
  const list = (items ?? []).filter(hasValue);
  if (!list.length) return null;
  return (
    <Group gap={6}>
      {list.map((item, index) => (
        <Badge
          key={`${item}-${index}`}
          size="sm"
          variant="light"
          tt="none"
          fw={500}
          c={`${color}.9`}
          bg={`${color}.1`}
        >
          {item}
        </Badge>
      ))}
    </Group>
  );
}

/** Light grey block, as the system's detail cards */
export function SoftCard({ children }: { children: React.ReactNode }) {
  return (
    <Paper radius="md" bg="#F9F9F9" p={14}>
      {children}
    </Paper>
  );
}

/** Approval status as a soft-tint badge */
export function StatusBadge({ status }: { status?: string }) {
  const label = status || 'Approved';
  const s = label.toLowerCase();
  let color = 'green';
  if (s.includes('reject') || s.includes('disapprov')) color = 'red';
  else if (s.includes('pend') || s.includes('review')) color = 'orange';
  else if (s.includes('inactiv') || s.includes('complet')) color = 'gray';
  return (
    <Badge
      size="sm"
      variant="light"
      tt="none"
      c={`${color}.9`}
      bg={`${color}.1`}
    >
      {label}
    </Badge>
  );
}
