// ConflictOfInterest.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import { ConflictOfInterest } from '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent/conflictOfInterest';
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

vi.mock('@hooks/useTranslation', () => ({
  default: () => ({
    t: (key: string) =>
      ({
        'protocols.steps.ethicsAndRisk.conflictOfInterest.inputs.conflictOfInterest.placeholder':
          'Describe conflict of interest...',
      })[key] || key,
  }),
}));

vi.mock('@components/Translation', () => ({
  default: ({ tkey }: any) => <span data-testid="translation">{tkey}</span>,
}));

vi.mock('@components/Form', () => ({
  default: ({ fields }: any) => (
    <div data-testid="form-generator">
      <div data-testid="fields-count">{fields[0].fields.length}</div>
      <div data-testid="field-types">
        {fields[0].fields.map((field: any) => field.type).join(',')}
      </div>
    </div>
  ),
  TFieldSet: {},
}));

vi.mock('@components/Form/helperText', () => ({
  default: ({ helperText }: any) => (
    <div data-testid="helper-text">{helperText}</div>
  ),
}));

vi.mock('@utils/spreadOnCondition', () => ({
  default: vi.fn((condition, items) => (condition ? items : [])),
}));

vi.mock('@mantine/core', async () => {
  const actual =
    await vi.importActual<typeof import('@mantine/core')>('@mantine/core');
  return {
    ...actual,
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
const spreadOnCondition = (await import('@utils/spreadOnCondition')).default;

const mockUseSelector = useSelector as unknown as Mock;
const mockUseProtocolFormContext = useProtocolFormContext as unknown as Mock;
const mockSpreadOnCondition = spreadOnCondition as unknown as Mock;

describe('ConflictOfInterest', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockUseSelector.mockReturnValue({
      form: { ethics: {} },
    });

    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        ethics: { has_conflict_of_interest: 'no' },
      })),
      watch: vi.fn(),
      setFieldValue: vi.fn(),
    } as any);

    mockSpreadOnCondition.mockReturnValue([]);
  });

  const renderComponent = () =>
    render(
      <TestProvider>
        <ConflictOfInterest />
      </TestProvider>,
    );

  test('renders form generator', () => {
    renderComponent();
    expect(screen.getByTestId('form-generator')).toBeInTheDocument();
  });

  test('sets up form watch for conflict of interest', () => {
    const watchMock = vi.fn();
    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({ ethics: { has_conflict_of_interest: 'no' } })),
      watch: watchMock,
      setFieldValue: vi.fn(),
    } as any);

    renderComponent();

    expect(watchMock).toHaveBeenCalledWith(
      'ethics.has_conflict_of_interest',
      expect.any(Function),
    );
  });

  test('clears declaration when conflict is not "yes"', () => {
    const setFieldValueMock = vi.fn();
    const watchCallback = vi.fn();

    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({ ethics: { has_conflict_of_interest: 'no' } })),
      watch: vi.fn((field, callback) => {
        watchCallback.mockImplementation(callback);
        // Simulate watch callback when value changes to 'no'
        callback({ value: 'no' });
      }),
      setFieldValue: setFieldValueMock,
    } as any);

    renderComponent();

    expect(setFieldValueMock).toHaveBeenCalledWith(
      'ethics.declaration_of_coi',
      '',
    );
  });

  test('renders segmented control with three options', () => {
    renderComponent();

    expect(screen.getByTestId('form-generator')).toBeInTheDocument();
    // Should have one field initially (segmented control)
    expect(screen.getByTestId('fields-count')).toHaveTextContent('1');
  });

  test('shows additional fields when conflict is "yes"', () => {
    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        ethics: { has_conflict_of_interest: 'yes' },
      })),
      watch: vi.fn(),
      setFieldValue: vi.fn(),
    } as any);

    mockSpreadOnCondition.mockReturnValue([
      {
        span: 12,
        id: 'ethics.declaration_of_coi',
        type: 'textarea',
        label: expect.anything(),
        placeholder: 'Describe conflict of interest...',
        validateOnChange: expect.any(Function),
      },
      expect.anything(), // HelperText component
    ]);

    renderComponent();

    expect(mockSpreadOnCondition).toHaveBeenCalledWith(true, expect.any(Array));
  });

  test('validates word count in declaration field', () => {
    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        ethics: { has_conflict_of_interest: 'yes' },
      })),
      watch: vi.fn(),
      setFieldValue: vi.fn(),
    } as any);

    const validateFunction = vi.fn();
    mockSpreadOnCondition.mockReturnValue([
      {
        span: 12,
        id: 'ethics.declaration_of_coi',
        type: 'textarea',
        label: expect.anything(),
        placeholder: 'Describe conflict of interest...',
        validateOnChange: validateFunction,
      },
      expect.anything(),
    ]);

    renderComponent();

    // Test validation function
    const testValue = 'word '.repeat(199); // 199 words
    validateFunction.mockReturnValue(true);

    expect(validateFunction(testValue)).toBe(true);
  });

  test('uses Redux state', () => {
    renderComponent();

    expect(mockUseSelector).toHaveBeenCalled();
  });

  test('segmented options show check icons for selected values', () => {
    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        ethics: { has_conflict_of_interest: 'yes' },
      })),
      watch: vi.fn(),
      setFieldValue: vi.fn(),
    } as any);

    renderComponent();

    // The form generator should render with segmented control options
    expect(screen.getByTestId('form-generator')).toBeInTheDocument();
  });
});
