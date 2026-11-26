import { TUser } from '@/validations/user.validation';
import ProfileAvatar from '@components/profile/viewProfile';
import { Button, Flex, Text } from '@mantine/core';
import { IconWallet } from '@tabler/icons-react';
import { prettyJoin } from '@utils/stringUtils';
import { useParams } from 'react-router-dom';
import { openMemberConfirmModal } from '../memberConfirm/memberConfirmModal';

type AddMemberListItemsProps = {
  profile: TUser;
  existingIds: number[];
  isAccountUser?: boolean;
  addModalId: string;
};

export default function AddMemberListItems({
  profile,
  existingIds = [],
  isAccountUser = false,
  addModalId,
}: AddMemberListItemsProps) {
  const { id } = useParams();

  const fullname = prettyJoin(
    profile?.first_name ?? '',
    profile?.middle_name ?? '',
    profile?.last_name ?? '',
  );

  // @ts-expect-error fix later
  const alreadyAdded = existingIds.includes(profile?.id);

  const confirmModalId = isAccountUser
    ? 'addAccountUserConfirm'
    : 'addAssistantSecretaryConfirm';

  const handleAdd = () => {
    openMemberConfirmModal({
      modalId: confirmModalId,
      closeModalIds: [confirmModalId, addModalId],
      fullname,
      caption: profile?.email,
      avatarSrc: profile?.image,
      isAccountUser,
      title: isAccountUser
        ? 'Confirm Account User Assignment'
        : 'Confirm Assistant Secretary Assignment',
      description: isAccountUser
        ? `${fullname} will be granted account user (financial) access for this IRC, including verifying protocol submission fees.`
        : `${fullname} will be added as an Assistant Secretary to support the protocol review workflow for this IRC.`,
      alert: isAccountUser
        ? {
            color: 'blue',
            icon: <IconWallet size={18} />,
            text: 'They will be able to verify protocol submission fees for this IRC.',
          }
        : null,
      method: 'post',
      url: 'irc/assistant-members/',
      successMessage: isAccountUser
        ? 'Account User added successfully!'
        : 'Assistant Secretary added successfully!',
      confirmLabel: isAccountUser
        ? 'Add Account User'
        : 'Add Assistant Secretary',
      buildPayload: () =>
        isAccountUser
          ? { profile: profile?.id, irc: id as ID, role: 'account' }
          : { profile: profile?.id, irc: id as ID },
    });
  };

  return (
    <Flex align="center" justify="space-between" key={profile?.id}>
      <ProfileAvatar
        src={profile?.image}
        alt={fullname}
        name={fullname}
        userId={profile?.id as ID}
        detailsSlot={<Text c="dimmed">{profile?.email}</Text>}
        disabled
      />
      <Button
        size="xs"
        variant="light"
        disabled={alreadyAdded}
        onClick={handleAdd}
      >
        {alreadyAdded
          ? 'Already Added'
          : isAccountUser
            ? 'Add Account User'
            : 'Add Assistant Secretary'}
      </Button>
    </Flex>
  );
}
