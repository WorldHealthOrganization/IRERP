import { TestProvider } from '@/tests/component/TestProvider';
import UserDeleteModal from '@pages/auth/settings/userManagement/modals/userDeleteModal';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import type { ComponentProps } from 'react';

// Mock user data
const mockUser = {
  id: 'user123',
  first_name: 'John',
  middle_name: 'M.',
  last_name: 'Doe',
} as unknown as ComponentProps<typeof UserDeleteModal>['user'];

// Mock useFetch for delete
const mockMutate = vi.fn();

vi.mock('@hooks/useFetch', async () => {
  const actual =
    await vi.importActual<typeof import('@hooks/useFetch')>('@hooks/useFetch');
  return {
    __esModule: true,
    ...actual,
    default: vi.fn(() => ({
      mutate: mockMutate,
    })),
  };
});

// Mock modals
vi.mock('@mantine/modals', () => ({
  modals: {
    close: vi.fn(),
    closeAll: vi.fn(),
  },
}));

describe('UserDeleteModal', () => {
  const renderDeleteModal = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <UserDeleteModal user={mockUser} />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  // test('renders user full name and delete text', () => {
  //   renderDeleteModal();

  //   const deleteUserElements = screen.getAllByText(/Delete User/i);
  //   expect(deleteUserElements.length).toBeGreaterThan(0);

  //   expect(
  //     screen.getByText((content, element) => {
  //       if (element?.tagName.toLowerCase() === 'label') return false;
  //       return (
  //         content.includes('John') &&
  //         content.includes('Doe') &&
  //         content.includes('will be deleted')
  //       );
  //     }),
  //   ).toBeInTheDocument();

  //   expect(
  //     screen.getByLabelText(/Please provide a reason for delete/i),
  //   ).toBeInTheDocument();
  // });

  test('shows error if submitted with empty reason', async () => {
    renderDeleteModal();

    fireEvent.click(screen.getByRole('button', { name: /Delete User/i }));

    const errorText = await screen.findByText(
      (text, element) =>
        text.includes('Please provide a reason') &&
        element?.tagName.toLowerCase() !== 'label',
    );

    expect(errorText).toBeInTheDocument();
  });

  test('calls deleteUser.mutate when valid reason is provided', async () => {
    renderDeleteModal();

    const textarea = screen.getByLabelText(/Please provide a reason/i);
    fireEvent.change(textarea, { target: { value: 'Violation of terms' } });

    fireEvent.click(screen.getByRole('button', { name: /Delete User/i }));

    await waitFor(() => {
      expect(mockMutate).toHaveBeenCalledWith({ id: 'user123' });
    });
  });
});
