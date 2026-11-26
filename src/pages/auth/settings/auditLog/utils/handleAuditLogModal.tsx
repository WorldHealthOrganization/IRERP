import { TAuditlog } from '@/validations/auditlog.validation';
import { modals } from '@mantine/modals';
import AuditLogModal from '../modals/auditLogModal';

export const handleAuditLogModal = (auditData: TAuditlog) => {
  modals.open({
    centered: true,
    modalId: 'auditlog',
    withCloseButton: false,
    padding: '24px',
    size: 'xl',
    children: <AuditLogModal auditLog={auditData} />,
  });
};
