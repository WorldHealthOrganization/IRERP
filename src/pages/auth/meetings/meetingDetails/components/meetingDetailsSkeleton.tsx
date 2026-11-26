import { Button, Grid, Group, Paper, Skeleton, Stack } from '@mantine/core';
import { IconAlertCircle, IconArrowLeft } from '@tabler/icons-react';
import { MeetingDetailsEmpty } from './meetingDetailsSection';

const SKELETON_SECTIONS = [4, 6, 5, 8];

export function MeetingDetailsError({
  message,
  onBack,
}: {
  message?: string;
  onBack: () => void;
}) {
  return (
    <Paper bg="white" p="xl" radius="xl">
      <MeetingDetailsEmpty
        icon={<IconAlertCircle size={20} />}
        message={message || 'We could not load this meeting right now'}
        hint="Please check your connection and try again, or go back to the meeting list."
      />
      <Group justify="center">
        <Button
          variant="outline"
          leftSection={<IconArrowLeft size={16} />}
          onClick={onBack}
        >
          Back to Meetings
        </Button>
      </Group>
    </Paper>
  );
}

export default function MeetingDetailsSkeleton() {
  return (
    <Paper bg="white" p="md" radius="xl">
      <Stack gap="md">
        <Group justify="space-between" align="flex-start" wrap="wrap">
          <Stack gap="xs" style={{ flex: '1 1 320px' }}>
            <Skeleton height={22} width={280} radius="md" />
            <Skeleton height={14} width={200} radius="md" />
            <Group gap="md">
              <Skeleton height={14} width={120} radius="md" />
              <Skeleton height={14} width={140} radius="md" />
              <Skeleton height={14} width={100} radius="md" />
            </Group>
          </Stack>
          <Group gap="xs">
            <Skeleton height={30} width={70} radius="md" />
            <Skeleton height={30} width={90} radius="md" />
          </Group>
        </Group>

        {SKELETON_SECTIONS.map((rows, index) => (
          <Paper key={index} withBorder radius="lg" p="md">
            <Group gap="sm" mb="md">
              <Skeleton height={28} width={28} radius="md" />
              <Skeleton height={14} width={160} radius="md" />
            </Group>
            <Stack gap="sm">
              {Array.from({ length: rows }).map((_, rowIndex) => (
                <Grid key={rowIndex} align="center">
                  <Grid.Col span={6}>
                    <Skeleton
                      height={12}
                      width={`${60 + ((rowIndex * 13) % 35)}%`}
                      radius="md"
                    />
                  </Grid.Col>
                  <Grid.Col span={6}>
                    <Skeleton
                      height={12}
                      width={`${40 + ((rowIndex * 17) % 45)}%`}
                      radius="md"
                    />
                  </Grid.Col>
                </Grid>
              ))}
            </Stack>
          </Paper>
        ))}
      </Stack>
    </Paper>
  );
}
