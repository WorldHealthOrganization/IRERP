import { TUser } from '@/validations/user.validation';
import { rem } from '@mantine/core';
import { modals } from '@mantine/modals';
import UserDeleteModal from '../modals/userDeleteModal';

export const handleUserDeleteModal = (user: TUser) => {
  modals.open({
    centered: true,
    modalId: 'userDelete',
    withCloseButton: false,
    padding: rem(24),
    size: 'lg',
    children: <UserDeleteModal user={user} />,
  });
};
