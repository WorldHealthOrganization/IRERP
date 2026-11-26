import { TestProvider } from '@/tests/component/TestProvider';
import StatusModal from '@components/Modals/statusModal';
import useFetch from '@hooks/useFetch';
import { MantineProvider } from '@mantine/core';
import { ModalsProvider } from '@mantine/modals';
import { Notifications } from '@mantine/notifications';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';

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

describe('StatusModal', () => {
  const closeModal = vi.fn();
  const mutate = vi.fn();

  const defaultProps = {
    context: { closeModal },
    id: 'status-modal-id',
    innerProps: {
      url: '/api/items/123',
      id: '123',
      title: 'Change Status?',
      desc: 'Do you want to activate or deactivate this item?',
      successMessage: 'Status updated!',
      errorMessage: 'Status update failed!',
      status: 'active',
      deActivateButton: 'Deactivate',
      activateButton: 'Activate',
    },
  };

  const renderComponent = (overrideProps = {}) => {
    (useFetch as any).mockReturnValue({
      mutate,
      isLoading: false,
      error: null,
    });

    render(
      <TestProvider>
        <ModalsProvider>
          <StatusModal {...{ ...defaultProps, ...overrideProps }} />
        </ModalsProvider>
      </TestProvider>,
      { wrapper: Wrapper },
    );
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders title and description correctly', () => {
    renderComponent();
    expect(screen.getByText('Change Status?')).toBeInTheDocument();
    expect(
      screen.getByText('Do you want to activate or deactivate this item?'),
    ).toBeInTheDocument();
  });

  test('calls mutate with correct payload for string "active" status', () => {
    renderComponent();
    fireEvent.click(screen.getByText('Deactivate Institution'));
    expect(mutate).toHaveBeenCalledWith({ status: 'inactive' });
  });

  test('calls mutate with correct payload for string "inactive" status', () => {
    renderComponent({
      innerProps: { ...defaultProps.innerProps, status: 'inactive' },
    });
    fireEvent.click(screen.getByText('Activate Institution'));
    expect(mutate).toHaveBeenCalledWith({ status: 'active' });
  });

  test('calls mutate with correct payload for boolean status true', () => {
    renderComponent({
      innerProps: { ...defaultProps.innerProps, status: true },
    });
    fireEvent.click(screen.getByText('Deactivate Deactivate'));
    expect(mutate).toHaveBeenCalledWith({ is_active: false });
  });

  test('calls mutate with correct payload for boolean status false', () => {
    renderComponent({
      innerProps: { ...defaultProps.innerProps, status: false },
    });
    fireEvent.click(screen.getByText('Activate Activate'));
    expect(mutate).toHaveBeenCalledWith({ is_active: true });
  });

  test('calls closeModal on cancel button click', () => {
    renderComponent();
    fireEvent.click(screen.getByText('buttonConfig.cancelBtn'));
    expect(closeModal).toHaveBeenCalledWith('status-modal-id');
  });

  test('calls closeModal on close icon click', () => {
    renderComponent();
    fireEvent.click(screen.getByLabelText(/close modal/i));
    expect(closeModal).toHaveBeenCalledWith('status-modal-id');
  });
});
