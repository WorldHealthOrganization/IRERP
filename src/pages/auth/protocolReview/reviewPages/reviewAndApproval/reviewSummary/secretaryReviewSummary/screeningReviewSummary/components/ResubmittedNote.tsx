import RelativeDate from '@components/RelativeDate';
import { Group, Text } from '@mantine/core';
import { IconRefresh } from '@tabler/icons-react';

interface IResubmittedNoteProps {
  message: string;
  resubmittedAt?: string | null;
}

export default function ResubmittedNote({
  message,
  resubmittedAt,
}: IResubmittedNoteProps) {
  return (
    <Group gap="xs" data-testid="resubmitted-note">
      <IconRefresh size={16} color="var(--mantine-color-indigo-6)" />
      <Text fz="caption_l">{message}</Text>
      {resubmittedAt && (
        <RelativeDate date={resubmittedAt} fz="caption_l" c="dimmed" />
      )}
    </Group>
  );
}
