import { ActionIcon, Flex } from '@mantine/core';
import { IconX } from '@tabler/icons-react';

export default function RemoveMemberButton({
  handleRemove,
}: {
  handleRemove: () => void;
}) {
  return (
    <Flex justify="flex-end">
      <ActionIcon size="sm" variant="subtle" onClick={handleRemove}>
        <IconX size={16} />
      </ActionIcon>
    </Flex>
  );
}
