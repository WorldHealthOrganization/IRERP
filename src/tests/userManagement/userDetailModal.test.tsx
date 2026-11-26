import theme from '@/theme';
import { MantineProvider } from '@mantine/core';
import UserDetailModal from '@pages/auth/settings/userManagement/modals/userDetailModal';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { TestProvider } from '../component/TestProvider';
beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

// Mock UserManagementAction component
vi.mock(
  '@pages/auth/settings/userManagement/components/userManagementAction',
  () => ({
    default: () => <div data-testid="mock-user-management-action" />,
  }),
);

// Mock data
const mockUser = {
  id: '1',
  first_name: 'John',
  last_name: 'Doe',
  email: 'john.doe@example.com',
  is_active: true,
  is_superuser: false,
  technical_expertise: [{ id: '1', name: 'React' }],
  training_certificates: [{ id: '1', label: 'Advanced React' }],
  institutions: [{ id: '1', institution_name: 'MIT' }],
  date_joined: '2023-01-01',
  last_login: '2023-06-01T12:00:00Z',
  is_email_verified: true,
  image: null,
  middle_name: null,
};

const mockIRCMembers = {
  data: {
    results: [
      {
        irc_name: 'Test IRC',
        role: 'Admin',
        status: 'Active',
        appointment_date_start: '2023-01-01',
      },
    ],
  },
};

// Mock useFetch hook
vi.mock('@hooks/useFetch', () => ({
  default: vi.fn((url: string) => {
    if (url.includes('irc/members')) {
      return { data: mockIRCMembers, isLoading: false };
    }
    return { data: { data: mockUser }, isLoading: false };
  }),
}));

// Mock other hooks and components as needed
vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: () => ({
    settings: { erc_name: 'Test ERC' },
  }),
}));

describe('UserDetailModal', () => {
  const renderUserDetailModal = (id: string = '1') => {
    render(
      <TestProvider>
        <MemoryRouter>
          <MantineProvider theme={theme}>
            <UserDetailModal id={id} />
          </MantineProvider>
        </MemoryRouter>
      </TestProvider>,
    );
  };

  // --- Test Cases ---

  test('displays user info after loading', async () => {
    renderUserDetailModal();
    await waitFor(() => {
      expect(screen.getByTestId('user-detail-stack')).toBeInTheDocument();
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('john.doe@example.com')).toBeInTheDocument();
    });
  });

  // ... rest of your test cases ...
});
