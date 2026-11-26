import { TAuditlog } from '@/validations/auditlog.validation';
import { modals } from '@mantine/modals';
import AuditLogModal from '@pages/auth/settings/auditLog/modals/auditLogModal';
import { handleAuditLogModal } from '@pages/auth/settings/auditLog/utils/handleAuditLogModal';
import { vi } from 'vitest';

// Mock the dependencies
vi.mock('@mantine/modals');
vi.mock('../modals/auditLogModal', () => ({
  default: () => <div>AuditLogModal</div>,
}));

describe('handleAuditLogModal', () => {
  const mockAuditData = {
    id: '1',
    action: 'CREATE',
    entity_type: 'User',
    entity_id: '123',
    details: { field: 'name', old_value: 'John', new_value: 'Jonathan' },
    timestamp: '2023-01-01T00:00:00Z',
    user: {
      id: 'user-1',
      name: 'Admin User',
      email: 'admin@example.com',
    },
  } as unknown as TAuditlog;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should open modal with correct parameters', () => {
    handleAuditLogModal(mockAuditData);

    expect(modals.open).toHaveBeenCalledWith({
      centered: true,
      modalId: 'auditlog',
      withCloseButton: false,
      padding: '24px',
      size: 'xl',
      children: <AuditLogModal auditLog={mockAuditData} />,
    });
  });

  it('should pass the correct audit data to the modal', () => {
    const testCases = [
      {
        name: 'complete audit data',
        data: {
          id: '1',
          action: 'CREATE',
          entity_type: 'User',
          entity_id: '123',
          details: { field: 'name', old_value: 'John', new_value: 'Jonathan' },
          timestamp: '2023-01-01T00:00:00Z',
          user: {
            id: 'user-1',
            name: 'Admin User',
            email: 'admin@example.com',
          },
        },
      },
      {
        name: 'minimal audit data',
        data: {
          id: '2',
          action: 'UPDATE',
          entity_type: 'Post',
          entity_id: '456',
          timestamp: '2023-01-02T00:00:00Z',
          user: {
            id: 'user-2',
            name: 'Editor User',
            email: 'editor@example.com',
          },
        },
      },
    ];

    testCases.forEach(({ data }) => {
      vi.mocked(modals.open).mockClear();
      handleAuditLogModal(data as unknown as TAuditlog);

      const modalCall = vi.mocked(modals.open).mock.calls[0][0] as {
        children: React.ReactElement<{ auditLog: unknown }>;
      };
      expect(modalCall.children.props.auditLog).toEqual(data);
    });
  });

  it('should use consistent modal configuration', () => {
    handleAuditLogModal(mockAuditData);

    const modalCall = vi.mocked(modals.open).mock.calls[0][0] as {
      children: React.ReactElement<{ auditLog: unknown }>;
    };
    expect(modalCall).toMatchObject({
      centered: true,
      modalId: 'auditlog',
      withCloseButton: false,
      padding: '24px',
      size: 'xl',
    });
  });

  it('should handle different audit log data structures', () => {
    const minimalAuditData = {
      id: '2',
      action: 'UPDATE',
      entity_type: 'Post',
      entity_id: '456',
      timestamp: '2023-01-02T00:00:00Z',
      user: {
        id: 'user-2',
        name: 'Editor User',
        email: 'editor@example.com',
      },
    } as unknown as TAuditlog;

    handleAuditLogModal(minimalAuditData);

    const modalCall = vi.mocked(modals.open).mock.calls[0][0] as {
      children: React.ReactElement<{ auditLog: unknown }>;
    };
    expect(modalCall.children.props.auditLog).toEqual(minimalAuditData);
  });
});
