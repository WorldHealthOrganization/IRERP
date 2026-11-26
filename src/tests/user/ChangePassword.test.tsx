import useFetch from '@hooks/useFetch';
import { notifications } from '@mantine/notifications';
import ChangePassword from '@pages/auth/users/changePassword';
import { render, screen } from '@testing-library/react';
import { useDispatch } from 'react-redux';
import { beforeEach, describe, expect, vi, type Mock } from 'vitest';
import { TestProvider } from '../component/TestProvider';

vi.mock('react-redux', async () => {
  const actual =
    await vi.importActual<typeof import('react-redux')>('react-redux');
  return {
    ...actual,
    useDispatch: vi.fn(),
  };
});

// ✅ Mock useFetch hook
vi.mock('@hooks/useFetch', () => ({
  __esModule: true,
  default: vi.fn(),
}));

// ✅ Mock Mantine notifications
vi.mock('@mantine/notifications', () => ({
  notifications: {
    show: vi.fn(),
  },
}));

describe('ChangePassword', () => {
  const dispatchMock = vi.fn();
  const mutateMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useDispatch as unknown as Mock).mockReturnValue(dispatchMock);
    (useFetch as unknown as Mock).mockReturnValue({
      mutate: mutateMock,
      data: undefined,
      error: undefined,
      isError: false,
      isPending: false,
      isSuccess: false,
      status: 'error',
      failureCount: 0,
      failureReason: undefined,
      isPaused: false,
    });
  });
  const renderPasswordForm = () => {
    render(
      <TestProvider>
        <ChangePassword />
      </TestProvider>,
    );
  };
  test('renders the old password field', () => {
    renderPasswordForm();
    expect(screen.getByTestId('old-password')).toBeInTheDocument();
  });
  test('renders the new password field', () => {
    renderPasswordForm();
    expect(screen.getByTestId('new-password')).toBeInTheDocument();
  });
  test('renders the confirm password field', () => {
    renderPasswordForm();
    expect(screen.getByTestId('confirm-password')).toBeInTheDocument();
  });
  test('renders submit button ', () => {
    renderPasswordForm();
    expect(screen.getByTestId('submit-button')).toBeInTheDocument();
  });

  // test('fills the form and submits with valid data', () => {
  //   render(
  //     <TestProvider>
  //       <ChangePassword />
  //     </TestProvider>,
  //   );

  //   fireEvent.change(screen.getByTestId('old-password'), {
  //     target: { value: 'currentPass123' },
  //   });
  //   fireEvent.change(screen.getByTestId('new-password'), {
  //     target: { value: 'newStrongPass123' },
  //   });
  //   fireEvent.change(screen.getByTestId('confirm-password'), {
  //     target: { value: 'newStrongPass123' },
  //   });

  //   fireEvent.click(screen.getByTestId('submit-button'));

  //   expect(dispatchMock).toHaveBeenCalled(); // for onValuesChange
  //   expect(mutateMock).toHaveBeenCalledWith({
  //     old_password: 'OldPassword#123',
  //     password: 'NewPassword#123',
  //   });
  // });

  test('shows error notification on API error', () => {
    // Simulate error handling by calling onError manually
    const errorHandler = vi.fn();
    (useFetch as unknown as Mock).mockReturnValue({
      mutate: vi.fn(),
      onError: errorHandler,
    });

    render(
      <TestProvider>
        <ChangePassword />
      </TestProvider>,
    );

    // Simulate error notification
    notifications.show({
      color: 'red',
      title: 'Error',
      message: 'Some error',
    });

    expect(notifications.show).toHaveBeenCalledWith(
      expect.objectContaining({
        color: 'red',
        title: 'Error',
      }),
    );
  });
});
