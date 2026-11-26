import { TestProvider } from '@/tests/component/TestProvider';
import SystemValidation from '@pages/auth/ircReview/ircSummary/components/SystemValidation';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { IRC } from '@/interface/irc.interface';

// Mock useFetch hook
vi.mock('@hooks/useFetch', () => ({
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
}));

// Mock useUserQuery hook
vi.mock('@hooks/useUserQuery', () => ({
  __esModule: true,
  useUserQuery: vi.fn(() => ({
    data: {
      data: {
        my_irc: { id: '123' },
      },
    },
  })),
}));

// Mock useRolePermission hook
vi.mock('@utils/rolePermissions', () => ({
  __esModule: true,
  useRolePermission: vi.fn(() => ({
    checkPermission: vi.fn(() => true),
  })),
}));

// Mock usePlatformSettings hook
vi.mock('@hooks/useAppSettings', () => ({
  __esModule: true,
  usePlatformSettings: vi.fn(() => ({
    settings: { erc_name: 'ERC Test Name' },
  })),
}));

// Mock useParams from react-router-dom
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

describe('SystemValidation Component', () => {
  const renderSystemValidation = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <SystemValidation irc={{} as IRC} />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders action required title', async () => {
    renderSystemValidation();
    expect(await screen.findByText(/action required/i)).toBeInTheDocument();
  });

  test('renders informational texts about members', async () => {
    renderSystemValidation();
    expect(
      await screen.findByText(
        /these items require action from individual members/i,
      ),
    ).toBeInTheDocument();

    expect(
      await screen.findByText(
        /notifications have been sent to the respective members/i,
      ),
    ).toBeInTheDocument();
  });

  test('renders the system-flagged badge', async () => {
    renderSystemValidation();
    expect(await screen.findByText(/system-flagged/i)).toBeInTheDocument();
  });

  test('renders validation issues titles and errors', async () => {
    renderSystemValidation();
    expect(await screen.findByText('Test Issue Title')).toBeInTheDocument();
    expect(await screen.findByText('"Error message 1"')).toBeInTheDocument();
    expect(await screen.findByText('"Error message 2"')).toBeInTheDocument();
  });

  test('renders erc_name from platform settings', async () => {
    renderSystemValidation();
    expect(await screen.findByText(/erc test name/i)).toBeInTheDocument();
  });
});
