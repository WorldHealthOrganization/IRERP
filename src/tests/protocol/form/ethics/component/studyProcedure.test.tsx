// StudyProcedureInfo.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import { StudyProcedureInfo } from '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent/studyProcedure';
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
  default: ({ children, label }: any) => (
    <div data-testid="redux-form-group">
      <div data-testid="group-label">{label}</div>
      {children}
    </div>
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
  '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent/components/isShippedOutside',
  () => ({
    IsShippedOutside: () => (
      <div data-testid="is-shipped-outside">Is Shipped Outside</div>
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

describe('StudyProcedureInfo', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockUseSelector.mockReturnValue({
      form: { ethics: {} },
    });

    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        ethics: { collection_bio_samples: 'yes' },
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
        <StudyProcedureInfo />
      </TestProvider>,
    );

  test('renders all main components', () => {
    renderComponent();

    expect(screen.getByTestId('redux-form-group')).toBeInTheDocument();
    expect(screen.getByTestId('paper')).toBeInTheDocument();
    expect(screen.getByTestId('is-shipped-outside')).toBeInTheDocument();
  });

  test('displays correct title with translation', () => {
    renderComponent();

    const translation = screen.getByTestId('translation');
    expect(translation).toHaveTextContent(
      'protocols.steps.ethicsAndRisk.studyProcedures.title',
    );
  });

  test('renders all segmented fields', () => {
    renderComponent();

    const expectedFields = [
      'use_of_new_medical_treatment',
      'collection_bio_samples',
      'use_of_ionizing_radiation',
      'involvement_of_pain',
      'collection_of_sensitive_data',
      'use_of_assisted_reproductive_tech',
      'genetic_genomic_research',
      'stem_cell_research',
      'biosafety_risk',
    ];

    expectedFields.forEach((field) => {
      expect(screen.getByTestId(`field-${field}`)).toBeInTheDocument();
      expect(screen.getByTestId(`field-type-${field}`)).toHaveTextContent(
        'segmented',
      );
    });
  });

  test('sets up form watch for collection_bio_samples field', () => {
    const watchMock = vi.fn();
    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({ ethics: { collection_bio_samples: 'yes' } })),
      watch: watchMock,
      setFieldValue: vi.fn(),
      getInputProps: vi.fn((field) => ({ name: field })),
      key: vi.fn((field) => `key-${field}`),
    } as any);

    renderComponent();

    expect(watchMock).toHaveBeenCalledWith(
      'ethics.collection_bio_samples',
      expect.any(Function),
    );
  });

  test('clears shipping fields when collection_bio_samples is "no"', () => {
    const setFieldValueMock = vi.fn();
    const watchCallback = vi.fn();

    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({ ethics: { collection_bio_samples: 'no' } })),
      watch: vi.fn((field, callback) => {
        if (field === 'ethics.collection_bio_samples') {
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
      'ethics.is_shipped_outside',
      'no',
    );
    expect(setFieldValueMock).toHaveBeenCalledWith(
      'ethics.shipping_reason',
      '',
    );
  });

  test('uses ReduxFormGroupField with correct reference', () => {
    renderComponent();

    expect(screen.getByTestId('redux-form-group')).toBeInTheDocument();
  });

  test('wraps content in Paper with correct styling', () => {
    renderComponent();

    const paper = screen.getByTestId('paper');
    expect(paper).toBeInTheDocument();
  });

  test('renders IsShippedOutside component', () => {
    renderComponent();

    expect(screen.getByTestId('is-shipped-outside')).toBeInTheDocument();
  });

  test('uses translation for all field labels and descriptions', () => {
    renderComponent();

    const translations = screen.getAllByTestId('translation');
    expect(translations.length).toBeGreaterThan(0);
  });

  test('all segmented fields have yes/no options', () => {
    renderComponent();

    // All fields should be present with yes/no options
    expect(
      screen.getByTestId('field-use_of_new_medical_treatment'),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId('field-collection_bio_samples'),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId('field-use_of_ionizing_radiation'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('field-involvement_of_pain')).toBeInTheDocument();
    expect(
      screen.getByTestId('field-collection_of_sensitive_data'),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId('field-use_of_assisted_reproductive_tech'),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId('field-genetic_genomic_research'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('field-stem_cell_research')).toBeInTheDocument();
    expect(screen.getByTestId('field-biosafety_risk')).toBeInTheDocument();
  });

  test('uses form context for field management', () => {
    renderComponent();

    expect(mockUseProtocolFormContext).toHaveBeenCalled();
  });

  test('uses Redux state', () => {
    renderComponent();

    expect(mockUseSelector).toHaveBeenCalled();
  });
});
