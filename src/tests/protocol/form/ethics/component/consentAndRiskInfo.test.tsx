// ConsentAndRiskInfo.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import { ConsentAndRiskInfo } from '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent/consentAndRiskInfo';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi, type Mock } from 'vitest';

// Mock dependencies
vi.mock('react-redux', async () => {
  const actual =
    await vi.importActual<typeof import('react-redux')>('react-redux');
  return { ...actual, useSelector: vi.fn() };
});

vi.mock('@components/Form/ReduxFields/ReduxFormGroupField', () => ({
  default: ({ children, label }: any) => (
    <div data-testid="redux-form-group">
      <div data-testid="group-label">{label}</div>
      {children}
    </div>
  ),
}));

vi.mock('@components/Translation', () => ({
  default: ({ tkey }: any) => <span data-testid="translation">{tkey}</span>,
}));

vi.mock(
  '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent/components/anticipatedBenefits',
  () => ({
    AnticipatedBenefits: () => (
      <div data-testid="anticipated-benefits">Anticipated Benefits</div>
    ),
  }),
);
vi.mock(
  '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent/components/participantRiskLevel',
  () => ({
    ParticipantRiskLevel: () => (
      <div data-testid="participant-risk-level">Participant Risk Level</div>
    ),
  }),
);
vi.mock(
  '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent/components/typeOfConsent',
  () => ({
    TypeOfConsent: () => (
      <div data-testid="type-of-consent">Type of Consent</div>
    ),
  }),
);
vi.mock('@mantine/core', async () => {
  const actual =
    await vi.importActual<typeof import('@mantine/core')>('@mantine/core');
  return {
    ...actual,
    Paper: ({ children }: any) => <div data-testid="paper">{children}</div>,
    Stack: ({ children }: any) => <div data-testid="stack">{children}</div>,
    Text: ({ children }: any) => <div data-testid="text">{children}</div>,
  };
});

const { useSelector } = await import('react-redux');
const mockUseSelector = useSelector as unknown as Mock;

describe('ConsentAndRiskInfo', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseSelector.mockReturnValue({
      form: { ethics: {} },
    });
  });

  const renderComponent = () =>
    render(
      <TestProvider>
        <ConsentAndRiskInfo />
      </TestProvider>,
    );

  test('renders all main components', () => {
    renderComponent();

    expect(screen.getByTestId('redux-form-group')).toBeInTheDocument();
    expect(screen.getByTestId('type-of-consent')).toBeInTheDocument();
  });

  test('renders ReduxFormGroupField with correct props', () => {
    renderComponent();

    const groupField = screen.getByTestId('redux-form-group');
    expect(groupField).toBeInTheDocument();
    expect(screen.getByTestId('group-label')).toBeInTheDocument();
  });

  test('displays correct title with translation', () => {
    renderComponent();

    const translation = screen.getByTestId('translation');
    expect(translation).toHaveTextContent(
      'protocols.steps.ethicsAndRisk.consentAndRisk.title',
    );
  });

  test('renders risk and benefits section in Paper', () => {
    renderComponent();

    expect(screen.getByTestId('paper')).toBeInTheDocument();
    expect(screen.getByTestId('participant-risk-level')).toBeInTheDocument();
    expect(screen.getByTestId('anticipated-benefits')).toBeInTheDocument();
  });

  test('renders TypeOfConsent component separately', () => {
    renderComponent();

    expect(screen.getByTestId('type-of-consent')).toBeInTheDocument();
  });

  test('uses Redux state for ethics data', () => {
    renderComponent();

    expect(mockUseSelector).toHaveBeenCalled();
  });

  test('has correct component structure hierarchy', () => {
    renderComponent();

    const groupField = screen.getByTestId('redux-form-group');
    const paper = screen.getByTestId('paper');
    const typeOfConsent = screen.getByTestId('type-of-consent');

    expect(groupField).toBeInTheDocument();
    expect(paper).toBeInTheDocument();
    expect(typeOfConsent).toBeInTheDocument();
  });

  test('risk and benefits components are nested inside Paper', () => {
    renderComponent();

    const paper = screen.getByTestId('paper');
    const riskLevel = screen.getByTestId('participant-risk-level');
    const benefits = screen.getByTestId('anticipated-benefits');

    expect(paper).toContainElement(riskLevel);
    expect(paper).toContainElement(benefits);
  });
});
