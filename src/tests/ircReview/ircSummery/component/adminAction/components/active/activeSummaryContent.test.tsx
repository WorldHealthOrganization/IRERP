import ActiveSummaryContent from '@pages/auth/ircReview/ircSummary/components/adminAction/components/active/activeSummaryContent';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import dayjs from 'dayjs';

// Mocks
vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useParams: () => ({ id: '1' }),
  };
});

vi.mock('react-redux', async () => {
  const actual =
    await vi.importActual<typeof import('react-redux')>('react-redux');
  return {
    ...actual,
    useSelector: vi.fn(),
  };
});

vi.mock('@hooks/useFetch', () => ({
  __esModule: true,
  default: vi.fn(),
}));

vi.mock(
  '@pages/auth/ircReview/ircSummary/components/adminAction/components/active/renewalNotice',
  () => ({
    __esModule: true,
    default: () => <div data-testid="renewal-notice" />,
  }),
);

vi.mock(
  '@pages/auth/ircReview/ircSummary/components/adminAction/components/active/renewal',
  () => ({
    __esModule: true,
    default: () => <div data-testid="renewal-summary" />,
  }),
);

vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <div>{tkey}</div>,
}));

vi.mock('@utils/rolePermissions', () => ({
  useRolePermission: () => ({
    checkPermission: () => true,
    role: 'secretary_admin',
    isSuperAdmin: false,
  }),
}));

// Default platform settings
vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: () => ({
    settings: {
      settings: {
        erc_name: 'TestIRC',
      },
    },
  }),
}));

import { TestProvider } from '@/tests/component/TestProvider';
import theme from '@/theme';
import useFetch from '@hooks/useFetch';
import { MantineProvider } from '@mantine/core';
import { useSelector } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';

const expiringTenure = (endDate: string) => ({
  id: 837,
  profile: {
    id: 386,
    fullname: 'Rupak1 Lamichhane',
    email: 'routing12@example.com',
  },
  role: 'secretary_admin',
  status: 'active',
  appointment_date_start: '2026-02-01',
  appointment_date_end: endDate,
  duration_remaining: '1 month, 3 weeks',
  irc: 147,
  irc_name: 'New IRC',
});

const renderComponent = () => {
  (useSelector as any).mockReturnValue({ id: '386' });

  return render(
    <MantineProvider theme={theme}>
      <MemoryRouter>
        <TestProvider>
          <ActiveSummaryContent />
        </TestProvider>
      </MemoryRouter>
    </MantineProvider>,
  );
};

describe('ActiveSummaryContent - full coverage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders renewal notice and no tenure notices when no matching tenure', () => {
    (useFetch as any).mockReturnValue({
      data: { data: { results: [] } },
    });

    renderComponent();

    expect(screen.getByTestId('renewal-notice')).toBeInTheDocument();
    expect(
      screen.queryByTestId('tenure-expiring-notice'),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId('tenure-expired-notice'),
    ).not.toBeInTheDocument();
  });

  it('renders tenure expiring soon notice for own profile', () => {
    const endDate = dayjs().add(2, 'month').format('YYYY-MM-DD');
    (useFetch as any).mockReturnValue({
      data: { data: { results: [expiringTenure(endDate)] } },
    });

    renderComponent();

    expect(screen.getByTestId('tenure-expiring-notice')).toBeInTheDocument();
    expect(
      screen.queryByTestId('tenure-expired-notice'),
    ).not.toBeInTheDocument();
  });

  it('renders tenure expired notice for own profile', () => {
    const endDate = dayjs().subtract(1, 'month').format('YYYY-MM-DD');
    (useFetch as any).mockReturnValue({
      data: { data: { results: [expiringTenure(endDate)] } },
    });

    renderComponent();

    expect(screen.getByTestId('tenure-expired-notice')).toBeInTheDocument();
    expect(
      screen.queryByTestId('tenure-expiring-notice'),
    ).not.toBeInTheDocument();
  });

  it('renders renewal summary and tenure notice when IRC is under renewal', () => {
    (useFetch as any).mockReturnValue({
      data: { data: { results: [] } },
    });
    (useSelector as any).mockReturnValue({
      id: '386',
      under_renewal: true,
    });

    render(
      <MantineProvider theme={theme}>
        <MemoryRouter>
          <TestProvider>
            <ActiveSummaryContent />
          </TestProvider>
        </MemoryRouter>
      </MantineProvider>,
    );

    expect(screen.getByTestId('renewal-summary')).toBeInTheDocument();
    expect(screen.queryByTestId('renewal-notice')).not.toBeInTheDocument();
  });

  it('does not show tenure notices when own profile is not in expiring tenures', () => {
    (useFetch as any).mockReturnValue({
      data: {
        data: {
          results: [
            expiringTenure(dayjs().add(2, 'month').format('YYYY-MM-DD')),
          ],
        },
      },
    });

    (useSelector as any).mockReturnValue({ id: '999' });

    render(
      <MantineProvider theme={theme}>
        <MemoryRouter>
          <TestProvider>
            <ActiveSummaryContent />
          </TestProvider>
        </MemoryRouter>
      </MantineProvider>,
    );

    expect(screen.getByTestId('renewal-notice')).toBeInTheDocument();
    expect(
      screen.queryByTestId('tenure-expiring-notice'),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId('tenure-expired-notice'),
    ).not.toBeInTheDocument();
  });
});
