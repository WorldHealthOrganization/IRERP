import { modals } from '@mantine/modals';
import ManageAccountUserTable from './manageAccountUserTable';

export const MANAGE_ACCOUNT_USER_MODAL_ID = 'manageAccountUser';

export function openManageAccountUserModal() {
  modals.open({
    centered: true,
    size: 'xl',
    modalId: MANAGE_ACCOUNT_USER_MODAL_ID,
    withCloseButton: false,
    children: <ManageAccountUserTable />,
  });
}
