import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useParams } from 'react-router-dom';
import { Mock, vi } from 'vitest';

import useFetch from '@hooks/useFetch';
import ReadinessScore from '@pages/auth/ircRegister/ReadinessScore';
import '@testing-library/jest-dom';
import { TestProvider } from '../component/TestProvider';
// Mock useFetch hook
vi.mock('@hooks/useFetch', () => ({
  __esModule: true,
  default: vi.fn(),
}));

// Mock react-router-dom useParams
vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useParams: vi.fn(),
  };
});

// Mock normalizeSnakeCase utility
vi.mock('@utils/normalizeSnakeCase', () => ({
  __esModule: true,
  default: (str: string) => str.replace(/_/g, ' '),
}));

const mockUseFetch = useFetch as unknown as Mock;

describe('ReadinessScore', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Mock useParams to provide "type" and "step"
    (useParams as unknown as Mock).mockReturnValue({
      type: 'update',
      step: 'step1',
    });
  });

  it('renders readiness score progress and status text', () => {
    // Mock API response for useFetch
    mockUseFetch.mockReturnValue({
      data: {
        data: {
          score: 3,
          institutional_profile: { is_complete: true, errors: [] },
          irc_details: { is_complete: true, errors: [] },
          researcher_profile: {
            is_complete: false,
            errors: ['Missing researcher info'],
          },
          membership: { is_complete: true, errors: [] },
          supporting_documents: { is_complete: true, errors: [] },
        },
      },
      refetch: vi.fn(),
    });

    render(
      <TestProvider>
        <MemoryRouter>
          <ReadinessScore />
        </MemoryRouter>
      </TestProvider>,
    );

    // Score value * 20 = 3 * 20 = 60%
    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveAttribute('aria-valuenow', '60');

    // Status text: score=3 → "Almost there"
    expect(screen.getByText(/Almost there/i)).toBeInTheDocument();

    // Alert with explanation
    expect(
      screen.getByText(/reflects the completeness and compliance/i),
    ).toBeInTheDocument();
  });

  it('toggles requirements collapse on button click and shows errors', () => {
    mockUseFetch.mockReturnValue({
      data: {
        data: {
          score: 2,
          institutional_profile: {
            is_complete: false,
            errors: ['Institution profile error'],
          },
          irc_details: { is_complete: true, errors: [] },
          researcher_profile: {
            is_complete: false,
            errors: ['Missing researcher info'],
          },
          membership: { is_complete: true, errors: [] },
          supporting_documents: { is_complete: true, errors: [] },
        },
      },
      refetch: vi.fn(),
    });

    render(
      <TestProvider>
        <MemoryRouter>
          <ReadinessScore />
        </MemoryRouter>
      </TestProvider>,
    );

    // Initially, errors are in DOM but not visible
    expect(screen.queryByText(/Institution profile error/i)).not.toBeVisible();

    // Click the "Requirements" button to toggle visibility
    fireEvent.click(screen.getByRole('button', { name: /Requirements/i }));

    // Now errors should be visible
    expect(screen.getByText(/Institution profile error/i)).toBeVisible();
    expect(screen.getByText(/Missing researcher info/i)).toBeVisible();
  });
});
