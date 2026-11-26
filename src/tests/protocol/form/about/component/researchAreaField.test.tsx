// ResearchAreaField.test.tsx
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi, type Mock } from 'vitest';

import { DropdownType } from '@/interface/dropdown.interface';
import { TestProvider } from '@/tests/component/TestProvider';
import ResearchAreaField from '@pages/auth/protocols/forms/components/aboutYourResearchComponents/ResearchAreaField';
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
      <div data-testid="field-searchable">{props.searchable?.toString()}</div>
      <div data-testid="field-with-asterisk">
        {props.withAsterisk?.toString()}
      </div>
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

describe('ResearchAreaField', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Default mocks
    mockUseSelector.mockReturnValue({
      form: {
        about: {
          research_area: [],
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
          label: 'Research Area',
          description: 'Select your research area',
          placeholder: 'Choose research areas...',
        };
        return translations[key] || key;
      },
    });

    mockUseDropdownOptions.mockReturnValue([
      [
        { value: '1', label: 'Biology' },
        { value: '2', label: 'Chemistry' },
        { value: '3', label: 'Physics' },
      ],
      { isLoading: false },
    ]);
  });

  const renderComponent = () => {
    return render(
      <TestProvider>
        <ResearchAreaField />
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
      'Research Area',
    );
  });

  test('displays correct description from translation', () => {
    renderComponent();
    expect(screen.getByTestId('field-description')).toHaveTextContent(
      'Select your research area',
    );
  });

  test('displays correct placeholder from translation', () => {
    renderComponent();
    expect(screen.getByTestId('field-placeholder')).toHaveTextContent(
      'Choose research areas...',
    );
  });

  test('has correct field ID', () => {
    renderComponent();
    expect(screen.getByTestId('field-id')).toHaveTextContent(
      'about.research_area',
    );
  });

  test('has correct field reference', () => {
    renderComponent();
    expect(screen.getByTestId('field-reference')).toHaveTextContent(
      'research_area',
    );
  });

  test('has correct field type as multi-select', () => {
    renderComponent();
    expect(screen.getByTestId('field-type')).toHaveTextContent('multi-select');
  });

  test('fetches dropdown options with correct type', () => {
    renderComponent();
    expect(mockUseDropdownOptions).toHaveBeenCalledWith({
      type: DropdownType.RESEARCH_AREA,
    });
  });

  test('passes dropdown options to form field', () => {
    renderComponent();
    expect(screen.getByTestId('field-data')).toHaveTextContent(
      JSON.stringify([
        { value: '1', label: 'Biology' },
        { value: '2', label: 'Chemistry' },
        { value: '3', label: 'Physics' },
      ]),
    );
  });

  test('passes loading state from dropdown hook', () => {
    renderComponent();
    expect(screen.getByTestId('field-loading')).toHaveTextContent('false');
  });

  test('enables searchable feature', () => {
    renderComponent();
    expect(screen.getByTestId('field-searchable')).toHaveTextContent('true');
  });

  test('shows asterisk for required field', () => {
    renderComponent();
    expect(screen.getByTestId('field-with-asterisk')).toHaveTextContent('true');
  });

  test('enables clearable feature', () => {
    renderComponent();
    expect(screen.getByTestId('field-clearable')).toHaveTextContent('true');
  });

  test('passes redux state correctly', () => {
    renderComponent();
    expect(screen.getByTestId('field-redux-state')).toHaveTextContent('[]');
  });

  test('passes custom classNames', () => {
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
        'protocols.steps.aboutYourResearch.researchDomain.inputs.researchArea',
    });
  });

  test('uses form context correctly', () => {
    renderComponent();
    expect(mockUseProtocolFormContext).toHaveBeenCalled();
  });

  test('calls getInputProps with correct field name', () => {
    renderComponent();
    expect(mockUseProtocolFormContext().getInputProps).toHaveBeenCalledWith(
      'about.research_area',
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
});
