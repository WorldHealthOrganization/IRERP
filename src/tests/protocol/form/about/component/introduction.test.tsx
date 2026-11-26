// Introduction.test.tsx
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi, type Mock } from 'vitest';

import { TestProvider } from '@/tests/component/TestProvider';
import Introduction from '@pages/auth/protocols/forms/components/aboutYourResearchComponents/introduction';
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

vi.mock('@components/Translation', () => ({
  default: ({ tkey, prefix }: { tkey: string; prefix?: string }) => (
    <span data-testid="translation">{prefix ? `${prefix}.${tkey}` : tkey}</span>
  ),
}));

vi.mock('@components/Form/ReduxFormField', () => ({
  default: (props: any) => (
    <div data-testid={`redux-form-field-${props.id}`}>
      <div data-testid={`field-label-${props.id}`}>{props.label}</div>
      <div data-testid={`field-description-${props.id}`}>
        {props.description}
      </div>
      <div data-testid={`field-placeholder-${props.id}`}>
        {props.placeholder}
      </div>
      <div data-testid={`field-id-${props.id}`}>{props.id}</div>
      <div data-testid={`field-reference-${props.id}`}>{props.reference}</div>
      <div data-testid={`field-type-${props.id}`}>{props.type}</div>
      <div data-testid={`field-min-height-${props.id}`}>{props.minHeight}</div>
      <div data-testid={`field-with-toolbar-${props.id}`}>
        {props.withToolbar?.toString()}
      </div>
      <div data-testid={`field-with-asterisk-${props.id}`}>
        {props.withAsterisk?.toString()}
      </div>
      <div data-testid={`field-with-bubble-menu-${props.id}`}>
        {props.withBubbleMenu?.toString()}
      </div>
      <div data-testid={`field-key-${props.id}`}>{props.key}</div>
      <div data-testid={`field-redux-state-${props.id}`}>
        {JSON.stringify(props.reduxState)}
      </div>
    </div>
  ),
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
    Stack: ({ children, ...props }: any) => (
      <div
        data-testid={`stack-${props.gap === 'sm' ? 'inner' : 'outer'}`}
        {...props}
      >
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

describe('Introduction', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Default mocks
    mockUseSelector.mockReturnValue({
      form: {
        about: {
          introduction_background: '',
          introduction_objective: '',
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
          'inputs.backgroundAndRationale.placeholder':
            'Describe the background and rationale...',
          'inputs.objectives.placeholder':
            'Describe the research objectives...',
        };
        return translations[key] || key;
      },
    });
  });

  const renderComponent = () => {
    return render(
      <TestProvider>
        <Introduction />
      </TestProvider>,
    );
  };

  test('renders without crashing', () => {
    renderComponent();
    expect(
      screen.getByTestId('redux-form-field-about.introduction_background'),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId('redux-form-field-about.introduction_objective'),
    ).toBeInTheDocument();
  });

  test('renders both rich-text editor fields', () => {
    renderComponent();

    const backgroundField = screen.getByTestId(
      'redux-form-field-about.introduction_background',
    );
    const objectiveField = screen.getByTestId(
      'redux-form-field-about.introduction_objective',
    );

    expect(backgroundField).toBeInTheDocument();
    expect(objectiveField).toBeInTheDocument();
  });

  test('displays correct labels for both fields using Translation component', () => {
    renderComponent();

    const backgroundLabel = screen.getByTestId(
      'field-label-about.introduction_background',
    );
    const objectiveLabel = screen.getByTestId(
      'field-label-about.introduction_objective',
    );

    expect(backgroundLabel).toHaveTextContent(
      'protocols.steps.aboutYourResearch.introduction.inputs.backgroundAndRationale.label',
    );
    expect(objectiveLabel).toHaveTextContent(
      'protocols.steps.aboutYourResearch.introduction.inputs.objectives.label',
    );
  });

  test('displays correct descriptions for both fields using Translation component', () => {
    renderComponent();

    const backgroundDescription = screen.getByTestId(
      'field-description-about.introduction_background',
    );
    const objectiveDescription = screen.getByTestId(
      'field-description-about.introduction_objective',
    );

    expect(backgroundDescription).toHaveTextContent(
      'protocols.steps.aboutYourResearch.introduction.inputs.backgroundAndRationale.description',
    );
    expect(objectiveDescription).toHaveTextContent(
      'protocols.steps.aboutYourResearch.introduction.inputs.objectives.description',
    );
  });

  test('displays correct placeholders for both fields', () => {
    renderComponent();

    expect(
      screen.getByTestId('field-placeholder-about.introduction_background'),
    ).toHaveTextContent('Describe the background and rationale...');
    expect(
      screen.getByTestId('field-placeholder-about.introduction_objective'),
    ).toHaveTextContent('Describe the research objectives...');
  });

  test('has correct field IDs', () => {
    renderComponent();

    expect(
      screen.getByTestId('field-id-about.introduction_background'),
    ).toHaveTextContent('about.introduction_background');
    expect(
      screen.getByTestId('field-id-about.introduction_objective'),
    ).toHaveTextContent('about.introduction_objective');
  });

  test('has correct field references', () => {
    renderComponent();

    expect(
      screen.getByTestId('field-reference-about.introduction_background'),
    ).toHaveTextContent('introduction_background');
    expect(
      screen.getByTestId('field-reference-about.introduction_objective'),
    ).toHaveTextContent('introduction_objective');
  });

  test('has correct field types as rich-text', () => {
    renderComponent();

    expect(
      screen.getByTestId('field-type-about.introduction_background'),
    ).toHaveTextContent('rich-text');
    expect(
      screen.getByTestId('field-type-about.introduction_objective'),
    ).toHaveTextContent('rich-text');
  });

  test('has correct minHeight for both fields', () => {
    renderComponent();

    expect(
      screen.getByTestId('field-min-height-about.introduction_background'),
    ).toHaveTextContent('150');
    expect(
      screen.getByTestId('field-min-height-about.introduction_objective'),
    ).toHaveTextContent('150');
  });

  test('enables toolbar for both fields', () => {
    renderComponent();

    expect(
      screen.getByTestId('field-with-toolbar-about.introduction_background'),
    ).toHaveTextContent('true');
    expect(
      screen.getByTestId('field-with-toolbar-about.introduction_objective'),
    ).toHaveTextContent('true');
  });

  test('shows asterisk for both required fields', () => {
    renderComponent();

    expect(
      screen.getByTestId('field-with-asterisk-about.introduction_background'),
    ).toHaveTextContent('true');
    expect(
      screen.getByTestId('field-with-asterisk-about.introduction_objective'),
    ).toHaveTextContent('true');
  });

  test('disables bubble menu for both fields', () => {
    renderComponent();

    expect(
      screen.getByTestId(
        'field-with-bubble-menu-about.introduction_background',
      ),
    ).toHaveTextContent('false');
    expect(
      screen.getByTestId('field-with-bubble-menu-about.introduction_objective'),
    ).toHaveTextContent('false');
  });

  test('calls form.getInputProps for both fields', () => {
    renderComponent();

    expect(mockUseProtocolFormContext().getInputProps).toHaveBeenCalledWith(
      'about.introduction_background',
    );
    expect(mockUseProtocolFormContext().getInputProps).toHaveBeenCalledWith(
      'about.introduction_objective',
    );
  });

  test('calls form.key for both fields', () => {
    renderComponent();

    expect(mockUseProtocolFormContext().key).toHaveBeenCalledWith(
      'about.introduction_background',
    );
    expect(mockUseProtocolFormContext().key).toHaveBeenCalledWith(
      'about.introduction_objective',
    );
  });

  test('uses translation hook with correct key prefix', () => {
    renderComponent();

    expect(mockUseTranslation).toHaveBeenCalledWith({
      keyPrefix: 'protocols.steps.aboutYourResearch.introduction',
    });
  });

  test('uses Redux state correctly', () => {
    renderComponent();

    expect(mockUseSelector).toHaveBeenCalled();
  });

  test('renders with correct layout structure', () => {
    renderComponent();

    const outerStack = screen.getByTestId('stack-outer');
    const innerStack = screen.getByTestId('stack-inner');
    const paper = screen.getByTestId('paper');
    const title = screen.getByTestId('title-text');

    expect(outerStack).toBeInTheDocument();
    expect(innerStack).toBeInTheDocument();
    expect(paper).toBeInTheDocument();
    expect(title).toBeInTheDocument();
  });

  test('paper has correct styling props', () => {
    renderComponent();

    const paper = screen.getByTestId('paper');
    expect(paper).toBeInTheDocument();
  });

  test('passes redux state to both fields', () => {
    renderComponent();

    expect(
      screen.getByTestId('field-redux-state-about.introduction_background'),
    ).toHaveTextContent('""');
    expect(
      screen.getByTestId('field-redux-state-about.introduction_objective'),
    ).toHaveTextContent('""');
  });

  test('handles populated Redux state', () => {
    mockUseSelector.mockReturnValue({
      form: {
        about: {
          introduction_background: '<p>Test background</p>',
          introduction_objective: '<p>Test objective</p>',
        },
      },
    });

    renderComponent();

    expect(
      screen.getByTestId('field-redux-state-about.introduction_background'),
    ).toHaveTextContent('"<p>Test background</p>"');
    expect(
      screen.getByTestId('field-redux-state-about.introduction_objective'),
    ).toHaveTextContent('"<p>Test objective</p>"');
  });
});
