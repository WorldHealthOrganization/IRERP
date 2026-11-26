import { TestProvider } from '@/tests/component/TestProvider';
import { modals } from '@mantine/modals';
import RegistryIrcDetailsModal from '@pages/exploreRegistries/ircRegistry/registryIrcDetailsModal';
import { fireEvent, render, screen } from '@testing-library/react';
import { vi, type Mock } from 'vitest';

// Mock hooks and components
vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: () => ({ settings: { erc_name: 'ERC' } }),
}));

const mockUseFetch = vi.fn();
vi.mock(
  '@pages/exploreRegistries/ircRegistry/components/registryIrcDetailsModalSkeleton',
  () => ({
    __esModule: true,
    default: () => <div data-testid="irc-modal-skeleton">Loading Skeleton</div>,
  }),
);

vi.mock('@hooks/useFetch', () => ({
  __esModule: true,
  default: (url: string, method: string, options: any) =>
    mockUseFetch(url, method, options),
}));

(vi.spyOn(modals, 'closeAll') as unknown as Mock).mockImplementation(vi.fn());

describe('RegistryIrcDetailsModal', () => {
  const ircId = 'test-irc-id';

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = () => {
    render(
      <TestProvider>
        <RegistryIrcDetailsModal ircId={ircId} />
      </TestProvider>,
    );
  };

  // Helper to match text even if nested
  const containsText =
    (text: string) => (content: string, element: Element | null) =>
      element?.textContent?.includes(text) ?? false;

  test('shows loading skeleton when fetching', () => {
    mockUseFetch.mockReturnValue({ isFetching: true });
    renderComponent();
    expect(screen.getByTestId('irc-modal-skeleton')).toBeInTheDocument();
  });

  test('renders all IRC details correctly', () => {
    mockUseFetch.mockReturnValue({
      isFetching: false,
      data: {
        data: {
          name: 'Test IRC',
          irc_member: [
            {
              profile: {
                first_name: 'John',
                middle_name: 'M',
                last_name: 'Doe',
              },
              role: 'admin',
            },
            {
              profile: { first_name: 'Jane', last_name: 'Smith' },
              role: 'member',
            },
          ],
          institution: { name: 'Test Institution' },
          address: { city: 'Test City', state: 'Test State' },
          contact_person: { phone: '12345', email: 'contact@test.com' },
          director: { phone: '67890', email: 'director@test.com' },
          research_info: [
            {
              research_type_detail: [
                { name: 'Research 1' },
                { name: 'Research 2' },
              ],
            },
          ],
          registration_date: '2023-01-01',
        },
      },
    });

    renderComponent();

    // Titles and main text
    expect(screen.getAllByText(containsText('IRC')).length).toBeGreaterThan(0);
    expect(
      screen.getAllByText(containsText('Test IRC')).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByText(containsText('Registration Date')).length,
    ).toBeGreaterThan(0);
    expect(screen.getAllByText(containsText('Members')).length).toBeGreaterThan(
      0,
    );
    expect(
      screen.getAllByText(containsText('Test Institution')).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByText(containsText('Test City, Test State')).length,
    ).toBeGreaterThan(0);

    // Contact info
    expect(screen.getByText('12345')).toBeInTheDocument();
    expect(screen.getByText('contact@test.com')).toBeInTheDocument();

    // Admin names concatenated
    expect(
      screen.getAllByText(containsText('John M Doe')).length,
    ).toBeGreaterThan(0);
    expect(screen.getByText('Jane Smith')).toBeInTheDocument();

    // "Type of research conducted" is no longer shown in the public registry
    expect(screen.queryByText('Research 1')).not.toBeInTheDocument();
  });

  test('closes modal on close icon click', () => {
    mockUseFetch.mockReturnValue({ isFetching: false, data: { data: {} } });
    renderComponent();
    const closeButton = screen.getByRole('button');
    fireEvent.click(closeButton);
    expect(modals.closeAll).toHaveBeenCalled();
  });

  test('renders fallback "-" for missing contact info', () => {
    mockUseFetch.mockReturnValue({
      isFetching: false,
      data: {
        data: {
          irc_member: [],
          institution: {},
          address: { city: 'City', state: 'State' },
          contact_person: {},
          director: {},
        },
      },
    });

    renderComponent();
    expect(screen.getAllByText('-').length).toBeGreaterThan(0);
  });
});
