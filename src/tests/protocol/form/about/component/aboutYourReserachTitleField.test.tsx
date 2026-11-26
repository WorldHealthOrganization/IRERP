// AboutYourResearchTitleFields.test.tsx
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi, type Mock } from 'vitest';

import { TestProvider } from '@/tests/component/TestProvider';
import AboutYourResearchTitleFields from '@pages/auth/protocols/forms/components/aboutYourResearchComponents/aboutYourResearchTitleFields';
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

vi.mock('@components/Form/ReduxFormField', () => ({
  default: (props: any) => (
    <div data-testid={`redux-form-field-${props.id}`}>
      <div data-testid={`field-label-${props.id}`}>{props.label}</div>
      <div data-testid={`field-placeholder-${props.id}`}>
        {props.placeholder}
      </div>
      <div data-testid={`field-helper-text-${props.id}`}>
        {props.helperText}
      </div>
      <div data-testid={`field-description-${props.id}`}>
        {props.description}
      </div>
      <div data-testid={`field-id-${props.id}`}>{props.id}</div>
      <div data-testid={`field-reference-${props.id}`}>{props.reference}</div>
      <div data-testid={`field-type-${props.id}`}>{props.type}</div>
      <div data-testid={`field-with-asterisk-${props.id}`}>
        {props.withAsterisk?.toString()}
      </div>
      <div data-testid={`field-key-${props.id}`}>{props.key}</div>
      <div data-testid={`field-redux-state-${props.id}`}>
        {JSON.stringify(props.reduxState)}
      </div>
    </div>
  ),
}));

// FIXED: Include all Mantine exports
vi.mock('@mantine/core', async () => {
  const actual =
    await vi.importActual<typeof import('@mantine/core')>('@mantine/core');
  return {
    ...actual,
    Stack: ({ children, ...props }: any) => (
      <div data-testid={`stack-${props.mb ? 'outer' : 'inner'}`} {...props}>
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

describe('AboutYourResearchTitleFields', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Default mocks
    mockUseSelector.mockReturnValue({
      form: {
        about: {
          scientific_title: '',
          public_title: '',
        },
      },
    });

    mockUseProtocolFormContext.mockReturnValue({
      getInputProps: vi.fn((_fieldName: string) => ({
        value: '',
        onChange: vi.fn(),
      })),
      key: vi.fn((fieldName: string) => `key-${fieldName}`),
    } as any);

    mockUseTranslation.mockReturnValue({
      t: (key: string) => {
        const translations: Record<string, string> = {
          'scientificTitle.label': 'Scientific Title',
          'scientificTitle.placeholder': 'Enter scientific title...',
          'scientificTitle.helperText': 'Provide a technical title',
          'scientificTitle.description': 'Scientific description',
          'publicTitle.label': 'Public Title',
          'publicTitle.placeholder': 'Enter public title...',
          'publicTitle.helperText': 'Provide a public-friendly title',
          'publicTitle.description': 'Public description',
        };
        return translations[key] || key;
      },
    });
  });

  const renderComponent = () => {
    return render(
      <TestProvider>
        <AboutYourResearchTitleFields />
      </TestProvider>,
    );
  };

  test('renders without crashing', () => {
    renderComponent();
    expect(
      screen.getByTestId('redux-form-field-about.scientific_title'),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId('redux-form-field-about.public_title'),
    ).toBeInTheDocument();
  });

  test('renders both scientific title and public title fields', () => {
    renderComponent();

    const scientificField = screen.getByTestId(
      'redux-form-field-about.scientific_title',
    );
    const publicField = screen.getByTestId(
      'redux-form-field-about.public_title',
    );

    expect(scientificField).toBeInTheDocument();
    expect(publicField).toBeInTheDocument();
  });

  test('displays correct labels for both fields', () => {
    renderComponent();

    expect(
      screen.getByTestId('field-label-about.scientific_title'),
    ).toHaveTextContent('Scientific Title');
    expect(
      screen.getByTestId('field-label-about.public_title'),
    ).toHaveTextContent('Public Title');
  });

  test('displays correct placeholders for both fields', () => {
    renderComponent();

    expect(
      screen.getByTestId('field-placeholder-about.scientific_title'),
    ).toHaveTextContent('Enter scientific title...');
    expect(
      screen.getByTestId('field-placeholder-about.public_title'),
    ).toHaveTextContent('Enter public title...');
  });

  test('displays correct helper texts for both fields', () => {
    renderComponent();

    expect(
      screen.getByTestId('field-helper-text-about.scientific_title'),
    ).toHaveTextContent('Provide a technical title');
    expect(
      screen.getByTestId('field-helper-text-about.public_title'),
    ).toHaveTextContent('Provide a public-friendly title');
  });

  test('displays correct descriptions for both fields', () => {
    renderComponent();

    expect(
      screen.getByTestId('field-description-about.scientific_title'),
    ).toHaveTextContent('Scientific description');
    expect(
      screen.getByTestId('field-description-about.public_title'),
    ).toHaveTextContent('Public description');
  });

  test('has correct field IDs', () => {
    renderComponent();

    expect(
      screen.getByTestId('field-id-about.scientific_title'),
    ).toHaveTextContent('about.scientific_title');
    expect(screen.getByTestId('field-id-about.public_title')).toHaveTextContent(
      'about.public_title',
    );
  });

  test('has correct field references', () => {
    renderComponent();

    expect(
      screen.getByTestId('field-reference-about.scientific_title'),
    ).toHaveTextContent('scientific_title');
    expect(
      screen.getByTestId('field-reference-about.public_title'),
    ).toHaveTextContent('public_title');
  });

  test('has correct field types as text', () => {
    renderComponent();

    expect(
      screen.getByTestId('field-type-about.scientific_title'),
    ).toHaveTextContent('text');
    expect(
      screen.getByTestId('field-type-about.public_title'),
    ).toHaveTextContent('text');
  });

  test('shows asterisk for both required fields', () => {
    renderComponent();

    expect(
      screen.getByTestId('field-with-asterisk-about.scientific_title'),
    ).toHaveTextContent('true');
    expect(
      screen.getByTestId('field-with-asterisk-about.public_title'),
    ).toHaveTextContent('true');
  });

  test('calls form.getInputProps for both fields', () => {
    renderComponent();

    expect(mockUseProtocolFormContext().getInputProps).toHaveBeenCalledWith(
      'about.scientific_title',
    );
    expect(mockUseProtocolFormContext().getInputProps).toHaveBeenCalledWith(
      'about.public_title',
    );
  });

  test('calls form.key for both fields', () => {
    renderComponent();

    expect(mockUseProtocolFormContext().key).toHaveBeenCalledWith(
      'about.scientific_title',
    );
    expect(mockUseProtocolFormContext().key).toHaveBeenCalledWith(
      'about.public_title',
    );
  });

  test('uses translation hook with correct key prefix', () => {
    renderComponent();

    expect(mockUseTranslation).toHaveBeenCalledWith({
      keyPrefix: 'protocols.steps.aboutYourResearch.inputs',
    });
  });

  test('uses Redux state correctly', () => {
    renderComponent();

    expect(mockUseSelector).toHaveBeenCalled();
  });

  test('renders with correct Stack layout', () => {
    renderComponent();

    const outerStack = screen.getByTestId('stack-outer');
    const innerStacks = screen.getAllByTestId('stack-inner');

    expect(outerStack).toBeInTheDocument();
    expect(innerStacks).toHaveLength(2);
  });
});
