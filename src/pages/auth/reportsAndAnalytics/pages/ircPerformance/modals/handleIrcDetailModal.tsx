import { rem } from '@mantine/core';
import { modals } from '@mantine/modals';
import IrcDetailModal from './IrcDetailModal';

export const openIrcDetailModal = (id: ID) => {
  modals.open({
    modalId: 'ircDetail',
    centered: true,
    withCloseButton: false,
    padding: rem(24),
    size: 'lg',
    children: <IrcDetailModal id={id} />,
  });
};
