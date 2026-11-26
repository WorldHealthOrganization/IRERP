import { rem } from '@mantine/core';
import { modals } from '@mantine/modals';
import UserDetailModal from '../modals/userDetailModal';

export const handleUserDetailModal = (id: ID) => {
  modals.open({
    centered: true,
    modalId: 'userDetail',
    withCloseButton: false,
    padding: rem(24),
    size: 'lg',
    children: <UserDetailModal id={id} />,
  });
};
