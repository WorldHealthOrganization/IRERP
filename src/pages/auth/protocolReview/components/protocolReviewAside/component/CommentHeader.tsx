import { ActionIcon, Box, Group, Text } from '@mantine/core';
import { IconMessage, IconX } from '@tabler/icons-react';

interface Props {
  count: number;
  onClose: () => void;
  handleToggle?: () => void;
}

export default function CommentHeader({ count, onClose }: Props) {
  return (
    <Box px="md" py="sm" style={{ borderBottom: '1px solid #f1f3f5' }}>
      <Group justify="space-between">
        <Group gap="xs">
          <IconMessage size={18} color="orange" />
          <Text fw={700} size="sm">
            Comments ({count})
          </Text>
        </Group>
        <ActionIcon variant="subtle" size="sm" onClick={onClose}>
          <IconX size={15} />
        </ActionIcon>
      </Group>
    </Box>
  );
}
