import { TUser } from '@/validations/user.validation';
import { rem } from '@mantine/core';
import { modals } from '@mantine/modals';
import UserDeactivationConfirmModal from '../modals/userDeactivationConfirmationModal';

export const handleUserDeactivationConfirmModal = (user: TUser) => {
  modals.open({
    centered: true,
    modalId: 'userDeactivate',
    withCloseButton: false,
    padding: rem(24),
    size: 'md',
    children: <UserDeactivationConfirmModal user={user} />,
  });
};
