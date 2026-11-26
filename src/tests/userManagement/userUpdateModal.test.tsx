import { MantineProvider } from '@mantine/core';
import UserUpdateModal from '@pages/auth/settings/userManagement/modals/userRoleUpdateModal';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import type { ComponentProps } from 'react';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

// Mock data
const mockUser = {
  id: '1',
  first_name: 'John',
  last_name: 'Doe',
  is_superuser: false,
  irc_count: {
    count: 1,
    details: [{ id: 'test-irc' }],
  },
  middle_name: null,
} as unknown as ComponentProps<typeof UserUpdateModal>['user'];

// Create test query client
const queryClient = new QueryClient();

// Mock hooks and components
vi.mock('@hooks/useFetch', () => ({
  default: vi.fn(() => ({
    mutate: vi.fn(),
    isLoading: false,
  })),
}));

vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: () => ({
    settings: { name_of_national_organization_governing_erc: 'test-irc' },
  }),
}));

vi.mock('@mantine/notifications', () => ({
  notifications: {
    show: vi.fn(),
  },
}));

vi.mock('@mantine/modals', () => ({
  modals: {
    closeAll: vi.fn(),
    close: vi.fn(),
  },
}));

describe('UserUpdateModal', () => {
  const renderUserUpdateModal = () => {
    return render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <MantineProvider>
            <UserUpdateModal user={mockUser} />
          </MantineProvider>
        </MemoryRouter>
      </QueryClientProvider>,
    );
  };

  beforeEach(() => {
    vi.clearAllMocks();
    queryClient.clear();
  });

  test('renders modal title', () => {
    renderUserUpdateModal();
    expect(
      screen.getByText('Update User Role (on the platform)'),
    ).toBeInTheDocument();
  });

  test('displays user name', () => {
    renderUserUpdateModal();
    expect(screen.getByText('John Doe')).toBeInTheDocument();
  });

  test('shows role selection options', () => {
    renderUserUpdateModal();
    expect(screen.getByText('Super Admin')).toBeInTheDocument();
    expect(screen.getByText('Regular User')).toBeInTheDocument();
  });

  test('has confirmation checkbox', () => {
    renderUserUpdateModal();
    expect(
      screen.getByLabelText(/I understand the impact of this role change/i),
    ).toBeInTheDocument();
  });

  test('has cancel and update buttons', () => {
    renderUserUpdateModal();
    expect(screen.getByText('Cancel')).toBeInTheDocument();
    expect(screen.getByText('Update Role')).toBeInTheDocument();
  });

  test('update button is disabled when not confirmed', () => {
    renderUserUpdateModal();

    // Get the actual button element (not just the text span)
    const updateButton = screen.getByRole('button', { name: /Update Role/i });

    // Check disabled state
    expect(updateButton).toBeDisabled();
  });
  test('update button is enabled when confirmed', async () => {
    renderUserUpdateModal();
    const checkbox = screen.getByLabelText(
      /I understand the impact of this role change/i,
    );
    fireEvent.click(checkbox);

    await waitFor(() => {
      const updateButton = screen.getByText('Update Role');
      expect(updateButton).toBeEnabled();
    });
  });
});
