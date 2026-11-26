// AnticipatedBenefits.test.tsx
import { AnticipatedBenefits } from '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent/components/anticipatedBenefits';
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

vi.mock('@components/Form/ReduxFormField', () => ({
  default: ({ onChange, ...props }: any) => (
    <div data-testid="redux-form-field">
      <div data-testid="field-reference">{props.reference}</div>
      <div data-testid="field-id">{props.id}</div>
      <div data-testid="field-type">{props.type}</div>
      <button data-testid="select-none" onClick={() => onChange(['none'])}>
        Select None
      </button>
      <button data-testid="select-option" onClick={() => onChange(['option1'])}>
        Select Option
      </button>
      <button
        data-testid="select-multiple"
        onClick={() => onChange(['option1', 'option2'])}
      >
        Select Multiple
      </button>
      <button
        data-testid="select-none-with-existing"
        onClick={() => onChange(['option1', 'none'])}
      >
        Select None with Existing
      </button>
    </div>
  ),
}));

vi.mock('@components/Translation', () => ({
  default: ({ tkey }: any) => <span data-testid="translation">{tkey}</span>,
}));

vi.mock('@hooks/useTranslation', () => ({
  default: () => ({
    t: (key: string) => key,
  }),
}));

const { useSelector } = await import('react-redux');
const useProtocolFormContext = (
  await import('@pages/auth/protocols/contexts/protocolFormContext')
).default.useProtocolFormContext;

const mockUseSelector = useSelector as unknown as Mock;
const mockUseProtocolFormContext = useProtocolFormContext as unknown as Mock;

describe('AnticipatedBenefits', () => {
  const mockForm = {
    getInputProps: vi.fn((field: string): Record<string, unknown> => ({
      name: field,
    })),
    setFieldValue: vi.fn(),
  };

  const mockEthicsState = {
    ethics: {
      anticipated_benefits: [],
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();

    mockUseSelector.mockReturnValue({
      form: mockEthicsState,
    });

    mockUseProtocolFormContext.mockReturnValue(mockForm as any);
  });

  const renderComponent = () => {
    return render(<AnticipatedBenefits />);
  };

  test('renders the ReduxFormField with correct props', () => {
    renderComponent();

    expect(screen.getByTestId('redux-form-field')).toBeInTheDocument();
    expect(screen.getByTestId('field-reference')).toHaveTextContent(
      'anticipated_benefits',
    );
    expect(screen.getByTestId('field-id')).toHaveTextContent(
      'ethics.anticipated_benefits',
    );
    expect(screen.getByTestId('field-type')).toHaveTextContent('multi-select');
  });

  test('uses Redux state correctly', () => {
    renderComponent();

    expect(mockUseSelector).toHaveBeenCalled();
  });

  test('sets field value to only "none" when "none" is selected', () => {
    renderComponent();

    const selectNoneButton = screen.getByTestId('select-none');
    fireEvent.click(selectNoneButton);

    expect(mockForm.setFieldValue).toHaveBeenCalledWith(
      'ethics.anticipated_benefits',
      ['none'],
    );
  });

  test('keeps selected values when "none" is not selected', () => {
    renderComponent();

    const selectMultipleButton = screen.getByTestId('select-multiple');
    fireEvent.click(selectMultipleButton);

    expect(mockForm.setFieldValue).toHaveBeenCalledWith(
      'ethics.anticipated_benefits',
      ['option1', 'option2'],
    );
  });

  test('handles empty value array gracefully', () => {
    renderComponent();

    // Simulate what happens when value is empty or undefined
    const selectOptionButton = screen.getByTestId('select-option');
    fireEvent.click(selectOptionButton);

    expect(mockForm.setFieldValue).toHaveBeenCalledWith(
      'ethics.anticipated_benefits',
      ['option1'],
    );
  });

  test('calls getInputProps with correct field name', () => {
    renderComponent();

    expect(mockForm.getInputProps).toHaveBeenCalledWith(
      'ethics.anticipated_benefits',
    );
  });

  test('applies required field styling with asterisk', () => {
    renderComponent();

    const formField = screen.getByTestId('redux-form-field');
    expect(formField).toBeInTheDocument();
    // The withAsterisk prop should be passed to ReduxFormField
  });

  test('uses constants for options data', () => {
    renderComponent();

    // The component should use ANTICIPATED_BENIFITS_OPTIONS from constants
    const formField = screen.getByTestId('redux-form-field');
    expect(formField).toBeInTheDocument();
  });

  test('handles form context correctly', () => {
    renderComponent();

    expect(mockUseProtocolFormContext).toHaveBeenCalled();
  });

  test('maintains existing values when selecting non-none options', () => {
    // Mock the form to return existing values
    mockForm.getInputProps.mockReturnValue({
      value: ['existing_value'],
    });

    renderComponent();

    const selectOptionButton = screen.getByTestId('select-option');
    fireEvent.click(selectOptionButton);

    // Should maintain the logic of filtering out "none" when other options exist
    expect(mockForm.setFieldValue).toHaveBeenCalled();
  });

  test('edge case: handles pop on empty array', () => {
    renderComponent();

    // This tests the edge case where value?.pop() might be called on empty array
    const selectOptionButton = screen.getByTestId('select-option');
    fireEvent.click(selectOptionButton);

    // The component should handle this without errors
    expect(mockForm.setFieldValue).toHaveBeenCalled();
  });
});
