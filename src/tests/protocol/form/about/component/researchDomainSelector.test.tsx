// ResearchDomainSelector.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import ResearchDomainSelector from '@pages/auth/protocols/forms/components/aboutYourResearchComponents/researchDomainSelector';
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

vi.mock('@hooks/useTranslation', () => ({
  default: () => ({
    t: (key: string) =>
      ({
        'keywords.label': 'Keywords',
        'keywords.desc': 'Add keywords',
        'keywords.placeholder': 'Enter keywords...',
        'keywords.helperText': 'Press enter to add',
      })[key] || key,
  }),
}));

vi.mock('@components/Form/ReduxFormField', () => ({
  default: (props: any) => (
    <div data-testid="keywords-field">{props.label}</div>
  ),
}));

// Mock ONLY the child components, NOT the component being tested
vi.mock(
  '@pages/auth/protocols/forms/components/aboutYourResearchComponents/HealthConditionsField',
  () => ({
    default: () => <div data-testid="health-conditions">Health Conditions</div>,
  }),
);

vi.mock(
  '@pages/auth/protocols/forms/components/aboutYourResearchComponents/ProcedureCodingField',
  () => ({
    default: () => <div data-testid="procedure-coding">Procedure Coding</div>,
  }),
);

vi.mock(
  '@pages/auth/protocols/forms/components/aboutYourResearchComponents/ResearchAreaField',
  () => ({
    default: () => <div data-testid="research-area">Research Area</div>,
  }),
);

vi.mock(
  '@pages/auth/protocols/forms/components/aboutYourResearchComponents/ResearchDomainField',
  () => ({
    default: () => <div data-testid="research-domain">Research Domain</div>,
  }),
);

vi.mock('@mantine/core', async () => {
  const actual =
    await vi.importActual<typeof import('@mantine/core')>('@mantine/core');
  return {
    ...actual,
    Stack: ({ children }: any) => <div data-testid="stack">{children}</div>,
    rem: (v: number) => v,
  };
});

const { useSelector } = await import('react-redux');
const useProtocolFormContext = (
  await import('@pages/auth/protocols/contexts/protocolFormContext')
).default.useProtocolFormContext;

const mockUseSelector = useSelector as unknown as Mock;
const mockUseProtocolFormContext = useProtocolFormContext as unknown as Mock;

describe('ResearchDomainSelector', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseSelector.mockReturnValue({ form: { about: { keywords: [] } } });
    mockUseProtocolFormContext.mockReturnValue({
      getInputProps: vi.fn(() => ({ value: [], onChange: vi.fn() })),
      watch: vi.fn(),
      setFieldValue: vi.fn(),
      key: vi.fn(),
    } as any);
  });

  const renderComponent = () =>
    render(
      <TestProvider>
        <ResearchDomainSelector />
      </TestProvider>,
    );

  test('renders all components', () => {
    renderComponent();
    expect(screen.getByTestId('research-domain')).toBeInTheDocument();
    expect(screen.getByTestId('research-area')).toBeInTheDocument();
    expect(screen.getByTestId('health-conditions')).toBeInTheDocument();
    expect(screen.getByTestId('procedure-coding')).toBeInTheDocument();
    expect(screen.getByTestId('keywords-field')).toBeInTheDocument();
  });

  test('keywords field has correct label', () => {
    renderComponent();
    expect(screen.getByTestId('keywords-field')).toHaveTextContent('Keywords');
  });
});
