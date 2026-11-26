import { TestProvider } from '@/tests/component/TestProvider';
import SystemValidationIssuesModal from '@pages/auth/ircReview/ircSummary/components/SystemValidationIssuesModal';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

// Component under test

// Mock react-router-dom's useParams
vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useParams: () => ({ id: '123' }),
  };
});

// Mock @hooks/useFetch
vi.mock('@hooks/useFetch', () => {
  return {
    __esModule: true,
    default: vi.fn(() => ({
      data: {
        data: {
          results: [
            {
              title: 'Test Issue Title',
              error: ['Error message 1', 'Error message 2'],
            },
          ],
        },
      },
    })),
  };
});

// Mock @hooks/useUserQuery
vi.mock('@hooks/useUserQuery', () => ({
  useUserQuery: () => ({
    data: {
      data: {
        my_irc: { id: '123' },
      },
    },
  }),
}));

// Mock @hooks/useAppSettings
vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: () => ({
    settings: { erc_name: 'Test ERC' },
  }),
}));

// Mock @utils/rolePermissions
vi.mock('@utils/rolePermissions', () => ({
  useRolePermission: () => ({
    checkPermission: () => true,
  }),
}));

// Mock @mantine/modals to avoid actual modal calls during tests
vi.mock('@mantine/modals', () => ({
  modals: {
    close: vi.fn(),
  },
}));

// Mock Translation component
vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: ({ tkey, options }: { tkey: string; options?: unknown }) => (
    <span>
      {tkey}
      {options ? ` - ${JSON.stringify(options)}` : ''}
    </span>
  ),
}));

describe('SystemValidationIssuesModal', () => {
  test('renders issues and texts correctly', () => {
    render(
      <TestProvider>
        <MemoryRouter initialEntries={['/irc/123']}>
          <SystemValidationIssuesModal />
        </MemoryRouter>
      </TestProvider>,
    );

    // Check for modal title text rendered by Translation mock
    expect(
      screen.getByText(/systemValidationIssueModal.title/i),
    ).toBeInTheDocument();

    // Check description text rendered by Translation mock with ERC name
    expect(
      screen.getByText(/systemValidationIssueModal.description/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Test ERC/)).toBeInTheDocument();

    // Check if issue title is rendered
    expect(screen.getByText('Test Issue Title')).toBeInTheDocument();

    // Check if error messages are rendered
    expect(screen.getByText('Error message 1')).toBeInTheDocument();
    expect(screen.getByText('Error message 2')).toBeInTheDocument();

    // Check if badge with "System-Flagged" text is rendered
    expect(screen.getByText(/System-Flagged/i)).toBeInTheDocument();
  });
});
