import { TestProvider } from '@/tests/component/TestProvider';
import DeleteModal from '@components/Modals/modalsProvider';
import useFetch from '@hooks/useFetch';
import { MantineProvider } from '@mantine/core';
import { ModalsProvider } from '@mantine/modals';
import { Notifications } from '@mantine/notifications';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import type { Mock } from 'vitest';

vi.mock('@hooks/useFetch', () => ({
  default: vi.fn(),
}));

vi.mock('@utils/toastError', () => ({
  default: vi.fn(),
}));

vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <MantineProvider>
    <Notifications />
    {children}
  </MantineProvider>
);

describe('DeleteModal', () => {
  const closeModal = vi.fn();
  const mutate = vi.fn();

  const defaultProps = {
    context: { closeModal },
    id: 'modal-id',
    innerProps: {
      url: '/delete/resource',
      id: '123',
      title: 'Delete item?',
      desc: 'Are you sure you want to delete this?',
      successMessage: 'Deleted successfully!',
      errorMessage: 'Delete failed!',
    },
  };
  beforeEach(() => {
    vi.clearAllMocks();
  });
  const renderComponent = () => {
    (useFetch as unknown as Mock).mockReturnValue({
      mutate,
      isLoading: false,
      error: null,
    });

    render(
      <TestProvider>
        <ModalsProvider>
          <DeleteModal {...defaultProps} />
        </ModalsProvider>
      </TestProvider>,
      { wrapper: Wrapper },
    );
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders modal title and description', () => {
    renderComponent();
    expect(screen.getByText('Delete item?')).toBeInTheDocument();
    expect(
      screen.getByText('Are you sure you want to delete this?'),
    ).toBeInTheDocument();
  });

  test('calls mutate on delete button click', () => {
    renderComponent();
    fireEvent.click(screen.getByText('buttonConfig.deleteBtn'));
    expect(mutate).toHaveBeenCalledWith({ id: '123' });
  });

  test('calls closeModal on cancel button click', () => {
    renderComponent();
    fireEvent.click(screen.getByText('buttonConfig.cancelBtn'));
    expect(closeModal).toHaveBeenCalledWith('modal-id');
  });

  test('calls closeModal on close icon click', () => {
    renderComponent();
    fireEvent.click(screen.getByLabelText(/close modal/i));
    expect(closeModal).toHaveBeenCalledWith('modal-id');
  });
});
