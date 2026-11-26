import { TestProvider } from '@/tests/component/TestProvider';
import { MantineProvider } from '@mantine/core';
import StatusPage from '@pages/auth/ircReview/ircSummary/StatusPage';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, it, vi } from 'vitest';

vi.mock('@hooks/useTranslation', () => ({
  __esModule: true,
  default: () => ({
    t: (key: string, options?: Record<string, any>) =>
      options ? `${key} - ${JSON.stringify(options)}` : key,
  }),
}));

// Mock hooks
vi.mock('@hooks/useUserQuery', () => ({
  useUserQuery: () => ({
    data: { data: { my_irc: { id: 'irc-123', irc_status: 'active' } } },
  }),
}));

vi.mock('@hooks/useFetch', () => ({
  default: (url: string) => {
    if (url.includes('/irc/irc-123/')) {
      return {
        data: {
          data: { irc_status: 'active', marked_for_physical_visit: false },
        },
      };
    }
    return { data: null };
  },
}));

vi.mock('@utils/rolePermissions', () => ({
  useRolePermission: () => ({ checkPermission: () => true }),
}));

vi.mock('react-router-dom', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router-dom')>()),
  useParams: () => ({ id: 'irc-123' }),
}));

describe('StatusPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });
  it('renders awaiting_irc_admin_response page', () => {
    render(
      <TestProvider>
        <MantineProvider>
          <StatusPage type="awaiting_irc_admin_response" />
        </MantineProvider>
      </TestProvider>,
    );

    expect(screen.getByText(/awaitingIrcResponse.title/i)).toBeInTheDocument();
    expect(
      screen.getByText(/awaitingIrcResponse.description/i),
    ).toBeInTheDocument();
  });
});
