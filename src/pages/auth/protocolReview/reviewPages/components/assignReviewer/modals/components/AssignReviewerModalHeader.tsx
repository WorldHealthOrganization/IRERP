import { ActionIcon, Flex, rem } from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconX, ReactNode } from '@tabler/icons-react';

interface AssignReviewerModalHeaderProps {
  title: ReactNode;
  modalId: string;
}

export default function AssignReviewerModalHeader({
  title,
  modalId,
}: AssignReviewerModalHeaderProps) {
  return (
    <Flex justify="space-between" align="top">
      {title}
      <ActionIcon
        variant="subtle"
        bg="gray.1"
        c="gray"
        radius="lg"
        p={rem(4)}
        onClick={() => modals.close(modalId)}
      >
        <IconX size={rem(16)} />
      </ActionIcon>
    </Flex>
  );
}
