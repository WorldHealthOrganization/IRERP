import { TestProvider } from '@/tests/component/TestProvider';
import { modals } from '@mantine/modals';
import IrcRegistry from '@pages/exploreRegistries/ircRegistry';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

// Mock ResizeObserver (used by Mantine)
beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

// Mock hooks
vi.mock('@hooks/useFetch', () => ({
  __esModule: true,
  default: () => ({
    data: {
      data: {
        results: [
          {
            id: '1',
            name: 'Sample Institute',
            registration_date: '2023-01-01',
            institution_name: 'Test Institution',
            address: { city: 'Kathmandu', state: 'Bagmati' },
            admins: ['Admin User'],
            irc_member_count: 3,
            research_info: [
              {
                research_type_detail: [{ id: 1, name: 'Clinical Trial' }],
              },
            ],
            contact_person: {
              email: 'admin@example.com',
            },
          },
        ],
      },
    },
    isLoading: false,
  }),
}));

vi.mock('@hooks/useAppBrandingData', () => ({
  useAppBrandingData: () => ({
    brandingData: {
      nhrc_name: 'Test NHRC',
      name_of_national_organization_governing_erc: 'Test ERB',
    },
  }),
}));
vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: () => ({
    settings: {
      erc_name: 'Test IRC',
    },
  }),
}));

// Mock modals
vi.mock('@mantine/modals', async () => {
  const mod =
    await vi.importActual<typeof import('@mantine/modals')>('@mantine/modals');
  return {
    ...mod,
    modals: {
      open: vi.fn(),
    },
  };
});

// Test suite
describe('IrcRegistry Page', () => {
  const renderPage = () =>
    render(
      <TestProvider>
        <MemoryRouter>
          <IrcRegistry />
        </MemoryRouter>
      </TestProvider>,
    );

  test('renders translated IRC Registry title', async () => {
    renderPage();
    expect(
      await screen.findByText(/exploreRegistry.ircRegistry.title/i),
    ).toBeInTheDocument();
  });

  test('switches between Active and Inactive tabs', async () => {
    renderPage();

    const tabList = screen.getByRole('tablist');
    const tabs = within(tabList).getAllByRole('tab');

    const activeTab = tabs.find(
      (tab) => tab.textContent?.trim().toLowerCase() === 'active',
    );
    const inactiveTab = tabs.find(
      (tab) => tab.textContent?.trim().toLowerCase() === 'inactive',
    );

    expect(activeTab).toBeInTheDocument();
    expect(inactiveTab).toBeInTheDocument();

    await userEvent.click(inactiveTab!);
    expect(inactiveTab).toHaveAttribute('data-active');
  });

  test('types in the search input and applies filter', async () => {
    renderPage();
    const searchInput = await screen.findByPlaceholderText(
      /search for committees/i,
    );
    await userEvent.type(searchInput, 'Sample Institute');
    expect(searchInput).toHaveValue('Sample Institute');
  }, 10000);

  test('selects a year from the MultiSelectWithCheckbox', async () => {
    renderPage();

    // Open the dropdown
    const yearInput = await screen.findByPlaceholderText(/registration year/i);
    await userEvent.click(yearInput);

    // Narrow search scope to the dropdown options container
    const dropdown = await screen.findByRole('listbox'); // Mantine uses listbox for options

    const yearOption = within(dropdown).getByText('2023');
    await userEvent.click(yearOption);

    // Now confirm that the pill appears
    expect(screen.getAllByText('2023').length).toBeGreaterThan(0);
  });

  test('renders table data from mocked API', async () => {
    renderPage();

    expect(await screen.findByText('Sample Institute')).toBeInTheDocument();
    expect(screen.getByText('Test Institution')).toBeInTheDocument();
    expect(screen.getByText('Admin User')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    // "Type of research conducted" is no longer shown in the public registry
    expect(screen.queryByText('Clinical Trial')).not.toBeInTheDocument();
  });

  test('clicks name and opens RegistryIrcDetailsModal', async () => {
    renderPage();

    const clickableName = await screen.findByText('Sample Institute');
    await userEvent.click(clickableName);

    expect(modals.open).toHaveBeenCalled();
  });
});
