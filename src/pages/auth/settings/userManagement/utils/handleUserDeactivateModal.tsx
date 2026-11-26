import { TUser } from '@/validations/user.validation';
import { rem } from '@mantine/core';
import { modals } from '@mantine/modals';
import UserDeactivateModal from '../modals/userDeactivateModal';

export const handleUserDeactivateModal = (user: TUser) => {
  modals.open({
    centered: true,
    modalId: 'userDeactivate',
    withCloseButton: false,
    padding: rem(24),
    size: 'lg',
    children: <UserDeactivateModal user={user} />,
  });
};
