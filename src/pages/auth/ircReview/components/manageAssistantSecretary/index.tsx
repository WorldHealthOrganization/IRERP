import { modals } from '@mantine/modals';
import { ManageAssistantSecretaryTable } from './manageAssistantSecretaryTable';

export default function handleManageAssistantSecretaryModal() {
  modals.open({
    centered: true,
    size: 'xl',
    modalId: 'manageAssistantSecretary',
    withCloseButton: false,

    children: <ManageAssistantSecretaryTable />,
  });
}
