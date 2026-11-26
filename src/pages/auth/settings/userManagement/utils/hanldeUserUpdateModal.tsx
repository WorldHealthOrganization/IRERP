import { TUser } from '@/validations/user.validation';
import { rem } from '@mantine/core';
import { modals } from '@mantine/modals';
import UserUpdateModal from '../modals/userRoleUpdateModal';

export const handleUserUpdateModal = (user: TUser) => {
  modals.open({
    centered: true,
    modalId: 'userUpdate',
    withCloseButton: false,
    padding: rem(24),
    size: 'lg',
    children: <UserUpdateModal user={user} />,
  });
};
