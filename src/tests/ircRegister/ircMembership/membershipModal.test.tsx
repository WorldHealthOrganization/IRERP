import { TestProvider } from '@/tests/component/TestProvider';
import * as useFetchHook from '@hooks/useFetch';
import MembershipModal from '@pages/auth/ircRegister/ircMembership/membershipModal';
import * as useAppSettingsHook from '@pages/auth/settings/platformConfig/hooks/AppSetting';
import { render, screen } from '@testing-library/react';
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
  type Mock,
} from 'vitest';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

beforeEach(() => {
  const mutate = vi.fn();

  // Mock implementation to return different values on calls
  const mockUseFetch = vi
    .fn()
    .mockReturnValueOnce({
      mutate, // deleteFutureRole
      isPending: false,
    })
    .mockReturnValueOnce({
      mutate, // updateMember (this one controls the button)
      isPending: true,
    })
    .mockReturnValueOnce({
      mutate, // addMember
      isPending: false,
    });

  (vi.spyOn(useFetchHook, 'default') as unknown as Mock).mockImplementation(
    mockUseFetch,
  );
});

vi.mock('@components/ProtectedImage', () => ({
  __esModule: true,
  // @ts-expect-error ignore
  default: ({ children }) => (
    <div data-testid="protected-image">{children}</div>
  ),
}));

vi.mock('@mantine/modals', async () => {
  const actual =
    await vi.importActual<typeof import('@mantine/modals')>('@mantine/modals');
  return {
    ...actual,
    modals: {
      ...actual.modals,
      closeAll: vi.fn(),
      close: vi.fn(),
    },
  };
});

describe('MembershipModal', () => {
  const mockMember = {
    id: '1',
    irc: 'irc-1',
    role: 'member',
    profile: {
      id: 'profile-1',
      first_name: 'Jane',
      middle_name: 'A',
      last_name: 'Doe',
      image: '',
    },
    appointment_date_start: '2023-01-01',
    appointment_date_end: '2023-12-31',
    appointment_letter: [{ id: 'doc-1', title: 'AppointmentDoc.pdf' }],
    future_role: [],
    previous_role: [],
  };

  beforeEach(() => {
    (
      vi.spyOn(useAppSettingsHook, 'useAppSettings') as unknown as Mock
    ).mockReturnValue({
      settings: { standard_appointment_duration: 0 },
    });

    (vi.spyOn(useFetchHook, 'default') as unknown as Mock).mockImplementation(
      () => ({
        mutate: vi.fn(),
        mutateAsync: vi.fn(),
        isPending: false,
      }),
    );
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders member profile info and form fields with uploaded file title', () => {
    render(
      <TestProvider>
        {/* @ts-expect-error ignore */}
        <MembershipModal member={mockMember} />
      </TestProvider>,
    );

    expect(screen.getByTestId('protected-image')).toBeInTheDocument();
    expect(screen.getByText(/Jane A Doe/)).toBeInTheDocument();
    expect(screen.getByText(/AppointmentDoc/i)).toBeInTheDocument();
  });

  it('renders placeholder "Appointment Letter" if no appointment letter uploaded', () => {
    const mockMemberNoFile = {
      ...mockMember,
      appointment_letter: [],
    };

    render(
      <TestProvider>
        {/* @ts-expect-error ignore */}
        <MembershipModal member={mockMemberNoFile} />
      </TestProvider>,
    );

    expect(screen.getByText('Appointment Letter')).toBeInTheDocument();
  });

  it('disables Save/Update button when mutation is pending', () => {
    const mutate = vi.fn();
    const mutateAsync = vi.fn();

    const mockUseFetch = vi
      .fn()
      .mockReturnValueOnce({
        mutate,
        mutateAsync,
        isPending: false, // deleteFutureRole
      })
      .mockReturnValueOnce({
        mutate,
        mutateAsync,
        isPending: true, // updateMember (controls button disabling)
      })
      .mockReturnValueOnce({
        mutate,
        mutateAsync,
        isPending: false, // addMember
      });

    (vi.spyOn(useFetchHook, 'default') as unknown as Mock).mockImplementation(
      mockUseFetch,
    );

    render(
      <TestProvider>
        {/* @ts-expect-error ignore */}
        <MembershipModal member={mockMember} />
      </TestProvider>,
    );

    const saveUpdateButton = screen
      .getAllByRole('button')
      .find((btn) => /save|update/i.test(btn.textContent || ''));

    expect(saveUpdateButton).toBeDisabled();
  });
});
