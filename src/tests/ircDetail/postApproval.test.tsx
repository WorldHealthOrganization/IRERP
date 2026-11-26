// src/tests/postApproval.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import { PostApproval } from '@pages/auth/ircRegister/IrcDetails/components/PostApproval';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

// Mock useSearchParams to return `id=123`
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...actual,
    useSearchParams: () => [new URLSearchParams({ id: '123' })],
  };
});

// Mock normalizeSnakeCase
vi.mock('@utils/normalizeSnakeCase', () => ({
  default: (value: string) => `normalized-${value}`,
}));

// Mock useIrc hook
vi.mock('@hooks/useIrc', () => ({
  default: () => ({
    data: {
      data: {
        juridiction_scope: 'national',
        juridiction_department_name: 'Health Dept',
        name: 'Example IRC',
        is_new_irc: false,
        estd_year: '2001',
        committee_name: 'Biomedical Committee',
      },
    },
  }),
}));

// Mock usePlatformSettings
vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: () => ({
    settings: { erc_name: 'ERC' },
  }),
}));

describe('PostApproval Component', () => {
  const renderComponent = () =>
    render(
      <TestProvider>
        <MemoryRouter>
          <PostApproval />
        </MemoryRouter>
      </TestProvider>,
    );

  test('renders all expected fields', () => {
    renderComponent();

    expect(screen.getByTestId('details-post-approval')).toBeInTheDocument();
    expect(screen.getByText(/Jurisdiction Scope/i)).toBeInTheDocument();
    expect(screen.getByText(/normalized-national/i)).toBeInTheDocument();
    expect(screen.getByText(/Department name/i)).toBeInTheDocument();
    expect(screen.getByText(/normalized-Health Dept/i)).toBeInTheDocument();
    expect(screen.getByText(/ERC Name/i)).toBeInTheDocument();
    expect(screen.getByText(/Example IRC/i)).toBeInTheDocument();
    expect(screen.getByText(/Year of Establishment/i)).toBeInTheDocument();
    expect(screen.getByText(/2001/i)).toBeInTheDocument();
    expect(screen.getByText(/Type of commitee/i)).toBeInTheDocument();
    expect(screen.getByText(/Biomedical Committee/i)).toBeInTheDocument();
  });
});
