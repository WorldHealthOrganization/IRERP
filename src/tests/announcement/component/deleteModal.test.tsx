// src/tests/DeleteModal.test.tsx

import { TestProvider } from '@/tests/component/TestProvider';
import DeleteModal from '@components/Modals/modalsProvider';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import type { ComponentProps } from 'react';

vi.mock('@hooks/useFetch', () => ({
  __esModule: true,
  default: vi.fn(() => ({ mutate: vi.fn() })),
}));

vi.mock('@mantine/notifications', () => ({
  notifications: {
    show: vi.fn(),
  },
}));

vi.mock('@utils/toastError', () => ({
  __esModule: true,
  default: vi.fn(),
}));

const mockCloseModal = vi.fn();

const props = {
  id: 'modal-id',
  context: { closeModal: mockCloseModal },
  innerProps: {
    id: 101,
    url: '/mock-delete/101',
    title: 'Delete Item',
    desc: 'Are you sure you want to delete this item?',
    successMessage: 'Item deleted successfully!',
  },
} as unknown as ComponentProps<typeof DeleteModal>;
describe('<DeleteModal />', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });
  const renderDeleteModal = () =>
    render(
      <TestProvider>
        <DeleteModal {...props} />
      </TestProvider>,
    );

  test('renders modal with buttons and content', () => {
    renderDeleteModal();

    expect(screen.getByText('Delete Item')).toBeInTheDocument();
    expect(
      screen.getByText('Are you sure you want to delete this item?'),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /delete/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
  });

  test('clicking cancel closes the modal', async () => {
    renderDeleteModal();

    await userEvent.click(screen.getByRole('button', { name: /cancel/i }));
    expect(mockCloseModal).toHaveBeenCalledWith('modal-id');
  });
});
