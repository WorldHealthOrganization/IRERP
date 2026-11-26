// ResearchDomainField.test.tsx
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi, type Mock } from 'vitest';

import { DropdownType } from '@/interface/dropdown.interface';
import { TestProvider } from '@/tests/component/TestProvider';
import ResearchDomainField from '@pages/auth/protocols/forms/components/aboutYourResearchComponents/ResearchDomainField';

// Mock dependencies
vi.mock('react-redux', async () => {
  const actual =
    await vi.importActual<typeof import('react-redux')>('react-redux');
  return {
    ...actual,
    useSelector: vi.fn(),
  };
});

vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  default: {
    useProtocolFormContext: vi.fn(),
  },
}));

vi.mock('@hooks/useTranslation', () => ({
  default: vi.fn(),
}));

vi.mock('@hooks/useDropdownOptions', () => ({
  default: vi.fn(),
}));

vi.mock('@components/Form/ReduxFormField', () => ({
  default: (props: any) => (
    <div data-testid="redux-form-field">
      <div data-testid="field-label">{props.label}</div>
      <div data-testid="field-description">{props.description}</div>
      <div data-testid="field-placeholder">{props.placeholder}</div>
      <div data-testid="field-id">{props.id}</div>
      <div data-testid="field-reference">{props.reference}</div>
      <div data-testid="field-type">{props.type}</div>
      <div data-testid="field-loading">{props.loading?.toString()}</div>
      <div data-testid="field-clearable">{props.clearable?.toString()}</div>
      <div data-testid="field-data">{JSON.stringify(props.data)}</div>
      <div data-testid="field-redux-state">
        {JSON.stringify(props.reduxState)}
      </div>
      <div data-testid="field-classnames">
        {JSON.stringify(props.classNames)}
      </div>
    </div>
  ),
}));

const { useSelector } = await import('react-redux');
const useProtocolFormContext = (
  await import('@pages/auth/protocols/contexts/protocolFormContext')
).default.useProtocolFormContext;
const useTranslation = (await import('@hooks/useTranslation')).default;
const useDropdownOptions = (await import('@hooks/useDropdownOptions')).default;

const mockUseSelector = useSelector as unknown as Mock;
const mockUseProtocolFormContext = useProtocolFormContext as unknown as Mock;
const mockUseTranslation = useTranslation as unknown as Mock;
const mockUseDropdownOptions = useDropdownOptions as unknown as Mock;

describe('ResearchDomainField', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Default mocks
    mockUseSelector.mockReturnValue({
      form: {
        about: {
          research_domain: [],
        },
      },
    });

    mockUseProtocolFormContext.mockReturnValue({
      getInputProps: vi.fn(() => ({
        value: [],
        onChange: vi.fn(),
      })),
    } as any);

    mockUseTranslation.mockReturnValue({
      t: (key: string) => {
        const translations: Record<string, string> = {
          label: 'Research Domain',
          description: 'Select your research domain',
          placeholder: 'Choose research domains...',
        };
        return translations[key] || key;
      },
    });

    mockUseDropdownOptions.mockReturnValue([
      [
        { value: '1', label: 'Computer Science' },
        { value: '2', label: 'Engineering' },
        { value: '3', label: 'Mathematics' },
      ],
      { isLoading: false },
    ]);
  });

  const renderComponent = () => {
    return render(
      <TestProvider>
        <ResearchDomainField />
      </TestProvider>,
    );
  };

  test('renders without crashing', () => {
    renderComponent();
    expect(screen.getByTestId('redux-form-field')).toBeInTheDocument();
  });

  test('displays correct label from translation', () => {
    renderComponent();
    expect(screen.getByTestId('field-label')).toHaveTextContent(
      'Research Domain',
    );
  });

  test('displays correct description from translation', () => {
    renderComponent();
    expect(screen.getByTestId('field-description')).toHaveTextContent(
      'Select your research domain',
    );
  });

  test('displays correct placeholder from translation', () => {
    renderComponent();
    expect(screen.getByTestId('field-placeholder')).toHaveTextContent(
      'Choose research domains...',
    );
  });

  test('has correct field ID', () => {
    renderComponent();
    expect(screen.getByTestId('field-id')).toHaveTextContent(
      'about.research_domain',
    );
  });

  test('has correct field reference', () => {
    renderComponent();
    expect(screen.getByTestId('field-reference')).toHaveTextContent(
      'research_domain',
    );
  });

  test('has correct field type as multi-select', () => {
    renderComponent();
    expect(screen.getByTestId('field-type')).toHaveTextContent('multi-select');
  });

  test('fetches dropdown options with correct RESEARCH_DOMAIN type', () => {
    renderComponent();
    expect(mockUseDropdownOptions).toHaveBeenCalledWith({
      type: DropdownType.RESEARCH_DOMAIN,
    });
  });

  test('passes research domain options to form field', () => {
    renderComponent();
    expect(screen.getByTestId('field-data')).toHaveTextContent(
      JSON.stringify([
        { value: '1', label: 'Computer Science' },
        { value: '2', label: 'Engineering' },
        { value: '3', label: 'Mathematics' },
      ]),
    );
  });

  test('passes loading state from dropdown hook', () => {
    renderComponent();
    expect(screen.getByTestId('field-loading')).toHaveTextContent('false');
  });

  test('enables clearable feature', () => {
    renderComponent();
    expect(screen.getByTestId('field-clearable')).toHaveTextContent('true');
  });

  test('passes redux state correctly', () => {
    renderComponent();
    expect(screen.getByTestId('field-redux-state')).toHaveTextContent('[]');
  });

  test('passes custom classNames for styling', () => {
    renderComponent();
    const classNames = screen.getByTestId('field-classnames');
    expect(classNames).toHaveTextContent('bg-[--mantine-color-blue-1]');
    expect(classNames).toHaveTextContent('text-[--mantine-color-blue-10]');
    expect(classNames).toHaveTextContent('block');
    expect(classNames).toHaveTextContent('!flex-row');
  });

  test('uses translation hook with correct key prefix', () => {
    renderComponent();
    expect(mockUseTranslation).toHaveBeenCalledWith({
      keyPrefix:
        'protocols.steps.aboutYourResearch.researchDomain.inputs.researchDomain',
    });
  });

  test('uses form context correctly', () => {
    renderComponent();
    expect(mockUseProtocolFormContext).toHaveBeenCalled();
  });

  test('calls getInputProps with correct field name', () => {
    renderComponent();
    expect(mockUseProtocolFormContext().getInputProps).toHaveBeenCalledWith(
      'about.research_domain',
    );
  });

  test('handles loading state from dropdown hook', () => {
    mockUseDropdownOptions.mockReturnValue([[], { isLoading: true }]);

    renderComponent();

    expect(screen.getByTestId('field-loading')).toHaveTextContent('true');
  });

  test('handles empty dropdown options', () => {
    mockUseDropdownOptions.mockReturnValue([[], { isLoading: false }]);

    renderComponent();

    expect(screen.getByTestId('field-data')).toHaveTextContent('[]');
  });

  test('uses useSelector with correct selector', () => {
    renderComponent();
    expect(mockUseSelector).toHaveBeenCalled();
  });

  test('handles populated redux state', () => {
    mockUseSelector.mockReturnValue({
      form: {
        about: {
          research_domain: ['1', '2'],
        },
      },
    });

    renderComponent();

    expect(screen.getByTestId('field-redux-state')).toHaveTextContent(
      '["1","2"]',
    );
  });

  test('does not include searchable and withAsterisk props (unlike ResearchAreaField)', () => {
    renderComponent();

    // These props should not be present in ResearchDomainField
    expect(screen.queryByTestId('field-searchable')).not.toBeInTheDocument();
    expect(screen.queryByTestId('field-with-asterisk')).not.toBeInTheDocument();
  });
});
