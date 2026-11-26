import { TestProvider } from '@/tests/component/TestProvider';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...actual,
    ScrollRestoration: () => <div data-testid="scroll-restoration" />, // harmless mock
  };
});

import EthicsRiskAssessmentForm from '@pages/auth/protocols/forms/ethicsAndRiskAssessmentForm';

vi.mock(
  '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent',
  () => ({
    __esModule: true,
    default: () => (
      <div data-testid="ethics-risk-fields">EthicsRiskAssessmentFields</div>
    ),
  }),
);

const mockUseInitializeComments = vi.fn();
vi.mock('@hooks/comments/useInitializeComments', () => ({
  useInitializeComments: (...args: any[]) => mockUseInitializeComments(...args),
}));

const mockUseProtocolId = vi.fn();
vi.mock('@pages/auth/protocols/hooks/useProtocolId', () => ({
  __esModule: true,
  default: (...args: any[]) => mockUseProtocolId(...args),
}));

describe('EthicsRiskAssessmentForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls useProtocolId and useInitializeComments with correct arguments', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <EthicsRiskAssessmentForm />
        </MemoryRouter>
      </TestProvider>,
    );

    // ✅ Expect hooks called correctly
    expect(mockUseProtocolId).toHaveBeenCalledTimes(1);
    expect(mockUseProtocolId).toHaveBeenCalledWith('ethics.protocol');
    expect(mockUseInitializeComments).toHaveBeenCalledTimes(1);
    expect(mockUseInitializeComments).toHaveBeenCalledWith('ethics');

    // ✅ Renders ScrollRestoration and EthicsAndRiskAssessmentFields
    expect(screen.getByTestId('scroll-restoration')).toBeInTheDocument();
    expect(screen.getByTestId('ethics-risk-fields')).toBeInTheDocument();
  });

  it('renders both ScrollRestoration and EthicsAndRiskAssessmentFields', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <EthicsRiskAssessmentForm />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(screen.getByTestId('scroll-restoration')).toBeInTheDocument();
    expect(screen.getByTestId('ethics-risk-fields')).toBeInTheDocument();
  });
});
