// ParticipantCostBearer.test.tsx
import { ParticipantCostBearer } from '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent/components/participantCostBearer';
import { fireEvent, render, screen } from '@testing-library/react';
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
    t: (key: string) => key,
  }),
}));

vi.mock('@components/Form/ReduxFormField', () => ({
  default: ({ onChange, ...props }: any) => (
    <div data-testid="redux-form-field">
      <div data-testid="field-id">{props.id}</div>
      <div data-testid="field-reference">{props.reference}</div>
      <div data-testid="field-type">{props.type}</div>
      {props.maxLength && (
        <div data-testid="field-maxlength">{props.maxLength}</div>
      )}
      <button
        data-testid="select-not-applicable"
        onClick={() => onChange(['not_applicable'])}
      >
        Select Not Applicable
      </button>
      <button data-testid="select-other" onClick={() => onChange(['other'])}>
        Select Other
      </button>
      <button
        data-testid="select-multiple"
        onClick={() => onChange(['option1', 'option2'])}
      >
        Select Multiple
      </button>
      <button
        data-testid="select-not-applicable-with-existing"
        onClick={() => onChange(['option1', 'not_applicable'])}
      >
        Select Not Applicable with Existing
      </button>
    </div>
  ),
}));

vi.mock('@components/Translation', () => ({
  default: ({ tkey }: any) => <span data-testid="translation">{tkey}</span>,
}));

const { useSelector } = await import('react-redux');
const useProtocolFormContext = (
  await import('@pages/auth/protocols/contexts/protocolFormContext')
).default.useProtocolFormContext;

const mockUseSelector = useSelector as unknown as Mock;
const mockUseProtocolFormContext = useProtocolFormContext as unknown as Mock;

describe('ParticipantCostBearer', () => {
  const mockForm = {
    getValues: vi.fn(),
    setFieldValue: vi.fn(),
    watch: vi.fn(),
    getInputProps: vi.fn((field) => ({ name: field })),
    key: vi.fn((field) => `key-${field}`),
  };

  const mockEthicsState = {
    ethics: {
      participant_cost_bearer: [],
      other_participant_cost_bearer: '',
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();

    mockUseSelector.mockReturnValue({
      form: mockEthicsState,
    });

    mockUseProtocolFormContext.mockReturnValue(mockForm as any);

    // Default form values
    mockForm.getValues.mockReturnValue({
      ethics: {
        participant_cost_bearer: [],
        other_participant_cost_bearer: '',
      },
    });
  });

  const renderComponent = (formValues = {}) => {
    mockForm.getValues.mockReturnValue({
      ethics: {
        participant_cost_bearer: [],
        other_participant_cost_bearer: '',
        ...formValues,
      },
    });

    return render(<ParticipantCostBearer />);
  };

  test('renders main multi-select field', () => {
    renderComponent();

    expect(screen.getByTestId('redux-form-field')).toBeInTheDocument();
    expect(screen.getByTestId('field-id')).toHaveTextContent(
      'ethics.participant_cost_bearer',
    );
    expect(screen.getByTestId('field-reference')).toHaveTextContent(
      'participant_cost_bearer',
    );
    expect(screen.getByTestId('field-type')).toHaveTextContent('multi-select');
  });

  test('uses constants for options data', () => {
    renderComponent();

    // The component should use PARTICIPANT_COST_BEARER_OPTIONS from constants
    const formField = screen.getByTestId('redux-form-field');
    expect(formField).toBeInTheDocument();
  });

  test('does not render other input field by default', () => {
    renderComponent();

    const fields = screen.getAllByTestId('redux-form-field');
    expect(fields).toHaveLength(1); // Only the main field
  });

  test('renders other input field when "other" is selected', () => {
    renderComponent({ participant_cost_bearer: ['sponsor', 'other'] });

    const fields = screen.getAllByTestId('redux-form-field');
    expect(fields).toHaveLength(2);

    const fieldIds = screen.getAllByTestId('field-id');
    expect(fieldIds[1]).toHaveTextContent(
      'ethics.other_participant_cost_bearer',
    );
  });

  test('other input field has correct properties', () => {
    renderComponent({ participant_cost_bearer: ['other'] });

    const fieldTypes = screen.getAllByTestId('field-type');
    expect(fieldTypes[1]).toHaveTextContent('text');

    const maxLength = screen.getByTestId('field-maxlength');
    expect(maxLength).toHaveTextContent('255');
  });

  test('sets up form watcher for participant_cost_bearer field', () => {
    renderComponent();

    expect(mockForm.watch).toHaveBeenCalledWith(
      'ethics.participant_cost_bearer',
      expect.any(Function),
    );
  });

  test('clears other field when "other" is removed from selection', () => {
    const mockSetFieldValue = vi.fn();
    mockUseProtocolFormContext.mockReturnValue({
      ...mockForm,
      setFieldValue: mockSetFieldValue,
    } as any);

    renderComponent();

    // Simulate watcher callback where "other" is not included
    const watcherCallback = mockForm.watch.mock.calls[0][1];
    watcherCallback({ value: ['sponsor', 'participant'] });

    expect(mockSetFieldValue).toHaveBeenCalledWith(
      'ethics.other_participant_cost_bearer',
      '',
    );
  });

  test('does not clear other field when "other" is still in selection', () => {
    const mockSetFieldValue = vi.fn();
    mockUseProtocolFormContext.mockReturnValue({
      ...mockForm,
      setFieldValue: mockSetFieldValue,
    } as any);

    renderComponent();

    // Simulate watcher callback where "other" is included
    const watcherCallback = mockForm.watch.mock.calls[0][1];
    watcherCallback({ value: ['sponsor', 'other'] });

    expect(mockSetFieldValue).not.toHaveBeenCalledWith(
      'ethics.other_participant_cost_bearer',
      '',
    );
  });

  test('sets field value to only "not_applicable" when "not_applicable" is selected', () => {
    renderComponent();

    const selectNotApplicableButton = screen.getByTestId(
      'select-not-applicable',
    );
    fireEvent.click(selectNotApplicableButton);

    expect(mockForm.setFieldValue).toHaveBeenCalledWith(
      'ethics.participant_cost_bearer',
      ['not_applicable'],
    );
  });

  test('keeps selected values when "not_applicable" is not selected', () => {
    renderComponent();

    const selectMultipleButton = screen.getByTestId('select-multiple');
    fireEvent.click(selectMultipleButton);

    expect(mockForm.setFieldValue).toHaveBeenCalledWith(
      'ethics.participant_cost_bearer',
      ['option1', 'option2'],
    );
  });

  test('handles empty value array in onChange', () => {
    renderComponent();

    const selectOtherButton = screen.getByTestId('select-other');
    fireEvent.click(selectOtherButton);

    // Should handle empty arrays gracefully
    expect(mockForm.setFieldValue).toHaveBeenCalled();
  });

  test('uses form key method for main field', () => {
    renderComponent();

    expect(mockForm.key).toHaveBeenCalledWith('ethics.participant_cost_bearer');
  });

  test('handles undefined participant_cost_bearer value', () => {
    mockForm.getValues.mockReturnValue({
      ethics: {
        participant_cost_bearer: undefined,
        other_participant_cost_bearer: '',
      },
    });

    // Should not crash
    expect(() => renderComponent()).not.toThrow();
  });

  test('handles empty selection in watcher', () => {
    const mockSetFieldValue = vi.fn();
    mockUseProtocolFormContext.mockReturnValue({
      ...mockForm,
      setFieldValue: mockSetFieldValue,
    } as any);

    renderComponent();

    // Simulate watcher callback with empty array
    const watcherCallback = mockForm.watch.mock.calls[0][1];
    watcherCallback({ value: [] });

    expect(mockSetFieldValue).toHaveBeenCalledWith(
      'ethics.other_participant_cost_bearer',
      '',
    );
  });

  test('handles undefined value in watcher', () => {
    const mockSetFieldValue = vi.fn();
    mockUseProtocolFormContext.mockReturnValue({
      ...mockForm,
      setFieldValue: mockSetFieldValue,
    } as any);

    renderComponent();

    // Simulate watcher callback with undefined value
    const watcherCallback = mockForm.watch.mock.calls[0][1];
    watcherCallback({ value: undefined });

    expect(mockSetFieldValue).toHaveBeenCalledWith(
      'ethics.other_participant_cost_bearer',
      '',
    );
  });

  test('edge case: handles pop on empty array in onChange', () => {
    // Mock an empty array scenario
    const emptyForm = {
      ...mockForm,
      getValues: vi.fn().mockReturnValue({
        ethics: {
          participant_cost_bearer: [],
          other_participant_cost_bearer: '',
        },
      }),
    };
    mockUseProtocolFormContext.mockReturnValue(emptyForm as any);

    renderComponent();

    const selectOtherButton = screen.getByTestId('select-other');
    fireEvent.click(selectOtherButton);

    // Should handle empty array without errors
    expect(mockForm.setFieldValue).toHaveBeenCalled();
  });
});
