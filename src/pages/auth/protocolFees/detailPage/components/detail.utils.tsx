import { ViewLabel } from '@components/ViewComponents/components/ViewBase';
import {
  Alert,
  Box,
  Divider,
  Group,
  Paper,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import React from 'react';

/** "NPR 5,000.00" (fees, with paise) or "NPR 5,000" (budgets) */
export function formatMoney(
  amount?: string | number | null,
  currency?: string | null,
  withDecimals = true,
) {
  if (amount === undefined || amount === null || amount === '') return null;
  const value = Number(amount);
  if (Number.isNaN(value)) return `${currency ?? ''} ${amount}`.trim();
  const formatted = value.toLocaleString(undefined, {
    minimumFractionDigits: withDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  });
  return `${currency ?? ''} ${formatted}`.trim();
}

/** Label and value, as the system's view fields (ViewBase / TextValue) */
export function Field({
  label,
  value,
}: {
  label: string;
  value?: React.ReactNode;
}) {
  const empty = value === undefined || value === null || value === '';
  return (
    <Stack gap={4}>
      <ViewLabel>{label}</ViewLabel>
      <Box fz="caption_l" c="dimmed" style={{ wordBreak: 'break-word' }}>
        {empty ? '-' : value}
      </Box>
    </Stack>
  );
}

/** Section heading, as the profile / reviewer sections */
export function SectionTitle({
  children,
  action,
}: {
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <Stack gap={4}>
      <Group justify="space-between" align="center">
        <Title order={6} c="black">
          {children}
        </Title>
        {action}
      </Group>
      <Divider my={4} />
    </Stack>
  );
}

/** Remarks and verification details */
export function Note({
  color = 'gray',
  title,
  aside,
  children,
}: {
  color?: string;
  title: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Alert
      variant="light"
      color={color}
      radius="md"
      title={
        <Group justify="space-between" w="100%" wrap="nowrap">
          <Text fz="caption_l" fw={600} c={`${color}.9`}>
            {title}
          </Text>
          {aside}
        </Group>
      }
      styles={{ label: { width: '100%' } }}
    >
      <Box fz="caption_l" c="gray.8">
        {children}
      </Box>
    </Alert>
  );
}

/** Bordered card */
export function DetailCard({ children }: { children: React.ReactNode }) {
  return (
    <Paper p="md" radius="md" withBorder>
      {children}
    </Paper>
  );
}
