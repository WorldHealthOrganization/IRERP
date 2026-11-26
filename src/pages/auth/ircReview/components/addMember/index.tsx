import { modals } from '@mantine/modals';
import AddMember from './addMemberModal';

export const ADD_ASSISTANT_SECRETARY_MODAL_ID = 'addAssistantSecretary';
export const ADD_ACCOUNT_USER_MODAL_ID = 'addAccountUser';

export const openAddAssistantSecretaryModal = () =>
  modals.open({
    centered: true,
    size: 'xl',
    modalId: ADD_ASSISTANT_SECRETARY_MODAL_ID,
    withCloseButton: false,

    children: <AddMember />,
  });

export const openAddAccountUserModal = () =>
  modals.open({
    centered: true,
    size: 'xl',
    modalId: ADD_ACCOUNT_USER_MODAL_ID,
    withCloseButton: false,

    children: <AddMember isAccountUser modalId={ADD_ACCOUNT_USER_MODAL_ID} />,
  });
