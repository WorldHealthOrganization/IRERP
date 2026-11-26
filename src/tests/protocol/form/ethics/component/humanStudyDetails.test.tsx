// HumanStudyDetails.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import { HumanStudyDetails } from '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent/humanStudyDetails';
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

vi.mock('@components/Form/ReduxFormField', () => ({
  default: (props: any) => (
    <div data-testid="human-subjects-field">
      <div data-testid="field-type">{props.type}</div>
      <div data-testid="field-reference">{props.reference}</div>
    </div>
  ),
}));

vi.mock('@components/Translation', () => ({
  default: ({ tkey }: any) => <span data-testid="translation">{tkey}</span>,
}));

vi.mock(
  '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent/components/participantCategory',
  () => ({
    ParticipantCategory: () => (
      <div data-testid="participant-category">Participant Category</div>
    ),
  }),
);
vi.mock(
  '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent/components/vulnerableGroup',
  () => ({
    VulnerableGroup: () => (
      <div data-testid="vulnerable-group">Vulnerable Group</div>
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
    rem: (v: number) => v,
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

describe('HumanStudyDetails', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockUseSelector.mockReturnValue({
      form: { ethics: {} },
    });

    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        ethics: { has_human_subjects: 'yes' },
      })),
      watch: vi.fn(),
      setFieldValue: vi.fn(),
      getInputProps: vi.fn((field) => ({ name: field })),
      key: vi.fn((field) => `key-${field}`),
    } as any);
  });

  const renderComponent = () =>
    render(
      <TestProvider>
        <HumanStudyDetails />
      </TestProvider>,
    );

  test('renders all main components', () => {
    renderComponent();

    expect(screen.getByTestId('stack')).toBeInTheDocument();
    expect(screen.getByTestId('paper')).toBeInTheDocument();
    expect(screen.getByTestId('human-subjects-field')).toBeInTheDocument();
    expect(screen.getByTestId('participant-category')).toBeInTheDocument();
    expect(screen.getByTestId('vulnerable-group')).toBeInTheDocument();
  });

  test('displays correct title with translation', () => {
    renderComponent();

    const translation = screen.getByTestId('translation');
    expect(translation).toHaveTextContent(
      'protocols.steps.ethicsAndRisk.humanStudyDetails.title',
    );
  });

  test('renders human subjects segmented field', () => {
    renderComponent();

    expect(screen.getByTestId('human-subjects-field')).toBeInTheDocument();
    expect(screen.getByTestId('field-type')).toHaveTextContent('segmented');
    expect(screen.getByTestId('field-reference')).toHaveTextContent(
      'has_human_subjects',
    );
  });

  test('sets up form watch for human subjects field', () => {
    const watchMock = vi.fn();
    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({ ethics: { has_human_subjects: 'yes' } })),
      watch: watchMock,
      setFieldValue: vi.fn(),
      getInputProps: vi.fn((field) => ({ name: field })),
      key: vi.fn((field) => `key-${field}`),
    } as any);

    renderComponent();

    expect(watchMock).toHaveBeenCalledWith(
      'ethics.has_human_subjects',
      expect.any(Function),
    );
  });

  test('sets up form watch for safeguard field', () => {
    const watchMock = vi.fn();
    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({ ethics: { has_human_subjects: 'yes' } })),
      watch: watchMock,
      setFieldValue: vi.fn(),
      getInputProps: vi.fn((field) => ({ name: field })),
      key: vi.fn((field) => `key-${field}`),
    } as any);

    renderComponent();

    expect(watchMock).toHaveBeenCalledWith(
      'ethics.has_safeguard',
      expect.any(Function),
    );
  });

  test('clears all fields when human subjects is "no"', () => {
    const setFieldValueMock = vi.fn();
    const watchCallback = vi.fn();

    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({ ethics: { has_human_subjects: 'no' } })),
      watch: vi.fn((field, callback) => {
        if (field === 'ethics.has_human_subjects') {
          watchCallback.mockImplementation(callback);
          // Simulate watch callback when value changes to 'no'
          callback({ value: 'no' });
        }
      }),
      setFieldValue: setFieldValueMock,
      getInputProps: vi.fn((field) => ({ name: field })),
      key: vi.fn((field) => `key-${field}`),
    } as any);

    renderComponent();

    expect(setFieldValueMock).toHaveBeenCalledWith(
      'ethics.participant_category',
      [],
    );
    expect(setFieldValueMock).toHaveBeenCalledWith(
      'ethics.has_safeguard',
      'no',
    );
    expect(setFieldValueMock).toHaveBeenCalledWith(
      'ethics.has_informed_consent',
      '',
    );
    expect(setFieldValueMock).toHaveBeenCalledWith(
      'ethics.reimbursement_expenditure',
      '',
    );
    expect(setFieldValueMock).toHaveBeenCalledWith(
      'ethics.reimbursement_incentive',
      '',
    );
    expect(setFieldValueMock).toHaveBeenCalledWith(
      'ethics.participant_cost_bearer',
      [],
    );
    expect(setFieldValueMock).toHaveBeenCalledWith(
      'ethics.other_participant_cost_bearer',
      '',
    );
    expect(setFieldValueMock).toHaveBeenCalledWith(
      'ethics.free_treatment',
      'no',
    );
    expect(setFieldValueMock).toHaveBeenCalledWith(
      'ethics.sae_compensation_normal',
      '',
    );
    expect(setFieldValueMock).toHaveBeenCalledWith(
      'ethics.sae_compensation_serious',
      '',
    );
    expect(setFieldValueMock).toHaveBeenCalledWith(
      'ethics.medical_treatment_until_causality',
      'no',
    );
    expect(setFieldValueMock).toHaveBeenCalledWith(
      'ethics.ancillary_care',
      'no',
    );
    expect(setFieldValueMock).toHaveBeenCalledWith(
      'ethics.aefi_compensation',
      'no',
    );
    expect(setFieldValueMock).toHaveBeenCalledWith(
      'ethics.confidentiality_of_data',
      '',
    );
  });

  test('clears safeguard field when safeguard is "no"', () => {
    const setFieldValueMock = vi.fn();
    const watchCallback = vi.fn();

    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({ ethics: { has_human_subjects: 'yes' } })),
      watch: vi.fn((field, callback) => {
        if (field === 'ethics.has_safeguard') {
          watchCallback.mockImplementation(callback);
          // Simulate watch callback when value changes to 'no'
          callback({ value: 'no' });
        }
      }),
      setFieldValue: setFieldValueMock,
      getInputProps: vi.fn((field) => ({ name: field })),
      key: vi.fn((field) => `key-${field}`),
    } as any);

    renderComponent();

    expect(setFieldValueMock).toHaveBeenCalledWith('ethics.safeguard', '');
  });

  test('uses Redux state', () => {
    renderComponent();

    expect(mockUseSelector).toHaveBeenCalled();
  });

  test('renders child components inside Paper', () => {
    renderComponent();

    const paper = screen.getByTestId('paper');
    const participantCategory = screen.getByTestId('participant-category');
    const vulnerableGroup = screen.getByTestId('vulnerable-group');

    expect(paper).toContainElement(participantCategory);
    expect(paper).toContainElement(vulnerableGroup);
  });
});
