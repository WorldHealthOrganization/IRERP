import { TUser } from '@/validations/user.validation';
import { rem } from '@mantine/core';
import { modals } from '@mantine/modals';
import UserActiveModal from '../modals/userActivateModal';

export const handleUserActivateModal = (user: TUser) => {
  modals.open({
    centered: true,
    modalId: 'userActivate',
    withCloseButton: false,
    padding: rem(24),
    size: 'md',
    children: <UserActiveModal user={user} />,
  });
};
