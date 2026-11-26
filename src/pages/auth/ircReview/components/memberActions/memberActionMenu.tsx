import { TAddMemberSchema } from '@/validations/irc.validation';
import { ActionIcon, Menu, rem, useMantineTheme } from '@mantine/core';
import {
  IconDots,
  IconHexagonMinus,
  IconHexagonPlus,
  IconTrash,
} from '@tabler/icons-react';
import { useState } from 'react';
import { openMemberConfirmModal } from '../memberConfirm/memberConfirmModal';

type MemberActionMenuProps = {
  row: TAddMemberSchema;
  variant: 'secretary' | 'accountUser';
};

const MemberActionMenu = ({ row, variant }: MemberActionMenuProps) => {
  const theme = useMantineTheme();
  const [menuOpened, setMenuOpened] = useState<boolean>(false);

  const isAccountUser = variant === 'accountUser';

  const handleToggle = () => {
    if (row.is_active) {
      openMemberConfirmModal({
        modalId: 'inactive',
        closeModalIds: ['inactive'],
        fullname: row.fullname ?? '',
        caption: row.irc_name,
        isAccountUser,
        title: isAccountUser
          ? 'Inactivate Account User'
          : 'Inactivate Assistant Secretary',
        description: isAccountUser
          ? `${row.fullname} will be inactivated and will no longer manage financial tasks for this IRC. They will remain an Assistant Secretary.`
          : `${row.fullname} will be inactivated and will no longer receive new protocol review tasks for this IRC. Their appointment history is kept.`,
        alert: isAccountUser
          ? {
              color: 'orange',
              icon: <IconHexagonMinus size={rem(18)} />,
              text: 'Inactivating revokes their financial access for this IRC.',
            }
          : null,
        method: 'patch',
        url: `/irc/assistant-members/${row.id}/`,
        successMessage: isAccountUser
          ? 'Account User inactivated successfully!'
          : 'Assistant Secretary inactivated successfully!',
        confirmLabel: isAccountUser
          ? 'Inactivate Account User'
          : 'Inactivate Assistant Secretary',
        confirmColor: 'red.7',
        buildPayload: () => ({ is_active: false }),
      });
    } else {
      openMemberConfirmModal({
        modalId: 'active',
        closeModalIds: ['active'],
        fullname: row.fullname ?? '',
        caption: row.irc_name,
        isAccountUser,
        title: isAccountUser
          ? 'Activate Account User'
          : 'Activate Assistant Secretary',
        description: isAccountUser
          ? `${row.fullname} will be activated and can resume managing financial tasks (including verifying protocol submission fees) for this IRC.`
          : `${row.fullname} will be activated and can resume supporting the protocol review workflow for this IRC.`,
        alert: isAccountUser
          ? {
              color: 'blue',
              icon: <IconHexagonPlus size={rem(18)} />,
              text: 'Activating restores their financial access for this IRC.',
            }
          : null,
        method: 'patch',
        url: `/irc/assistant-members/${row.id}/`,
        successMessage: isAccountUser
          ? 'Account User activated successfully!'
          : 'Assistant Secretary activated successfully!',
        confirmLabel: isAccountUser
          ? 'Activate Account User'
          : 'Activate Assistant Secretary',
        confirmColor: 'green.7',
        buildPayload: () => ({ is_active: true }),
      });
    }
  };

  const handleDelete = () =>
    openMemberConfirmModal({
      modalId: 'deleteAssistantSecretary',
      closeModalIds: ['deleteAssistantSecretary'],
      fullname: row.fullname ?? '',
      caption: row.irc_name,
      title: 'Delete Assistant Secretary',
      description: `${row.fullname} will be permanently removed as an Assistant Secretary for this IRC. This action cannot be undone.`,
      alert: null,
      method: 'delete',
      url: '/irc/assistant-members',
      successMessage: 'Assistant Secretary deleted successfully!',
      confirmLabel: 'Delete Assistant Secretary',
      confirmColor: 'red.7',
      buildPayload: () => ({ id: row.id }),
    });

  const handleRemove = () =>
    openMemberConfirmModal({
      modalId: 'accountUserRemove',
      closeModalIds: ['accountUserRemove'],
      fullname: row.fullname ?? '',
      caption: row.irc_name,
      isAccountUser: true,
      title: 'Remove Account User',
      description: `${row.fullname} will be permanently removed from this IRC. This action cannot be undone.`,
      alert: {
        color: 'red',
        icon: <IconTrash size={rem(18)} />,
        text: 'This will also remove their account user (financial) access for this IRC.',
      },
      method: 'delete',
      url: '/irc/assistant-members',
      successMessage: 'Account user removed successfully!',
      confirmLabel: 'Remove Account User',
      confirmColor: 'red.7',
      buildPayload: () => ({ id: row.id }),
    });

  return (
    <Menu
      width={200}
      shadow="md"
      position="bottom-end"
      offset={4}
      onOpen={() => setMenuOpened(true)}
      onClose={() => setMenuOpened(!menuOpened)}
    >
      <Menu.Target>
        <ActionIcon
          variant={menuOpened ? 'light' : 'default'}
          fz="caption_l"
          radius="md"
          style={{
            border: menuOpened ? '1px solid transparent' : undefined,
            borderColor: menuOpened ? theme.colors.blue[5] : undefined,
            boxShadow: menuOpened
              ? '0 0 0 4px rgba(34, 139, 230, 0.2)'
              : undefined,
            backgroundColor: menuOpened
              ? 'rgba(34, 139, 230, 0.08)'
              : undefined,
          }}
        >
          <IconDots size={16} />
        </ActionIcon>
      </Menu.Target>

      <Menu.Dropdown>
        <Menu.Item
          fz="caption_m"
          leftSection={
            row.is_active ? (
              <IconHexagonMinus color="gray" size={rem(16)} />
            ) : (
              <IconHexagonPlus color="gray" size={rem(16)} />
            )
          }
          onClick={handleToggle}
        >
          {row.is_active ? 'Deactivate' : 'Activate'}
        </Menu.Item>

        <Menu.Item
          fz="caption_m"
          leftSection={<IconTrash color="gray" size={rem(16)} />}
          onClick={isAccountUser ? handleRemove : handleDelete}
        >
          {isAccountUser ? 'Remove' : 'Delete'}
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
};

export default MemberActionMenu;
