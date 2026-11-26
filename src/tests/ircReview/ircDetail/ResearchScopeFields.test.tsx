import { TestProvider } from '@/tests/component/TestProvider'; // adjust import if needed
import { render, screen } from '@testing-library/react';
import { Mock, vi } from 'vitest';

// Mock react-router-dom hooks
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

// Mock useIrc hook
vi.mock('@hooks/useIrc', () => ({
  __esModule: true,
  default: vi.fn(),
}));

import useIrc from '@hooks/useIrc';
import ResearchScopeFields from '@pages/auth/ircReview/ircDetails/ResearchScopeFields';

describe('ResearchScopeFields', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders both Non-intervention and Intervention badges when both are true', () => {
    (useIrc as unknown as Mock).mockReturnValue({
      data: {
        data: {
          scope_non_intervention: true,
          scope_intervention: true,
        },
      },
    });

    render(
      <TestProvider>
        <ResearchScopeFields />
      </TestProvider>,
    );

    expect(screen.getByText('Non-intervention')).toBeInTheDocument();
    expect(
      screen.getByText('Intervention (clinical trial)'),
    ).toBeInTheDocument();
  });

  it('renders only Non-intervention badge when only scope_non_intervention is true', () => {
    (useIrc as unknown as Mock).mockReturnValue({
      data: {
        data: {
          scope_non_intervention: true,
          scope_intervention: false,
        },
      },
    });

    render(
      <TestProvider>
        <ResearchScopeFields />
      </TestProvider>,
    );

    expect(screen.getByText('Non-intervention')).toBeInTheDocument();
    expect(
      screen.queryByText('Intervention (clinical trial)'),
    ).not.toBeInTheDocument();
  });

  it('renders only Intervention badge when only scope_intervention is true', () => {
    (useIrc as unknown as Mock).mockReturnValue({
      data: {
        data: {
          scope_non_intervention: false,
          scope_intervention: true,
        },
      },
    });

    render(
      <TestProvider>
        <ResearchScopeFields />
      </TestProvider>,
    );

    expect(screen.queryByText('Non-intervention')).not.toBeInTheDocument();
    expect(
      screen.getByText('Intervention (clinical trial)'),
    ).toBeInTheDocument();
  });

  it('renders no badges when both are false or undefined', () => {
    (useIrc as unknown as Mock).mockReturnValue({
      data: {
        data: {
          scope_non_intervention: false,
          scope_intervention: false,
        },
      },
    });

    render(
      <TestProvider>
        <ResearchScopeFields />
      </TestProvider>,
    );

    expect(screen.queryByText('Non-intervention')).not.toBeInTheDocument();
    expect(
      screen.queryByText('Intervention (clinical trial)'),
    ).not.toBeInTheDocument();
  });
});
