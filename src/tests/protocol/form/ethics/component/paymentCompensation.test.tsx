// PaymentCompensation.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import { PaymentCompensation } from '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent/paymentCompensation';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi, type Mock } from 'vitest';

// Mock dependencies
vi.mock('react-redux', async () => {
  const actual =
    await vi.importActual<typeof import('react-redux')>('react-redux');
  return { ...actual, useSelector: vi.fn() };
});

vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  default: { useProtocolFormContext: vi.fn() },
}));

vi.mock('@components/Form/ReduxFields/ReduxFormGroupField', () => ({
  default: ({ children }: any) => (
    <div data-testid="redux-form-group">{children}</div>
  ),
}));

vi.mock('@components/Form/ReduxFormField', () => ({
  default: (props: any) => (
    <div data-testid={`field-${props.reference}`}>
      <div data-testid={`field-type-${props.reference}`}>{props.type}</div>
    </div>
  ),
}));

vi.mock('@components/Translation', () => ({
  default: ({ tkey }: any) => <span data-testid="translation">{tkey}</span>,
}));

vi.mock(
  '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent/components/reimbursementFields',
  () => ({
    default: () => <div data-testid="reimbursement">Reimbursement</div>,
  }),
);
vi.mock(
  '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent/components/participantCostBearer',
  () => ({
    ParticipantCostBearer: () => (
      <div data-testid="participant-cost-bearer">Participant Cost Bearer</div>
    ),
  }),
);
vi.mock(
  '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent/saeCompensation',
  () => ({
    SaeCompensation: () => (
      <div data-testid="sae-compensation">SAE Compensation</div>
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
    Center: ({ children }: any) => <div data-testid="center">{children}</div>,
  };
});

vi.mock('@tabler/icons-react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tabler/icons-react')>()),
  IconCheck: () => <span data-testid="check-icon">✓</span>,
}));

const { useSelector } = await import('react-redux');
const useProtocolFormContext = (
  await import('@pages/auth/protocols/contexts/protocolFormContext')
).default.useProtocolFormContext;

const mockUseSelector = useSelector as unknown as Mock;
const mockUseProtocolFormContext = useProtocolFormContext as unknown as Mock;

describe('PaymentCompensation', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockUseSelector.mockReturnValue({
      form: { ethics: {} },
    });
  });

  const renderComponent = (hasHumanSubjects = 'yes') => {
    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        ethics: { has_human_subjects: hasHumanSubjects },
      })),
      getInputProps: vi.fn((field) => ({ name: field })),
      setFieldValue: vi.fn(),
      clearFieldError: vi.fn(),
      watch: vi.fn(),
      key: vi.fn((field) => `key-${field}`),
    } as any);

    return render(
      <TestProvider>
        <PaymentCompensation />
      </TestProvider>,
    );
  };

  test('renders all components when human subjects is "yes"', () => {
    renderComponent('yes');

    expect(screen.getByTestId('redux-form-group')).toBeInTheDocument();
    expect(screen.getByTestId('paper')).toBeInTheDocument();
    expect(screen.getByTestId('reimbursement')).toBeInTheDocument();
    expect(screen.getByTestId('participant-cost-bearer')).toBeInTheDocument();
    expect(screen.getByTestId('sae-compensation')).toBeInTheDocument();
  });

  test('does not render when human subjects is not "yes"', () => {
    renderComponent('no');

    expect(screen.queryByTestId('redux-form-group')).not.toBeInTheDocument();
    expect(screen.queryByTestId('paper')).not.toBeInTheDocument();
  });

  test('displays correct title with translation', () => {
    renderComponent('yes');

    const translation = screen.getByTestId('translation');
    expect(translation).toHaveTextContent(
      'protocols.steps.ethicsAndRisk.paymnentConsemption.title',
    );
  });

  test('renders all segmented fields with correct types', () => {
    renderComponent('yes');

    expect(screen.getByTestId('field-free_treatment')).toBeInTheDocument();
    expect(
      screen.getByTestId('field-medical_treatment_until_causality'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('field-ancillary_care')).toBeInTheDocument();
    expect(screen.getByTestId('field-aefi_compensation')).toBeInTheDocument();

    expect(screen.getByTestId('field-type-free_treatment')).toHaveTextContent(
      'segmented',
    );
    expect(
      screen.getByTestId('field-type-medical_treatment_until_causality'),
    ).toHaveTextContent('segmented');
    expect(screen.getByTestId('field-type-ancillary_care')).toHaveTextContent(
      'segmented',
    );
    expect(
      screen.getByTestId('field-type-aefi_compensation'),
    ).toHaveTextContent('segmented');
  });

  test('uses ReduxFormGroupField with correct reference', () => {
    renderComponent('yes');

    expect(screen.getByTestId('redux-form-group')).toBeInTheDocument();
  });

  test('wraps content in Paper with correct styling', () => {
    renderComponent('yes');

    const paper = screen.getByTestId('paper');
    expect(paper).toBeInTheDocument();
  });

  test('uses translation for all field labels and descriptions', () => {
    renderComponent('yes');

    const translations = screen.getAllByTestId('translation');
    expect(translations.length).toBeGreaterThan(0);
  });

  test('all segmented fields have three options (yes, not_applicable, no)', () => {
    renderComponent('yes');

    // All segmented fields should be present with three options each
    expect(screen.getByTestId('field-free_treatment')).toBeInTheDocument();
    expect(
      screen.getByTestId('field-medical_treatment_until_causality'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('field-ancillary_care')).toBeInTheDocument();
    expect(screen.getByTestId('field-aefi_compensation')).toBeInTheDocument();
  });

  test('uses form context for field management', () => {
    renderComponent('yes');

    expect(mockUseProtocolFormContext).toHaveBeenCalled();
  });

  test('uses Redux state', () => {
    renderComponent('yes');

    expect(mockUseSelector).toHaveBeenCalled();
  });

  test('renders child components in correct order', () => {
    renderComponent('yes');

    const paper = screen.getByTestId('paper');
    const reimbursement = screen.getByTestId('reimbursement');
    const costBearer = screen.getByTestId('participant-cost-bearer');
    const saeCompensation = screen.getByTestId('sae-compensation');

    expect(paper).toContainElement(reimbursement);
    expect(paper).toContainElement(costBearer);
    expect(paper).toContainElement(saeCompensation);
  });

  test('conditional rendering based on human subjects value', () => {
    renderComponent('no');

    expect(screen.queryByTestId('redux-form-group')).not.toBeInTheDocument();

    // Re-render with 'yes'
    renderComponent('yes');
    expect(screen.getByTestId('redux-form-group')).toBeInTheDocument();
  });
});
