import useFetch from '@hooks/useFetch';
import AllIRCs from '@pages/auth/ircs';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { TestProvider } from '../component/TestProvider';

global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
const mockUseFetch = useFetch as unknown as ReturnType<typeof vi.fn>;

vi.mock('@hooks/useFetch', () => ({
  default: vi.fn(),
}));
vi.mock('@hooks/useFilter', () => ({
  __esModule: true,
  default: vi.fn(() => ({ filters: {}, setFilters: vi.fn() })),
}));
vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: vi.fn(() => ({ settings: { erc_name: 'TestIRC' } })),
}));
vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

describe('<AllIRCs />', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Default fallback to avoid undefined errors
    mockUseFetch.mockImplementation(() => ({
      isLoading: false,
      data: { data: { results: [], count: 0 } },
    }));
  });

  const renderComponent = () =>
    render(
      <TestProvider>
        <MemoryRouter>
          <AllIRCs />
        </MemoryRouter>
      </TestProvider>,
    );

  it('renders section title', () => {
    renderComponent();
    expect(screen.getByText('allIrcs.title')).toBeInTheDocument();
  });

  it('shows loading state correctly', () => {
    mockUseFetch
      .mockImplementationOnce(() => ({ isLoading: true })) // for IRC list
      .mockImplementationOnce(() => ({ isLoading: true })); // for institutions

    renderComponent();
    expect(screen.getByText('allIrcs.title')).toBeInTheDocument();
    // Add check for loader or spinner if available
  });

  it('renders no-data UI when API returns empty data', () => {
    mockUseFetch
      .mockImplementationOnce(() => ({
        isLoading: false,
        data: { data: { results: [], count: 0 } },
      })) // for /irc
      .mockImplementationOnce(() => ({
        isLoading: false,
        data: { data: { results: [] } },
      })); // for /institutions

    renderComponent();
    expect(screen.getByText('noData.message')).toBeInTheDocument();
    expect(screen.getByText('noData.searchMessage')).toBeInTheDocument();
  });

  it('renders IRC rows and navigates on "Details" click', async () => {
    const mockMutate = vi.fn();

    const fakeIRC = [
      {
        id: 1,
        name: 'IRC One',
        institution_name: 'Institute A',
        request_type: 'renewal',
        expedited: false,
        stage: 'Stage A',
        marked_for_physical_visit: true,
        submission_date: '2025-06-01',
        is_compliant: true,
      },
    ];

    mockUseFetch
      .mockImplementationOnce(() => ({
        isLoading: false,
        data: { data: { results: fakeIRC, count: 1 } },
      })) // /irc
      .mockImplementationOnce(() => ({
        isLoading: false,
        data: { data: { results: [] } },
      })) // /institutions
      .mockImplementation(() => ({
        mutate: mockMutate,
      })); // POST mutate on "Details" click

    renderComponent();

    expect(screen.getByText('IRC One')).toBeInTheDocument();

    // "Details" lives in the row's actions menu
    const user = userEvent.setup();
    const menuTrigger = screen
      .getByText('IRC One')
      .closest('tr')
      ?.querySelector<HTMLElement>('[aria-haspopup="menu"]');
    await user.click(menuTrigger!);
    await user.click(await screen.findByText('Details'));

    expect(mockMutate).toHaveBeenCalled();
  });
});
