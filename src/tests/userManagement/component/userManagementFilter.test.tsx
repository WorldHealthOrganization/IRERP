import { TestProvider } from '@/tests/component/TestProvider';
import UserManagementFilter from '@pages/auth/settings/userManagement/components/userManagementFilter';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useSearchParams } from 'react-router-dom';
import { beforeEach, describe, it, vi, type Mock } from 'vitest';

// Mock react-router's useSearchParams
vi.mock('react-router-dom', async (importActual) => {
  const actual = await importActual<typeof import('react-router-dom')>();
  return {
    ...actual,
    useSearchParams: vi.fn(),
  };
});

describe('UserManagementFilter', () => {
  const setFilters = vi.fn();
  const open = vi.fn();

  const mockSearchParams = new URLSearchParams({
    status: 'active',
    role: 'admin',
    offset: '0',
    limit: '10',
  });

  beforeEach(() => {
    vi.clearAllMocks();
    (useSearchParams as unknown as Mock).mockReturnValue([mockSearchParams]);
  });

  const renderComponent = () =>
    render(
      <TestProvider>
        <MemoryRouter>
          <UserManagementFilter
            filters={{}}
            setFilters={setFilters}
            open={open}
          />
        </MemoryRouter>
      </TestProvider>,
    );

  it('renders search input and filter button', () => {
    renderComponent();

    expect(
      screen.getByPlaceholderText('Search for users...'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /filters/i }),
    ).toBeInTheDocument();
  });

  // it('calls setFilters when user types in search input', () => {
  //   renderComponent();

  //   const input = screen.getByPlaceholderText('Search for users...');
  //   fireEvent.change(input, { target: { value: 'test user' } });

  //   expect(setFilters).toHaveBeenCalledWith({ query: 'test user' });
  // });

  it('displays badge with correct count when filters are active', () => {
    renderComponent();

    const badge = screen.getByText('2'); // status and role are filters; offset/limit excluded
    expect(badge).toBeInTheDocument();
  });

  it('calls open when filter button is clicked', () => {
    renderComponent();

    const button = screen.getByRole('button', { name: /filters/i });
    fireEvent.click(button);

    expect(open).toHaveBeenCalled();
  });
});
