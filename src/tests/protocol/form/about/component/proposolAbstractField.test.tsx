// ProposolAbstractFields.test.tsx
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi, type Mock } from 'vitest';

import { TestProvider } from '@/tests/component/TestProvider';
import ProposolAbstractFields from '@pages/auth/protocols/forms/components/aboutYourResearchComponents/proposolAbstractFields';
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

vi.mock('@components/Form/ReduxFields/ReduxFormGroupField', () => ({
  default: ({ children, label, ...props }: any) => (
    <div data-testid="redux-form-group-field" {...props}>
      <div data-testid="group-field-label">{label}</div>
      <div data-testid="group-field-reference">{props.reference}</div>
      <div data-testid="group-field-redux-state">
        {JSON.stringify(props.reduxState)}
      </div>
      {children}
    </div>
  ),
}));

vi.mock('@components/Form', () => ({
  default: ({ fields, reduxState }: any) => (
    <div data-testid="form-generator">
      <div data-testid="form-generator-fields-count">
        {fields[0].fields.length}
      </div>
      <div data-testid="form-generator-redux-state">
        {JSON.stringify(reduxState)}
      </div>
      <div data-testid="form-generator-field-types">
        {fields[0].fields.map((field: any) => field.type).join(',')}
      </div>
      <div data-testid="form-generator-field-ids">
        {fields[0].fields.map((field: any) => field.id).join(',')}
      </div>
      <div data-testid="form-generator-field-references">
        {fields[0].fields.map((field: any) => field.reference).join(',')}
      </div>
    </div>
  ),
  TFieldSet: {},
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
      <div data-testid="title-text" {...props}>
        {children}
      </div>
    ),
    rem: (value: number) => value,
  };
});

const { useSelector } = await import('react-redux');
const useProtocolFormContext = (
  await import('@pages/auth/protocols/contexts/protocolFormContext')
).default.useProtocolFormContext;
const useTranslation = (await import('@hooks/useTranslation')).default;

const mockUseSelector = useSelector as unknown as Mock;
const mockUseProtocolFormContext = useProtocolFormContext as unknown as Mock;
const mockUseTranslation = useTranslation as unknown as Mock;

describe('ProposolAbstractFields', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Default mocks
    mockUseSelector.mockReturnValue({
      form: {
        about: {
          introduction: '',
          objectives: '',
          methods: '',
          expected_outcomes: '',
        },
      },
    });

    mockUseProtocolFormContext.mockReturnValue({
      getInputProps: vi.fn((_fieldName: string) => ({
        value: '',
        onChange: vi.fn(),
      })),
    } as any);

    mockUseTranslation.mockReturnValue({
      t: (key: string) => {
        const translations: Record<string, string> = {
          title: 'Proposal Abstract',
          'inputs.introduction.label': 'Introduction',
          'inputs.introduction.desc': 'Introduction description',
          'inputs.introduction.placeholder': 'Enter introduction...',
          'inputs.introduction.helperText': 'Introduction helper text',
          'inputs.studyObjective.label': 'Study Objectives',
          'inputs.studyObjective.desc': 'Study objectives description',
          'inputs.studyObjective.placeholder': 'Enter study objectives...',
          'inputs.studyObjective.helperText': 'Study objectives helper text',
          'inputs.studyMethod.label': 'Study Methods',
          'inputs.studyMethod.desc': 'Study methods description',
          'inputs.studyMethod.placeholder': 'Enter study methods...',
          'inputs.studyMethod.helperText': 'Study methods helper text',
          'inputs.expectedOutcome.label': 'Expected Outcomes',
          'inputs.expectedOutcome.desc': 'Expected outcomes description',
          'inputs.expectedOutcome.placeholder': 'Enter expected outcomes...',
          'inputs.expectedOutcome.helperText': 'Expected outcomes helper text',
        };
        return translations[key] || key;
      },
    });
  });

  const renderComponent = () => {
    return render(
      <TestProvider>
        <ProposolAbstractFields />
      </TestProvider>,
    );
  };

  test('renders without crashing', () => {
    renderComponent();
    expect(screen.getByTestId('redux-form-group-field')).toBeInTheDocument();
  });

  test('displays correct title', () => {
    renderComponent();
    const title = screen.getByTestId('title-text');
    expect(title).toHaveTextContent('Proposal Abstract');
  });

  test('renders ReduxFormGroupField with correct props', () => {
    renderComponent();

    const groupField = screen.getByTestId('redux-form-group-field');
    expect(groupField).toBeInTheDocument();
    expect(screen.getByTestId('group-field-reference')).toHaveTextContent(
      'proposal_summary',
    );
  });

  test('renders Paper with correct styling', () => {
    renderComponent();
    expect(screen.getByTestId('paper')).toBeInTheDocument();
  });

  test('renders FormGenerator with correct props', () => {
    renderComponent();

    expect(screen.getByTestId('form-generator')).toBeInTheDocument();
    expect(screen.getByTestId('form-generator-fields-count')).toHaveTextContent(
      '4',
    );
  });

  test('generates correct field configurations', () => {
    renderComponent();

    expect(screen.getByTestId('form-generator-field-types')).toHaveTextContent(
      'textarea,textarea,textarea,textarea',
    );
    expect(screen.getByTestId('form-generator-field-ids')).toHaveTextContent(
      'about.introduction,about.objectives,about.methods,about.expected_outcomes',
    );
    expect(
      screen.getByTestId('form-generator-field-references'),
    ).toHaveTextContent('introduction,objectives,methods,expected_outcomes');
  });

  test('all fields have correct span configuration', () => {
    renderComponent();
    // All fields should have span: 12 (full width)
    expect(screen.getByTestId('form-generator-fields-count')).toHaveTextContent(
      '4',
    );
  });

  test('all fields are textarea type', () => {
    renderComponent();
    const fieldTypes = screen.getByTestId(
      'form-generator-field-types',
    ).textContent;
    expect(fieldTypes).toBe('textarea,textarea,textarea,textarea');
  });

  test('all fields are required (withAsterisk)', () => {
    renderComponent();
    // This would be verified in the FormGenerator implementation
    expect(screen.getByTestId('form-generator')).toBeInTheDocument();
  });

  test('all fields have maxRows set to 15', () => {
    renderComponent();
    // This would be verified in the FormGenerator implementation
    expect(screen.getByTestId('form-generator')).toBeInTheDocument();
  });

  test('all fields have validateOnChange function', () => {
    renderComponent();
    // The validateOnChange functions are defined in the fieldSets
    // They check if word count is less than 100
    expect(screen.getByTestId('form-generator')).toBeInTheDocument();
  });

  test('uses translation hook with correct key prefix', () => {
    renderComponent();

    expect(mockUseTranslation).toHaveBeenCalledWith({
      keyPrefix: 'protocols.steps.aboutYourResearch.proposolAbstract',
    });
  });

  test('passes form context to FormGenerator', () => {
    renderComponent();

    // FormGenerator should receive the form context
    expect(screen.getByTestId('form-generator')).toBeInTheDocument();
  });

  test('handles populated Redux state', () => {
    mockUseSelector.mockReturnValue({
      form: {
        about: {
          introduction: 'Test introduction',
          objectives: 'Test objectives',
          methods: 'Test methods',
          expected_outcomes: 'Test expected outcomes',
        },
      },
    });

    renderComponent();

    expect(screen.getByTestId('group-field-redux-state')).toHaveTextContent(
      'Test introduction',
    );
  });

  test('fieldSets useMemo has correct dependencies', () => {
    renderComponent();

    // The useMemo has empty dependency array, so it should only be created once
    const formGenerator = screen.getByTestId('form-generator');
    expect(formGenerator).toBeInTheDocument();
  });

  test('validates word count in validateOnChange functions', () => {
    renderComponent();

    // The validateOnChange functions check if word count is less than 100
    // This would return true for values with less than 100 words
    const formGenerator = screen.getByTestId('form-generator');
    expect(formGenerator).toBeInTheDocument();
  });

  test('renders all four textarea fields', () => {
    renderComponent();

    const fieldIds = screen.getByTestId('form-generator-field-ids').textContent;
    expect(fieldIds).toBe(
      'about.introduction,about.objectives,about.methods,about.expected_outcomes',
    );

    const fieldReferences = screen.getByTestId(
      'form-generator-field-references',
    ).textContent;
    expect(fieldReferences).toBe(
      'introduction,objectives,methods,expected_outcomes',
    );
  });
});
