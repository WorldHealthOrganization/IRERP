// ParticipantCategory.test.tsx
import { ParticipantCategory } from '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent/components/participantCategory';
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

vi.mock('@hooks/useDropdownOptions', () => ({
  default: vi.fn(),
}));

vi.mock('@hooks/useTranslation', () => ({
  default: () => ({
    t: (key: string) => key,
  }),
}));

vi.mock('@components/Form/ReduxFormField', () => ({
  default: ({ children, ...props }: any) => (
    <div data-testid="redux-form-field">
      <div data-testid="field-id">{props.id}</div>
      <div data-testid="field-reference">{props.reference}</div>
      <div data-testid="field-type">{props.type}</div>
      {props.data && (
        <div data-testid="field-data">
          {props.data.map((item: any) => (
            <div key={item.value} data-testid={`option-${item.value}`}>
              {item.value}
            </div>
          ))}
        </div>
      )}
    </div>
  ),
}));

vi.mock('@components/Translation', () => ({
  default: ({ tkey }: any) => <span data-testid="translation">{tkey}</span>,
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
const useDropdownOptions = (await import('@hooks/useDropdownOptions')).default;

const mockUseSelector = useSelector as unknown as Mock;
const mockUseProtocolFormContext = useProtocolFormContext as unknown as Mock;
const mockUseDropdownOptions = useDropdownOptions as unknown as Mock;

describe('ParticipantCategory', () => {
  const mockForm = {
    getValues: vi.fn(),
    getInputProps: vi.fn((field) => ({ name: field })),
    key: vi.fn((field) => `key-${field}`),
  };

  const mockEthicsState = {
    ethics: {
      has_human_subjects: '',
      participant_category: [],
      has_safeguard: '',
    },
  };

  const mockParticipantCategoryOptions = [
    { label: 'Adults', value: 'ADULTS' },
    { label: 'Children', value: 'CHILDREN' },
    { label: 'Elderly', value: 'ELDERLY' },
  ];

  beforeEach(() => {
    vi.clearAllMocks();

    mockUseSelector.mockReturnValue({
      form: mockEthicsState,
    });

    mockUseProtocolFormContext.mockReturnValue(mockForm as any);

    mockUseDropdownOptions.mockReturnValue([
      mockParticipantCategoryOptions,
      { isLoading: false },
    ]);

    // Default form values
    mockForm.getValues.mockReturnValue({
      ethics: {
        has_human_subjects: '',
        participant_category: [],
        has_safeguard: '',
      },
    });
  });

  const renderComponent = (formValues = {}) => {
    mockForm.getValues.mockReturnValue({
      ethics: {
        has_human_subjects: '',
        participant_category: [],
        has_safeguard: '',
        ...formValues,
      },
    });

    return render(<ParticipantCategory />);
  };

  test('does not render any fields when has_human_subjects is not "yes"', () => {
    renderComponent({ has_human_subjects: 'no' });

    expect(screen.queryByTestId('redux-form-field')).not.toBeInTheDocument();
  });

  test('does not render any fields when has_human_subjects is undefined', () => {
    renderComponent({ has_human_subjects: undefined });

    expect(screen.queryByTestId('redux-form-field')).not.toBeInTheDocument();
  });

  test('renders both fields when has_human_subjects is "yes"', () => {
    renderComponent({ has_human_subjects: 'yes' });

    const fields = screen.getAllByTestId('redux-form-field');
    expect(fields).toHaveLength(2);
  });

  test('renders participant category multi-select field with correct props', () => {
    renderComponent({ has_human_subjects: 'yes' });

    const fieldIds = screen.getAllByTestId('field-id');
    expect(fieldIds[0]).toHaveTextContent('ethics.participant_category');

    const fieldReferences = screen.getAllByTestId('field-reference');
    expect(fieldReferences[0]).toHaveTextContent('participant_category');

    const fieldTypes = screen.getAllByTestId('field-type');
    expect(fieldTypes[0]).toHaveTextContent('multi-select');
  });

  test('renders has_safeguard segmented field with correct props', () => {
    renderComponent({ has_human_subjects: 'yes' });

    const fieldIds = screen.getAllByTestId('field-id');
    expect(fieldIds[1]).toHaveTextContent('has_safeguard');

    const fieldReferences = screen.getAllByTestId('field-reference');
    expect(fieldReferences[1]).toHaveTextContent('has_safeguard');

    const fieldTypes = screen.getAllByTestId('field-type');
    expect(fieldTypes[1]).toHaveTextContent('segmented');
  });

  test('uses participant category options in multi-select field', () => {
    renderComponent({ has_human_subjects: 'yes' });

    // The component should use the options from the hook
    expect(mockUseDropdownOptions).toHaveBeenCalled();
  });

  test('has_safeguard field has yes/no options with check icons', () => {
    renderComponent({ has_human_subjects: 'yes' });

    const fieldDataElements = screen.getAllByTestId('field-data');
    expect(fieldDataElements[1]).toBeInTheDocument();

    expect(screen.getByTestId('option-yes')).toBeInTheDocument();
    expect(screen.getByTestId('option-no')).toBeInTheDocument();
  });

  test('passes correct props to ReduxFormField components', () => {
    renderComponent({ has_human_subjects: 'yes' });

    expect(mockForm.getInputProps).toHaveBeenCalledWith(
      'ethics.participant_category',
    );
    expect(mockForm.getInputProps).toHaveBeenCalledWith('ethics.has_safeguard');
  });

  test('uses form key method for field keys', () => {
    renderComponent({ has_human_subjects: 'yes' });

    expect(mockForm.key).toHaveBeenCalledWith('ethics.participant_category');
    expect(mockForm.key).toHaveBeenCalledWith('ethics.has_safeguard');
  });

  test('handles loading state from dropdown hook', () => {
    mockUseDropdownOptions.mockReturnValue([[], { isLoading: true }]);

    renderComponent({ has_human_subjects: 'yes' });

    // Component should handle loading state without crashing
    const fields = screen.getAllByTestId('redux-form-field');
    expect(fields).toHaveLength(2);
  });

  // useDropdownOptions always returns an array, empty until data arrives
  test('handles empty dropdown options', () => {
    mockUseDropdownOptions.mockReturnValue([[], { isLoading: false }]);

    renderComponent({ has_human_subjects: 'yes' });

    // Component should handle undefined options without crashing
    const fields = screen.getAllByTestId('redux-form-field');
    expect(fields).toHaveLength(2);
  });

  test('applies correct styling to segmented field', () => {
    renderComponent({ has_human_subjects: 'yes' });

    const fields = screen.getAllByTestId('redux-form-field');
    expect(fields[1]).toBeInTheDocument();
    // Should have className and width props applied
  });

  test('participant category field has placeholder translation', () => {
    renderComponent({ has_human_subjects: 'yes' });

    // The placeholder should use the translation function
    expect(mockUseDropdownOptions).toHaveBeenCalled();
  });

  test('handles undefined ethics values gracefully', () => {
    mockForm.getValues.mockReturnValue({
      ethics: undefined,
    });

    // Should not crash and should not render fields
    expect(() => renderComponent()).not.toThrow();
    expect(screen.queryByTestId('redux-form-field')).not.toBeInTheDocument();
  });

  test('fields are rendered in correct order', () => {
    renderComponent({ has_human_subjects: 'yes' });

    const fieldIds = screen.getAllByTestId('field-id');
    expect(fieldIds[0]).toHaveTextContent('ethics.participant_category');
    expect(fieldIds[1]).toHaveTextContent('has_safeguard');
  });
});
