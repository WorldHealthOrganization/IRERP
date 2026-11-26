import theme from '@/theme';
import { MantineProvider } from '@mantine/core';
import { modals } from '@mantine/modals';
import UserDeactivationConfirmModal from '@pages/auth/settings/userManagement/modals/userDeactivationConfirmationModal';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import type { ComponentProps } from 'react';

// Mock data
const mockUser = {
  id: '1',
  first_name: 'John',
  last_name: 'Doe',
} as unknown as ComponentProps<typeof UserDeactivationConfirmModal>['user'];

// Create test query client
const queryClient = new QueryClient();

// Mock hooks and components
vi.mock('@hooks/useFetch', () => ({
  default: vi.fn().mockImplementation((url: string, method: string) => {
    if (method === 'get') {
      return {
        data: {
          data: { error: 'Are you sure you want to deactivate this user?' },
        },
        isLoading: false,
      };
    }
    return {
      mutate: vi.fn(),
      isLoading: false,
    };
  }),
}));

vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: () => ({
    settings: { erc_name: 'Test ERC' },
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

vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <div>{tkey}</div>,
}));

describe('UserDeactivationConfirmModal', () => {
  const renderUserDeactivationModal = () => {
    return render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <MantineProvider theme={theme}>
            <UserDeactivationConfirmModal user={mockUser} />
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
    renderUserDeactivationModal();
    expect(
      screen.getByText('Are you sure you want to deactivate this user?'),
    ).toBeInTheDocument();
  });

  test('renders description', () => {
    renderUserDeactivationModal();
    expect(
      screen.getByText('userDeactivateModal.description'),
    ).toBeInTheDocument();
  });

  test('has deactivate and cancel buttons', () => {
    renderUserDeactivationModal();
    expect(screen.getByText('Deactivate User')).toBeInTheDocument();
    expect(screen.getByText('Cancel')).toBeInTheDocument();
  });

  test('closes modal when cancel button clicked', async () => {
    renderUserDeactivationModal();
    const cancelButton = screen.getByText('Cancel');
    fireEvent.click(cancelButton);

    await waitFor(() => {
      expect(modals.close).toHaveBeenCalledWith('membershipDeactivateModal');
    });
  });
});
