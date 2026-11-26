import {
  IConversation,
  IRecipientOption,
} from '@/interface/conversation.interface';
import {
  ActionIcon,
  Button,
  Group,
  MultiSelect,
  Popover,
  Stack,
  Text,
  Tooltip,
} from '@mantine/core';
import { IconUserMinus, IconUsersPlus } from '@tabler/icons-react';
import { toastApiError } from '@utils/api.utils';
import { useState } from 'react';
import {
  useAddParticipants,
  useRemoveParticipant,
} from '../hooks/useConversations';
import { recipientSelectData } from './recipientSelectData';

interface ManageParticipantsProps {
  conversation: IConversation;
  recipientOptions: IRecipientOption[];
}

/** Member secretary: add reviewers / chairman / research team, or remove people. */
export default function ManageParticipants({
  conversation,
  recipientOptions,
}: ManageParticipantsProps) {
  const [opened, setOpened] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  // Close the list after each pick, so no extra click is needed
  const [listOpened, setListOpened] = useState(false);
  const add = useAddParticipants(conversation.id);
  const remove = useRemoveParticipant(conversation.id);

  const removable = conversation.members.filter((member) => member.id);
  // Only offer people who aren't in the conversation yet
  const present = new Set(conversation.present_recipients ?? []);
  const options = recipientOptions.filter((option) => !present.has(option.key));

  return (
    <Popover
      opened={opened}
      onChange={setOpened}
      width={340}
      position="bottom-start"
      withArrow
      shadow="md"
    >
      <Popover.Target>
        <Button
          size="xs"
          radius="md"
          variant="outline"
          leftSection={<IconUsersPlus size={14} />}
          onClick={() => setOpened((value) => !value)}
          data-testid="manage-participants"
        >
          People
        </Button>
      </Popover.Target>
      <Popover.Dropdown>
        <Stack gap="sm">
          <MultiSelect
            label="Add to this conversation"
            placeholder="Select people"
            nothingFoundMessage="Everyone is already in this conversation"
            size="xs"
            data={recipientSelectData(options)}
            value={selected}
            onChange={setSelected}
            dropdownOpened={listOpened}
            onDropdownOpen={() => setListOpened(true)}
            onDropdownClose={() => setListOpened(false)}
            onOptionSubmit={() => setListOpened(false)}
            searchable
            comboboxProps={{ withinPortal: false }}
          />
          <Group justify="flex-end">
            <Button
              size="xs"
              radius="md"
              disabled={!selected.length}
              loading={add.isPending}
              onClick={() =>
                add.mutate(
                  { recipients: selected },
                  {
                    onSuccess: () => setSelected([]),
                    onError: toastApiError,
                  },
                )
              }
            >
              Add
            </Button>
          </Group>
          {!!removable.length && (
            <Stack gap={4}>
              <Text fz="caption_m" c="dimmed">
                Added people
              </Text>
              {removable.map((member) => (
                <Group key={member.id} justify="space-between">
                  <Text fz="caption_l">{member.label}</Text>
                  <Tooltip label="Remove from conversation" withArrow>
                    <ActionIcon
                      size="sm"
                      variant="subtle"
                      color="red"
                      aria-label={`Remove ${member.label}`}
                      loading={remove.isPending}
                      onClick={() =>
                        remove.mutate(member.id as ID, {
                          onError: toastApiError,
                        })
                      }
                    >
                      <IconUserMinus size={14} />
                    </ActionIcon>
                  </Tooltip>
                </Group>
              ))}
            </Stack>
          )}
        </Stack>
      </Popover.Dropdown>
    </Popover>
  );
}
