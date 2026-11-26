import { Group, Paper, Stack, Text, ThemeIcon } from '@mantine/core';
import { Icon } from '@tabler/icons-react';

interface SummaryCardProps {
  title: string;
  value: string | number;
  icon: Icon;
  color: string;
  trend?: number;
  subtext?: string;
  trendText?: string;
  variant?: 'default' | 'filled';
}

export const SummaryCard = ({
  title,
  value,
  icon: Icon,
  color,
  trend,
  trendText,
  subtext,
  variant = 'default',
}: SummaryCardProps) => (
  <Paper
    p="md"
    radius="md"
    shadow={variant === 'default' ? 'xs' : undefined}
    style={
      variant === 'filled'
        ? { backgroundColor: `var(--mantine-color-${color}-6)` }
        : undefined
    }
  >
    <Stack gap="sm">
      <Group justify="space-between" align="flex-start" wrap="nowrap">
        <Text
          c={variant === 'filled' ? 'white' : 'dimmed'}
          size="sm"
          fw={500}
          style={{ flex: 1, minWidth: 0 }}
          lineClamp={2}
          title={title}
        >
          {title}
        </Text>
        <ThemeIcon
          color={variant === 'filled' ? 'white' : color}
          variant="light"
          size="xl"
          radius="md"
          style={{
            backgroundColor:
              variant === 'filled' ? 'rgba(255,255,255,0.2)' : undefined,
            flexShrink: 0,
          }}
        >
          <Icon
            size={24}
            stroke={1.5}
            color={variant === 'filled' ? 'white' : undefined}
          />
        </ThemeIcon>
      </Group>

      <Stack gap={4}>
        <Text
          c={variant === 'filled' ? 'white' : undefined}
          fw={700}
          size="xl"
          style={{ lineHeight: 1.2, wordBreak: 'break-word' }}
        >
          {value}
        </Text>

        <Group gap={4} wrap="nowrap">
          {trend !== undefined && (
            <Text
              size="xs"
              c={variant === 'filled' ? 'white' : trend > 0 ? 'teal' : 'red'}
              fw={500}
              style={
                variant === 'filled'
                  ? {
                      backgroundColor: 'rgba(255,255,255,0.2)',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      whiteSpace: 'nowrap',
                    }
                  : { whiteSpace: 'nowrap' }
              }
            >
              {trend > 0 ? '+' : ''}
              {trend}%
            </Text>
          )}
          {(trendText || subtext) && (
            <Text
              size="xs"
              c={variant === 'filled' ? 'white' : 'dimmed'}
              truncate
              style={variant === 'filled' ? { opacity: 0.8 } : undefined}
            >
              {trendText || subtext}
            </Text>
          )}
        </Group>
      </Stack>
    </Stack>
  </Paper>
);
