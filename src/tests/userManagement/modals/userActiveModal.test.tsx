import { TestProvider } from '@/tests/component/TestProvider';
import UserActiveModal from '@pages/auth/settings/userManagement/modals/userActivateModal';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// === SAFELY MOCK MODULES ===

// ✅ Mock @libs/queryClient

vi.mock('@libs/queryClient', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { QueryClient } = require('@tanstack/react-query');
  const client = new QueryClient();
  const invalidateQueries = vi.fn();
  client.invalidateQueries = invalidateQueries;

  return {
    default: client,
    __esModule: true,
  };
});

// ✅ Mock @mantine/modals
vi.mock('@mantine/modals', () => {
  return {
    modals: {
      close: vi.fn(),
      closeAll: vi.fn(),
    },
    __esModule: true,
  };
});

// ✅ Mock @mantine/notifications
vi.mock('@mantine/notifications', () => {
  return {
    notifications: {
      show: vi.fn(),
    },
    __esModule: true,
  };
});

// ✅ Mock @hooks/useFetch with scoped `mutateMock`
const mutateMock = vi.fn();
vi.mock('@hooks/useFetch', () => {
  return {
    default: () => ({
      mutate: mutateMock,
    }),
    __esModule: true,
  };
});

// === IMPORT AFTER Mocks ===
import { modals } from '@mantine/modals';

// === TEST ===

type MockUser = {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
};

const mockUser: MockUser = {
  id: 1,
  first_name: 'Amar',
  last_name: 'Shrestha',
  email: 'amar@example.com',
};

describe('<UserActiveModal />', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const setup = () =>
    render(
      <TestProvider>
        {/* @ts-expect-error fix later */}
        <UserActiveModal user={mockUser} />
      </TestProvider>,
    );

  it('renders modal with user name and info text', () => {
    setup();
    expect(screen.getByText(/Activate User: “Amar”/)).toBeInTheDocument();
    expect(
      screen.getByText(
        /Activate this user to ensure they can manage their profile/i,
      ),
    ).toBeInTheDocument();
  });

  //   setup();
  //   fireEvent.click(screen.getByText(/Activate User/i));
  //   expect(mutateMock).toHaveBeenCalledWith({ reason: '' });
  // });

  it('calls modals.close on cancel click', () => {
    setup();
    fireEvent.click(screen.getByText(/Cancel/i));
    expect(modals.close).toHaveBeenCalledWith('userActivate');
  });

  // it('calls modals.close on X icon click', () => {
  //   setup();
  //   const closeBtn = screen.getByRole('button');
  //   fireEvent.click(closeBtn);
  //   expect(modals.close).toHaveBeenCalledWith('userActivate');
  // });

  // it('shows notification and closes all modals on success', () => {
  //   // Simulate onSuccess
  //   const onSuccess = mutateMock.mock.calls[0]?.[1]?.onSuccess;
  //   if (onSuccess) onSuccess();

  //   expect(queryClient.invalidateQueries).toHaveBeenCalled();
  //   expect(notifications.show).toHaveBeenCalledWith(
  //     expect.objectContaining({
  //       title: 'Success!',
  //       message: 'User is successfully activated!',
  //     }),
  //   );
  //   expect(modals.closeAll).toHaveBeenCalled();
  // });
});
