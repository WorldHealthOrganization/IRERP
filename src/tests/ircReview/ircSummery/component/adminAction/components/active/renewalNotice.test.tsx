import RenewalNotice from '@pages/auth/ircReview/ircSummary/components/adminAction/components/active/renewalNotice';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import theme from '@/theme';
import useFetch from '@hooks/useFetch';
import { MantineProvider } from '@mantine/core';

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

vi.mock('@hooks/useFetch', () => ({
  __esModule: true,
  default: vi.fn(),
}));

vi.mock('@components/IRC/startRenewalButton', () => ({
  default: () => <div>StartRenewalButton</div>,
}));

vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <div>{tkey}</div>,
}));

vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: () => ({
    settings: {
      settings: {
        erc_name: 'TestIRC',
      },
    },
  }),
}));

const renderComponent = () =>
  render(
    <MantineProvider theme={theme}>
      <RenewalNotice />
    </MantineProvider>,
  );

describe('RenewalNotice', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns null when renewal warning is false', () => {
    (useFetch as any).mockReturnValue({
      data: {
        data: {
          results: [{ id: '1', renewal_warning: false }],
        },
      },
    });

    renderComponent();

    expect(screen.queryByTestId('renewal-notice')).not.toBeInTheDocument();
    expect(
      screen.queryByText('activeSummaryContent.header'),
    ).not.toBeInTheDocument();
  });

  it('renders renewal notice when renewal warning is true', () => {
    (useFetch as any).mockReturnValue({
      data: {
        data: {
          results: [{ id: '1', renewal_warning: true }],
        },
      },
    });

    renderComponent();

    expect(screen.getByTestId('renewal-notice')).toBeInTheDocument();
    expect(screen.getByText('activeSummaryContent.header')).toBeInTheDocument();
    expect(
      screen.getByText('activeSummaryContent.cardTitle'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('activeSummaryContent.cardSubTitle'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('activeSummaryContent.cardDesc'),
    ).toBeInTheDocument();
    expect(screen.getByText('StartRenewalButton')).toBeInTheDocument();
  });

  it('returns null when id does not match any dashboard entry', () => {
    (useFetch as any).mockReturnValue({
      data: {
        data: {
          results: [{ id: '999', renewal_warning: true }],
        },
      },
    });

    renderComponent();

    expect(screen.queryByTestId('renewal-notice')).not.toBeInTheDocument();
  });
});
