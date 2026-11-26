import { ActionIcon, Badge, Box, Tooltip } from '@mantine/core';
import { IconMessage } from '@tabler/icons-react';

interface Props {
  count: number;
  onClick: () => void;
}

export default function CommentToggleButton({ count, onClick }: Props) {
  return (
    <Tooltip label="Show comments">
      <ActionIcon
        variant="filled"
        color="orange"
        size="lg"
        radius="xl"
        onClick={onClick}
        style={{
          position: 'fixed',
          right: 16,
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 200,
        }}
      >
        <Box pos="relative">
          <IconMessage size={18} />
          {count > 0 && (
            <Badge size="xs" color="red" pos="absolute" top={-8} right={-10}>
              {count}
            </Badge>
          )}
        </Box>
      </ActionIcon>
    </Tooltip>
  );
}
