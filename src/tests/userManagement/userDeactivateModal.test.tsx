import { TestProvider } from '@/tests/component/TestProvider';
import UserDeactivateModal from '@pages/auth/settings/userManagement/modals/userDeactivateModal';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

// Mocks
vi.mock('@hooks/useFetch', async () => {
  const actual =
    await vi.importActual<typeof import('@hooks/useFetch')>('@hooks/useFetch');
  return {
    ...actual,
    default: vi.fn((url: string, method: string) => {
      if (method === 'get') {
        return {
          data: { data: { can_delete_profile: true } },
        };
      }
      if (method === 'post') {
        return {
          mutate: vi.fn(),
        };
      }
    }),
  };
});

vi.mock('@mantine/modals', () => ({
  modals: {
    close: vi.fn(),
    closeAll: vi.fn(),
  },
}));

vi.mock('@mantine/notifications', () => ({
  notifications: {
    show: vi.fn(),
  },
}));

vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: () => ({
    settings: { settings: { erc_name: 'Test IRC' } },
  }),
}));

// Sample user
const mockUser = {
  id: 1,
  first_name: 'John',
  middle_name: 'D',
  last_name: 'Doe',
} as any;

// Render Helper
const renderUserDeactivateModal = () => {
  render(
    <TestProvider>
      <MemoryRouter>
        <UserDeactivateModal user={mockUser} />
      </MemoryRouter>
    </TestProvider>,
  );
};

describe('UserDeactivateModal Component', () => {
  test('renders user full name and reason input', () => {
    renderUserDeactivateModal();
    expect(screen.getByText(/John D Doe/i)).toBeInTheDocument();
    expect(
      screen.getByLabelText(/please provide a reason for deactivation/i),
    ).toBeInTheDocument();
  });

  test('renders action buttons', () => {
    renderUserDeactivateModal();
    expect(
      screen.getByRole('button', { name: /cancel & keep user active/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /deactivate user/i }),
    ).toBeInTheDocument();
  });

  test('shows validation error when reason is empty', async () => {
    renderUserDeactivateModal();
    const submitButton = screen.getByRole('button', {
      name: /deactivate user/i,
    });

    fireEvent.click(submitButton);

    // The field label uses the same words, so match the error message exactly
    expect(
      await screen.findByText('Please provide a reason for deactivation.'),
    ).toBeInTheDocument();
  });
});
