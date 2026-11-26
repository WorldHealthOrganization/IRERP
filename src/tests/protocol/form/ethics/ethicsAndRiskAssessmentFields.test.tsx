import { TestProvider } from '@/tests/component/TestProvider';
import EthicsAndRiskAssessmentFields from '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
// Mock Translation component so it just outputs the key
vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

// Mock all child components
vi.mock(
  '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent/humanStudyDetails',
  () => ({
    HumanStudyDetails: () => <div data-testid="human-study-details" />,
  }),
);
vi.mock(
  '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent/studyProcedure',
  () => ({
    StudyProcedureInfo: () => <div data-testid="study-procedure-info" />,
  }),
);
vi.mock(
  '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent/consentAndRiskInfo',
  () => ({
    ConsentAndRiskInfo: () => <div data-testid="consent-and-risk-info" />,
  }),
);
vi.mock(
  '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent/paymentCompensation',
  () => ({
    PaymentCompensation: () => <div data-testid="payment-compensation" />,
  }),
);
vi.mock(
  '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent/confidentialData',
  () => ({
    ConfidentialData: () => <div data-testid="confidential-data" />,
  }),
);
describe('EthicsAndRiskAssessmentFields', () => {
  test('renders title and description', () => {
    render(
      <TestProvider>
        <EthicsAndRiskAssessmentFields />
      </TestProvider>,
    );
    expect(
      screen.getByText('protocols.steps.ethicsAndRisk.title'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('protocols.steps.ethicsAndRisk.desc'),
    ).toBeInTheDocument();
  });

  test('renders all child sections', () => {
    render(
      <TestProvider>
        <EthicsAndRiskAssessmentFields />
      </TestProvider>,
    );
    expect(screen.getByTestId('human-study-details')).toBeInTheDocument();
    expect(screen.getByTestId('study-procedure-info')).toBeInTheDocument();
    expect(screen.getByTestId('consent-and-risk-info')).toBeInTheDocument();
    expect(screen.getByTestId('payment-compensation')).toBeInTheDocument();
    expect(screen.getByTestId('confidential-data')).toBeInTheDocument();
  });

  test('renders container and divider', () => {
    const { container } = render(
      <TestProvider>
        <EthicsAndRiskAssessmentFields />
      </TestProvider>,
    );
    // Check Mantine Container is present
    expect(
      container.querySelector('.mantine-Container-root'),
    ).toBeInTheDocument();
    // Check Mantine Divider is present
    expect(
      container.querySelector('.mantine-Divider-root'),
    ).toBeInTheDocument();
  });
});
