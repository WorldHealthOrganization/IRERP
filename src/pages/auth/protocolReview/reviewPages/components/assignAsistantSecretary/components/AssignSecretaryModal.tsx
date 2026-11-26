import { ActionIcon, Group, rem, Stack, Text, Title } from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconX } from '@tabler/icons-react';
import AssignSecretaryTable from './AssistantSecretaryTable';

export default function AssignSecretaryModal() {
  return (
    <Stack gap={0}>
      <Group justify="space-between">
        <Title order={6} fw={600}>
          Assign Secretary
        </Title>
        <ActionIcon
          variant="subtle"
          bg="gray.1"
          c="gray"
          radius="lg"
          p={rem(4)}
          onClick={() => modals.close('assign-secretary-modal')}
        >
          <IconX size={rem(16)} />
        </ActionIcon>
      </Group>
      <Text fz="caption_l" c="dimmed" fw={400}>
        Search for and add members to your team.
      </Text>
      <AssignSecretaryTable />
    </Stack>
  );
}

export function handleOpenAssignSecretaryModal() {
  modals.open({
    centered: true,
    modalId: 'assign-secretary-modal',
    withCloseButton: false,
    size: rem(800),
    children: <AssignSecretaryModal />,
  });
}
