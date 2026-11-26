// ✅ All mocks must come before any imports of the component

import { vi, type Mock } from 'vitest';

// ✅ Fully mock useParams with inline vi.fn() (no top-level assignment)
vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useParams: () => ({ id: '123' }), // ✅ inline fixed return
  };
});

// ✅ Mock normalizeCamelCase
vi.mock('@utils/normalizeCamelCase', () => ({
  __esModule: true,
  default: (str: string) => str.charAt(0).toUpperCase() + str.slice(1),
}));

// ✅ Mock Mantine rem function
vi.mock('@mantine/core', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@mantine/core')>();
  return {
    ...actual,
    rem: (val: number | string) => `${val}px`,
  };
});

// ✅ Now import other modules AFTER mocks
import { TestProvider } from '@/tests/component/TestProvider';
import * as useIrcModule from '@hooks/useIrc';
import JuridictionScopeFields from '@pages/auth/ircReview/ircDetails/JuridictionScopeFields';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

describe('JuridictionScopeFields', () => {
  const mockUseIrc = vi.spyOn(useIrcModule, 'default') as unknown as Mock;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders juridiction scope when available', () => {
    mockUseIrc.mockReturnValue({
      data: {
        data: {
          juridiction_scope: 'institution',
        },
      },
    });

    render(
      <TestProvider>
        <JuridictionScopeFields />
      </TestProvider>,
    );
    expect(screen.getByText('Juridiction Scope')).toBeInTheDocument();
    expect(screen.getByText('Institution')).toBeInTheDocument();
  });

  it('renders department fields when scope is department', () => {
    mockUseIrc.mockReturnValue({
      data: {
        data: {
          juridiction_scope: 'department',
          juridiction_department_name: 'Engineering',
          juridiction_department_url: 'https://department.example.com',
        },
      },
    });

    render(
      <TestProvider>
        <JuridictionScopeFields />
      </TestProvider>,
    );
    expect(screen.getByText('Department Name')).toBeInTheDocument();
    expect(screen.getByText('Engineering')).toBeInTheDocument();
    expect(screen.getByText('Juridiction Department URL')).toBeInTheDocument();
    expect(
      screen.getByText('https://department.example.com'),
    ).toBeInTheDocument();
  });

  it('shows dashes when data is missing', () => {
    mockUseIrc.mockReturnValue({
      data: {
        data: {
          juridiction_scope: '',
          juridiction_department_name: '',
          juridiction_department_url: '',
        },
      },
    });

    render(
      <TestProvider>
        <JuridictionScopeFields />
      </TestProvider>,
    );
    expect(screen.getAllByText('-').length).toBeGreaterThan(0);
  });

  it('does not render department fields for institution scope', () => {
    mockUseIrc.mockReturnValue({
      data: {
        data: {
          juridiction_scope: 'institution',
        },
      },
    });

    render(
      <TestProvider>
        <JuridictionScopeFields />
      </TestProvider>,
    );
    expect(screen.queryByText('Department Name')).not.toBeInTheDocument();
    expect(
      screen.queryByText('Juridiction Department URL'),
    ).not.toBeInTheDocument();
  });
});
