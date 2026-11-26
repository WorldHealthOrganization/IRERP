import { TestProvider } from '@/tests/component/TestProvider';
import { modals } from '@mantine/modals';
import { SuccessfulModal } from '@pages/auth/ircReview/components/HandleSuccessfullModal';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, test, vi } from 'vitest';

// 🧪 Mock hooks
vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useNavigate: () => vi.fn(),
    useParams: () => ({ id: 'irc-id' }),
  };
});

vi.mock('@hooks/useUserQuery', () => ({
  useUserQuery: () => ({
    data: { data: { my_irc: { id: 'irc-id' } } },
  }),
}));

vi.mock('@hooks/useFetch', () => ({
  default: vi.fn(() => ({
    data: { data: { name: 'Test IRC' } },
  })),
}));

vi.mock('@utils/rolePermissions', () => ({
  useRolePermission: () => ({
    checkPermission: () => true,
  }),
}));

vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: () => ({
    settings: { erc_name: 'My IRC' },
  }),
}));

vi.mock('@mantine/modals', () => {
  const close = vi.fn();
  const open = vi.fn();
  return {
    modals: {
      open,
      close,
    },
  };
});

describe('SuccessfulModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderModal = () =>
    render(
      <TestProvider>
        <MemoryRouter>
          <SuccessfulModal />
        </MemoryRouter>
      </TestProvider>,
    );

  test('renders modal with IRC name', () => {
    renderModal();

    expect(screen.getByText(/Test IRC/i)).toBeInTheDocument();

    expect(
      screen.getByText(/resignSuccessModal.subtitle/i),
    ).toBeInTheDocument();

    expect(screen.getByText(/resignSuccessModal.btn/i)).toBeInTheDocument();
  });

  test('calls modals.close and navigate on button click', () => {
    vi.mocked(modals.close).mockClear();

    renderModal();

    const button = screen.getByRole('button', {
      name: /resignSuccessModal.btn/i,
    });

    fireEvent.click(button);

    expect(modals.close).toHaveBeenCalledWith('successfulModal');
  });

  test('closes modal when X icon is clicked', () => {
    renderModal();

    const closeButton = screen.getByRole('button', {
      name: '',
    });

    fireEvent.click(closeButton);
    expect(modals.close).toHaveBeenCalledWith('successfulModal');
  });
});
