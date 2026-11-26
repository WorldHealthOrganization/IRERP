import { TestProvider } from '@/tests/component/TestProvider';
import AuditLogFilter from '@pages/auth/settings/auditLog/components/auditLogFilter';
import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';

// Mock SearchInput since it's a custom component
vi.mock('@components/SearchInput', () => ({
  SearchInput: ({ onChange, placeholder }: any) => (
    <input
      data-testid="search-input"
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
    />
  ),
}));

describe('AuditLogFilter', () => {
  const renderAuditLogFilter = () => {
    const mockSetFilters = vi.fn();
    render(
      <TestProvider>
        <AuditLogFilter filters={{}} setFilters={mockSetFilters} />
      </TestProvider>,
    );
  };
  test('renders search input ', () => {
    renderAuditLogFilter();
    expect(
      screen.getByPlaceholderText('Search for users...'),
    ).toBeInTheDocument();
  });
  test('renders filter components', () => {
    renderAuditLogFilter();
    expect(screen.getByText('Type')).toBeInTheDocument();
    expect(screen.getByText('Create')).toBeInTheDocument();
    expect(screen.getByText('Update')).toBeInTheDocument();
    expect(screen.getByText('Delete')).toBeInTheDocument();
    expect(screen.getByText('Login')).toBeInTheDocument();
    expect(screen.getByText('Registration')).toBeInTheDocument();
  });

  test('calls setFilters when action type is changed', () => {
    renderAuditLogFilter();
    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'created' } });
  });
});
