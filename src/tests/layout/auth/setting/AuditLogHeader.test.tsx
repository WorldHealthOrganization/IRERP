import { TestProvider } from '@/tests/component/TestProvider';
import AuditLogHeader from '@pages/auth/settings/auditLog/components/auditLogHeader';
import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';

// Mock usePlatformSettings
vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: () => ({
    settings: {
      erc_name: 'IRC',
    },
  }),
}));

describe('AuditLogHeader', () => {
  const renderAuditHeader = () => {
    const mockSetFilters = vi.fn();
    render(
      <TestProvider>
        <AuditLogHeader setFilters={mockSetFilters} />
      </TestProvider>,
    );
  };
  test('renders heading ', () => {
    renderAuditHeader();
    expect(screen.getByText('Audit Logs')).toBeInTheDocument();
  });
  test('renders description', () => {
    renderAuditHeader();
    expect(
      screen.getByText(
        /View detailed records of user actions and system events/i,
      ),
    ).toBeInTheDocument();
  });

  test('renders all tabs including dynamic IRC tab', () => {
    renderAuditHeader();
    expect(screen.getByText('All')).toBeInTheDocument();
    expect(screen.getByText('User')).toBeInTheDocument();
    expect(screen.getByText('IRC')).toBeInTheDocument();
    expect(screen.getByText('Announcement')).toBeInTheDocument();
    expect(screen.getByText('Platform Configuration')).toBeInTheDocument();
  });

  test('calls setFilters with correct value on tab change', () => {
    const mockSetFilters = vi.fn();

    render(
      <TestProvider>
        <AuditLogHeader setFilters={mockSetFilters} />
      </TestProvider>,
    );

    const userTab = screen.getByText('User');
    fireEvent.click(userTab);

    expect(mockSetFilters).toHaveBeenCalledWith({ model_name: 'profile' });
  });
});
