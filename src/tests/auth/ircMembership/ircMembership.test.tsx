import { TestProvider } from '@/tests/component/TestProvider';
import { AppShell } from '@mantine/core';
import IrcMembership from '@pages/auth/users/completeProfile/ircMembership';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { TPlatformConfiguration } from '@/validations/platform.validation';

// Mock data

const mockIrcMembership = {
  data: {
    results: [
      {
        id: '1',
        irc_name: 'Test IRC',
        role: 'Member',
        status: 'Active',
        appointment_date_start: '2023-01-01',
      },
    ],
  },
};

// Mock hooks
vi.mock('@hooks/useFetch', () => ({
  default: vi.fn(() => ({
    data: mockIrcMembership,
    isLoading: false,
  })),
}));

vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: () => ({
    settings: { erc_name: 'Test ERC' },
  }),
}));

vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <div>{tkey}</div>,
}));

describe('IrcMembership Component', () => {
  const renderIrcMembership = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <AppShell>
            <IrcMembership
              settings={{ erc_name: 'Test ERC' } as TPlatformConfiguration}
            />
          </AppShell>
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('displays IRC membership cards when data exists', async () => {
    renderIrcMembership();
    await waitFor(() => {
      expect(screen.getByText('Test IRC')).toBeInTheDocument();
      expect(screen.getByText('Member')).toBeInTheDocument();
      expect(screen.getByText('Active')).toBeInTheDocument();
      expect(screen.getByText(/Registration date:/i)).toBeInTheDocument();
    });
  });

  test('displays registration date in correct format', async () => {
    renderIrcMembership();
    await waitFor(() => {
      expect(screen.getByText('Jan 1, 2023')).toBeInTheDocument();
    });
  });
});
