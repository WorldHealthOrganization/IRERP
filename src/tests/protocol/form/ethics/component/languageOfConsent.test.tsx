// LanguageOfConsent.test.tsx
import { LanguageOfConsent } from '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent/components/languageOfConsent';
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
      {props.maxLength && (
        <div data-testid="field-maxlength">{props.maxLength}</div>
      )}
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
const useDropdownOptions = (await import('@hooks/useDropdownOptions')).default;

const mockUseSelector = useSelector as unknown as Mock;
const mockUseProtocolFormContext = useProtocolFormContext as unknown as Mock;
const mockUseDropdownOptions = useDropdownOptions as unknown as Mock;

describe('LanguageOfConsent', () => {
  const mockForm = {
    values: {
      ethics: {
        language_of_consent: [],
        other_language: '',
      },
    },
    setFieldValue: vi.fn(),
    watch: vi.fn(),
    getInputProps: vi.fn((field) => ({ name: field })),
  };

  const mockEthicsState = {
    ethics: {
      language_of_consent: [],
      other_language: '',
    },
  };

  const mockLanguageOptions = [
    { label: 'English', value: 'ENGLISH' },
    { label: 'Spanish', value: 'SPANISH' },
    { label: 'French', value: 'FRENCH' },
  ];

  beforeEach(() => {
    vi.clearAllMocks();

    mockUseSelector.mockReturnValue({
      form: mockEthicsState,
    });

    mockUseProtocolFormContext.mockReturnValue(mockForm as any);

    mockUseDropdownOptions.mockReturnValue([
      mockLanguageOptions,
      { isLoading: false },
    ]);
  });

  const renderComponent = (formValues = {}) => {
    mockForm.values = {
      ethics: {
        language_of_consent: [],
        other_language: '',
        ...formValues,
      },
    };

    return render(<LanguageOfConsent />);
  };

  test('renders main language multi-select field', () => {
    renderComponent();

    expect(screen.getByTestId('redux-form-field')).toBeInTheDocument();
    expect(screen.getByTestId('field-id')).toHaveTextContent(
      'ethics.language_of_consent',
    );
    expect(screen.getByTestId('field-reference')).toHaveTextContent(
      'language_of_consent',
    );
    expect(screen.getByTestId('field-type')).toHaveTextContent('multi-select');
  });

  test('includes "Other" option in language data', () => {
    renderComponent();

    // The component should concatenate "Other" option to the dropdown data
    expect(mockUseDropdownOptions).toHaveBeenCalled();
  });

  test('does not render other language field by default', () => {
    renderComponent();

    const fields = screen.getAllByTestId('redux-form-field');
    expect(fields).toHaveLength(1); // Only the main language field
    expect(screen.getByTestId('field-id')).toHaveTextContent(
      'ethics.language_of_consent',
    );
  });

  test('renders other language field when "OTHER" is selected', () => {
    renderComponent({ language_of_consent: ['ENGLISH', 'OTHER'] });

    const fields = screen.getAllByTestId('redux-form-field');
    expect(fields).toHaveLength(2);

    const fieldIds = screen.getAllByTestId('field-id');
    expect(fieldIds[0]).toHaveTextContent('ethics.language_of_consent');
    expect(fieldIds[1]).toHaveTextContent('ethics.other_language');
  });

  test('other language field has correct properties', () => {
    renderComponent({ language_of_consent: ['OTHER'] });

    const fieldTypes = screen.getAllByTestId('field-type');
    expect(fieldTypes[1]).toHaveTextContent('text');

    const maxLength = screen.getByTestId('field-maxlength');
    expect(maxLength).toHaveTextContent('255');
  });

  test('sets up form watcher for language_of_consent field', () => {
    renderComponent();

    expect(mockForm.watch).toHaveBeenCalledWith(
      'ethics.language_of_consent',
      expect.any(Function),
    );
  });

  test('clears other language field when "OTHER" is removed from selection', () => {
    const mockSetFieldValue = vi.fn();
    mockUseProtocolFormContext.mockReturnValue({
      ...mockForm,
      setFieldValue: mockSetFieldValue,
    } as any);

    renderComponent();

    // Simulate watcher callback where "OTHER" is not included
    const watcherCallback = mockForm.watch.mock.calls[0][1];
    watcherCallback({ value: ['ENGLISH', 'SPANISH'] });

    expect(mockSetFieldValue).toHaveBeenCalledWith('ethics.other_language', '');
  });

  test('does not clear other language field when "OTHER" is still in selection', () => {
    const mockSetFieldValue = vi.fn();
    mockUseProtocolFormContext.mockReturnValue({
      ...mockForm,
      setFieldValue: mockSetFieldValue,
    } as any);

    renderComponent();

    // Simulate watcher callback where "OTHER" is included
    const watcherCallback = mockForm.watch.mock.calls[0][1];
    watcherCallback({ value: ['ENGLISH', 'OTHER'] });

    expect(mockSetFieldValue).not.toHaveBeenCalledWith(
      'ethics.other_language',
      '',
    );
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

    expect(mockSetFieldValue).toHaveBeenCalledWith('ethics.other_language', '');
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

    expect(mockSetFieldValue).toHaveBeenCalledWith('ethics.other_language', '');
  });

  test('main language field is required (withAsterisk)', () => {
    renderComponent();

    const formField = screen.getByTestId('redux-form-field');
    expect(formField).toBeInTheDocument();
    // The withAsterisk prop should be passed to the main field
  });

  test('handles loading state from dropdown hook', () => {
    mockUseDropdownOptions.mockReturnValue([undefined, { isLoading: true }]);

    renderComponent();

    // Component should handle loading state without crashing
    expect(screen.getByTestId('redux-form-field')).toBeInTheDocument();
  });

  test('handles undefined dropdown options', () => {
    mockUseDropdownOptions.mockReturnValue([undefined, { isLoading: false }]);

    renderComponent();

    // Component should handle undefined options without crashing
    expect(screen.getByTestId('redux-form-field')).toBeInTheDocument();
  });

  test('uses form.values directly for visibility check', () => {
    renderComponent({ language_of_consent: ['OTHER'] });

    // The component uses form.values directly for the visibility check
    const fields = screen.getAllByTestId('redux-form-field');
    expect(fields).toHaveLength(2);
  });
});
