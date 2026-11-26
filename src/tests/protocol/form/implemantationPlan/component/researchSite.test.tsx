// ResearchSites.test.tsx
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';

// --- Mocks ---
const mockGetValues = vi.fn();

// Mock Redux selector
vi.mock('react-redux', () => ({
  __esModule: true,
  useSelector: vi.fn(() => ({ form: { implementation_plan: {} } })),
}));

// Mock Translation
vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

// Mock ReduxFormGroupField
vi.mock('@components/Form/ReduxFields/ReduxFormGroupField', () => ({
  __esModule: true,
  default: (props: any) => (
    <div data-testid="redux-form-group-field">
      {props.label}
      {props.children}
    </div>
  ),
}));

// Mock Mantine components (optional, only if needed)
vi.mock('@mantine/core', async () => {
  const actual =
    await vi.importActual<typeof import('@mantine/core')>('@mantine/core');
  return {
    ...actual,
    Stack: ({ children }: any) => <div data-testid="stack">{children}</div>,
    Paper: ({ children }: any) => <div data-testid="paper">{children}</div>,
    Divider: () => <div data-testid="divider" />,
    Text: ({ children }: any) => <div data-testid="text">{children}</div>,
  };
});

// Mock protocolFormContext
vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  __esModule: true,
  default: {
    useProtocolFormContext: () => ({
      getValues: mockGetValues,
    }),
  },
}));

// Mock child components
vi.mock(
  '@pages/auth/protocols/forms/components/implementationPlanComponents/multisiteFields',
  () => ({
    __esModule: true,
    default: () => <div data-testid="multisite-fields" />,
  }),
);
vi.mock(
  '@pages/auth/protocols/forms/components/implementationPlanComponents/nationwideField',
  () => ({
    __esModule: true,
    default: () => <div data-testid="nationwide-field" />,
  }),
);
// Import component AFTER mocks
import ResearchSites from '@pages/auth/protocols/forms/components/implementationPlanComponents/researchSites';

describe('ResearchSites component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders label and group field', () => {
    mockGetValues.mockReturnValue({
      implementation_plan: { is_multi_country_research: 'yes' },
    });
    render(<ResearchSites />);
    expect(screen.getByTestId('redux-form-group-field')).toBeInTheDocument();
    expect(
      screen.getByText(
        'protocols.steps.implementationPlan.researchSites.title',
      ),
    ).toBeInTheDocument();
  });

  it('always renders NationwideField and Divider', () => {
    mockGetValues.mockReturnValue({ implementation_plan: {} });
    render(<ResearchSites />);
    expect(screen.getByTestId('nationwide-field')).toBeInTheDocument();
    expect(screen.getByTestId('divider')).toBeInTheDocument();
  });

  it('renders MultisiteFields when research runs through research institutions', () => {
    mockGetValues.mockReturnValue({
      implementation_plan: {
        research_implementation_type: 'through_research_institutions',
      },
    });
    render(<ResearchSites />);
    expect(screen.getByTestId('multisite-fields')).toBeInTheDocument();
  });

  it('renders MultisiteFields when research takes place in a hospital', () => {
    mockGetValues.mockReturnValue({
      implementation_plan: { research_implementation_place: 'hospital' },
    });
    render(<ResearchSites />);
    expect(screen.getByTestId('multisite-fields')).toBeInTheDocument();
  });

  it('does not render MultisiteFields otherwise', () => {
    mockGetValues.mockReturnValue({ implementation_plan: {} });
    render(<ResearchSites />);
    expect(screen.queryByTestId('multisite-fields')).not.toBeInTheDocument();
  });
});
