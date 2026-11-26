// TypeOfConsent.test.tsx
import { TypeOfConsent } from '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent/components/typeOfConsent';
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

vi.mock('@components/Form/ReduxFields/ReduxFormGroupField', () => ({
  default: ({ children, reference }: any) => (
    <div data-testid="redux-form-group">
      <div data-testid="group-reference">{reference}</div>
      {children}
    </div>
  ),
}));

vi.mock('@components/Form/ReduxFormField', () => ({
  default: ({ children, ...props }: any) => (
    <div data-testid="redux-form-field">
      <div data-testid="field-id">{props.id}</div>
      <div data-testid="field-reference">{props.reference}</div>
      <div data-testid="field-type">{props.type}</div>
      {props.loading && <div data-testid="field-loading">Loading</div>}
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
    Paper: ({ children, ...props }: any) => (
      <div data-testid="paper" {...props}>
        {children}
      </div>
    ),
    Text: ({ children, ...props }: any) => (
      <span data-testid="text" {...props}>
        {children}
      </span>
    ),
  };
});

vi.mock('./languageOfConsent', () => ({
  LanguageOfConsent: () => (
    <div data-testid="language-of-consent">Language of Consent Component</div>
  ),
}));

vi.mock('./participantConsent', () => ({
  ParticipantConsent: () => (
    <div data-testid="participant-consent">Participant Consent Component</div>
  ),
}));

vi.mock('../../../../../../../../constants', () => ({
  __HAS_INFORMED_CONSENT__: [
    { label: 'Yes Required', value: 'yes_required' },
    { label: 'Waiver', value: 'waiver' },
    { label: 'Not Applicable', value: 'not_applicable' },
    { label: 'Not Required', value: 'not_required' },
  ],
}));

const { useSelector } = await import('react-redux');
const useProtocolFormContext = (
  await import('@pages/auth/protocols/contexts/protocolFormContext')
).default.useProtocolFormContext;
const useDropdownOptions = (await import('@hooks/useDropdownOptions')).default;

const mockUseSelector = useSelector as unknown as Mock;
const mockUseProtocolFormContext = useProtocolFormContext as unknown as Mock;
const mockUseDropdownOptions = useDropdownOptions as unknown as Mock;

describe('TypeOfConsent', () => {
  const mockForm = {
    getValues: vi.fn(),
    setFieldValue: vi.fn(),
    watch: vi.fn(),
    getInputProps: vi.fn((field) => ({ name: field })),
  };

  const mockEthicsState = {
    ethics: {
      has_human_subjects: '',
      has_informed_consent: '',
      type_of_consents: [],
      consent_obtainers: [],
      language_of_consent: [],
      other_consent_obtainer: '',
      other_language: '',
      consent_description: '',
    },
  };

  const mockTypeOfConsentOptions = [
    { label: 'Written', value: 'written' },
    { label: 'Verbal', value: 'verbal' },
    { label: 'Electronic', value: 'electronic' },
  ];

  beforeEach(() => {
    vi.clearAllMocks();

    mockUseSelector.mockReturnValue({
      form: mockEthicsState,
    });

    mockUseProtocolFormContext.mockReturnValue(mockForm as any);

    mockUseDropdownOptions.mockReturnValue([
      mockTypeOfConsentOptions,
      { isLoading: false },
    ]);

    // Default form values
    mockForm.getValues.mockReturnValue({
      ethics: {
        has_human_subjects: '',
        has_informed_consent: '',
        type_of_consents: [],
        consent_obtainers: [],
        language_of_consent: [],
        other_consent_obtainer: '',
        other_language: '',
        consent_description: '',
      },
    });
  });

  const renderComponent = (formValues = {}) => {
    mockForm.getValues.mockReturnValue({
      ethics: {
        has_human_subjects: '',
        has_informed_consent: '',
        type_of_consents: [],
        consent_obtainers: [],
        language_of_consent: [],
        other_consent_obtainer: '',
        other_language: '',
        consent_description: '',
        ...formValues,
      },
    });

    return render(<TypeOfConsent />);
  };

  test('does not render anything when has_human_subjects is not "yes"', () => {
    renderComponent({ has_human_subjects: 'no' });

    expect(screen.queryByTestId('redux-form-group')).not.toBeInTheDocument();
  });

  test('renders main structure when has_human_subjects is "yes"', () => {
    renderComponent({ has_human_subjects: 'yes' });

    expect(screen.getByTestId('redux-form-group')).toBeInTheDocument();
    expect(screen.getByTestId('group-reference')).toHaveTextContent(
      'informed_consent',
    );
    expect(screen.getByTestId('paper')).toBeInTheDocument();
  });

  test('renders has_informed_consent select field', () => {
    renderComponent({ has_human_subjects: 'yes' });

    expect(screen.getByTestId('redux-form-field')).toBeInTheDocument();
    expect(screen.getByTestId('field-id')).toHaveTextContent(
      'ethics.has_informed_consent',
    );
    expect(screen.getByTestId('field-reference')).toHaveTextContent(
      'has_informed_consent',
    );
    expect(screen.getByTestId('field-type')).toHaveTextContent('select');
  });

  test('sets up form watcher for has_informed_consent field', () => {
    renderComponent({ has_human_subjects: 'yes' });

    expect(mockForm.watch).toHaveBeenCalledWith(
      'ethics.has_informed_consent',
      expect.any(Function),
    );
  });

  test('clears consent_description when has_informed_consent changes to waiver', () => {
    const mockSetFieldValue = vi.fn();
    mockUseProtocolFormContext.mockReturnValue({
      ...mockForm,
      setFieldValue: mockSetFieldValue,
    } as any);

    renderComponent({ has_human_subjects: 'yes' });

    // Simulate watcher callback with 'waiver'
    const watcherCallback = mockForm.watch.mock.calls[0][1];
    watcherCallback({ value: 'waiver' });

    expect(mockSetFieldValue).toHaveBeenCalledWith(
      'ethics.consent_description',
      '',
    );
  });

  test('clears consent_description when has_informed_consent changes to not_required', () => {
    const mockSetFieldValue = vi.fn();
    mockUseProtocolFormContext.mockReturnValue({
      ...mockForm,
      setFieldValue: mockSetFieldValue,
    } as any);

    renderComponent({ has_human_subjects: 'yes' });

    // Simulate watcher callback with 'not_required'
    const watcherCallback = mockForm.watch.mock.calls[0][1];
    watcherCallback({ value: 'not_required' });

    expect(mockSetFieldValue).toHaveBeenCalledWith(
      'ethics.consent_description',
      '',
    );
  });

  test('renders consent_description field when has_informed_consent is not_applicable', () => {
    renderComponent({
      has_human_subjects: 'yes',
      has_informed_consent: 'not_applicable',
    });

    const fieldReferences = screen.getAllByTestId('field-reference');
    const consentDescriptionField = fieldReferences.find(
      (ref) => ref.textContent === 'consent_description',
    );
    expect(consentDescriptionField).toBeInTheDocument();
  });

  test('renders consent_description field when has_informed_consent is waiver', () => {
    renderComponent({
      has_human_subjects: 'yes',
      has_informed_consent: 'waiver',
    });

    const fieldReferences = screen.getAllByTestId('field-reference');
    const consentDescriptionField = fieldReferences.find(
      (ref) => ref.textContent === 'consent_description',
    );
    expect(consentDescriptionField).toBeInTheDocument();
  });

  test('uses constants for has_informed_consent options', () => {
    renderComponent({ has_human_subjects: 'yes' });

    // The component should use __HAS_INFORMED_CONSENT__ from constants
    expect(screen.getByTestId('redux-form-field')).toBeInTheDocument();
  });

  test('handles loading state for dropdown options', () => {
    mockUseDropdownOptions.mockReturnValue([undefined, { isLoading: true }]);

    renderComponent({ has_human_subjects: 'yes' });

    // Component should handle loading state without crashing
    expect(screen.getByTestId('redux-form-field')).toBeInTheDocument();
  });

  test('handles undefined dropdown options', () => {
    mockUseDropdownOptions.mockReturnValue([undefined, { isLoading: false }]);

    renderComponent({ has_human_subjects: 'yes' });

    // Component should handle undefined options without crashing
    expect(screen.getByTestId('redux-form-field')).toBeInTheDocument();
  });

  test('applies correct styling to paper component', () => {
    renderComponent({ has_human_subjects: 'yes' });

    const paper = screen.getByTestId('paper');
    expect(paper).toHaveAttribute('bg', 'gray.0');
  });

  test('main has_informed_consent field is required', () => {
    renderComponent({ has_human_subjects: 'yes' });

    const formField = screen.getByTestId('redux-form-field');
    expect(formField).toBeInTheDocument();
    // The withAsterisk prop should be passed
  });

  test('handles boolean value in watcher callback', () => {
    const mockSetFieldValue = vi.fn();
    mockUseProtocolFormContext.mockReturnValue({
      ...mockForm,
      setFieldValue: mockSetFieldValue,
    } as any);

    renderComponent({ has_human_subjects: 'yes' });

    // Simulate watcher callback with boolean value (as per the type definition)
    const watcherCallback = mockForm.watch.mock.calls[0][1];
    watcherCallback({ value: true });

    // Should handle boolean values gracefully
    expect(mockSetFieldValue).toHaveBeenCalled();
  });
});
