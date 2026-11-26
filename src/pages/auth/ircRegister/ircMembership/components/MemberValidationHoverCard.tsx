import { IRCMember } from '@/validations/irc.validation';
import { ActionIcon, HoverCard, HoverCardDropdown, List } from '@mantine/core';
import { IconAlertTriangle } from '@tabler/icons-react';

export default function MemberValidationHoverCard({
  member,
}: {
  member: IRCMember;
}) {
  if (member?.validation?.is_valid && !member?.validation?.errors?.length)
    return;

  return (
    <>
      <HoverCard withArrow shadow="md" radius={'md'}>
        <HoverCard.Target>
          <ActionIcon
            radius="md"
            bg="red.1"
            style={{
              border: '1px solid var(--mantine-color-red-4)',
              boxShadow: 'var(--mantine-shadow-xs)',
            }}
            variant="light"
            c="dimmed"
          >
            <IconAlertTriangle size={16} color="red" />
          </ActionIcon>
        </HoverCard.Target>
        <HoverCardDropdown
          bg="red.0"
          style={{
            border: '1px solid var(--mantine-color-red-4)',
            boxShadow: 'var(--mantine-shadow-md)',
          }}
        >
          <List>
            {member?.validation?.errors?.map((e, i) => (
              <List.Item key={i} c="red" fz="caption_m">
                {e}
              </List.Item>
            ))}
          </List>
        </HoverCardDropdown>
      </HoverCard>
    </>
  );
}
