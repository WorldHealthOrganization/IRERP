import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';

// prepare spies / mocks (must be declared BEFORE vi.mock)
const mockUseSelector = vi.fn();
const mockUseDispatch = vi.fn();
const mockUseProtocolFormContext = vi.fn();

// mock form instance returned by useProtocolFormContext
const mockForm = {
  getValues: vi.fn(),
} as any;

// Mock React Redux FIRST
vi.mock('react-redux', () => ({
  __esModule: true,
  useSelector: (...args: any[]) => mockUseSelector(...args),
  useDispatch: () => mockUseDispatch,
  Provider: ({ children }: any) => children,
}));

// Mock protocol context
vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  __esModule: true,
  default: {
    useProtocolFormContext: () => mockUseProtocolFormContext(),
  },
}));

// Mock translation component
vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

// Mock UserProfile
vi.mock('@components/UserProfile', () => ({
  __esModule: true,
  default: () => <div data-testid="user-profile">UserProfile</div>,
}));

// Mock ContactOptionSelector
vi.mock(
  '@pages/auth/protocols/forms/components/researchTeamsComponents/ContactOptionSelector',
  () => ({
    __esModule: true,
    default: () => (
      <div data-testid="contact-option">ContactOptionSelector</div>
    ),
  }),
);

// Mock SelectContact
vi.mock(
  '@pages/auth/protocols/forms/components/researchTeamsComponents/components/SelectContact',
  () => ({
    __esModule: true,
    default: ({ type }: any) => (
      <div data-testid="select-contact">{type} Contact</div>
    ),
  }),
);

// Mock ResearchTeamFields
vi.mock(
  '@pages/auth/protocols/forms/components/researchTeamsComponents',
  () => ({
    __esModule: true,
    default: () => <div data-testid="research-fields">ResearchTeamFields</div>,
  }),
);

// Mock useCommentForm to prevent stringUtils error
vi.mock('@/components/ViewComponents/hooks/useCommentForm', () => ({
  __esModule: true,
  default: () => ({
    submitComment: vi.fn(),
    isSubmitting: false,
  }),
}));

// Mock ReduxFieldBase to prevent form field errors
vi.mock('@components/Form/ReduxFields/ReduxFieldBase', () => ({
  __esModule: true,
  default: ({ children }: any) => (
    <div data-testid="redux-field-base">{children}</div>
  ),
}));

// Mock redux-form
vi.mock('redux-form', () => ({
  __esModule: true,
  Field: ({ children }: any) =>
    children({
      input: {
        value: '',
        onChange: vi.fn(),
        onBlur: vi.fn(),
        onFocus: vi.fn(),
      },
      meta: {
        error: null,
        touched: false,
        submitting: false,
      },
    }),
  reduxForm: () => (Component: any) => Component,
  formValueSelector: () => vi.fn(),
}));

// Mock stringUtils to prevent the specific error
vi.mock('@/utils/stringUtils', () => ({
  __esModule: true,
  kebabToSnakeCase: (str: string) => str.replace(/-/g, '_'),
  default: {
    sanitizeString: (str: string) =>
      str ? str.replace(/</g, '&lt;').replace(/>/g, '&gt;') : '',
    // Add other string utility functions as needed
  },
}));

// Mock constants
// Update the constants/protocols mock to include ROLES
vi.mock('@/constants/protocols', () => ({
  RESEARCH_TEAM_CONTACT_CHOICES: {
    USE_PI_DETAILS: 'use_pi',
    USE_CO_DETAILS: 'use_co_pi',
    ENTER_MANUALLY: 'enter_manual',
  },
  RESEARCH_TEAM_MEMBER_ROLE: {
    PUBLIC_CONTACT_PERSON: 'public_contact',
  },
  ROLES: {
    // Add the roles that are needed
    PRINCIPAL_INVESTIGATOR: 'principal_investigator',
    CO_INVESTIGATOR: 'co_investigator',
    PUBLIC_CONTACT_PERSON: 'public_contact_person',
    // Add other roles as needed
  },
  PROTOCOL_STATUS: {
    // Add common protocol statuses if needed
    DRAFT: 'draft',
    SUBMITTED: 'submitted',
    APPROVED: 'approved',
  },
}));

// Import components AFTER all mocks
import { TestProvider } from '@/tests/component/TestProvider';
import PublicContactPersonFields from '@pages/auth/protocols/forms/components/researchTeamsComponents/publicContactPersonFields';
import { MemoryRouter } from 'react-router-dom';

describe('PublicContactPersonFields', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Setup default mocks
    mockUseSelector.mockReturnValue({
      form: {
        research_team: {},
      },
    });

    mockUseDispatch.mockReturnValue(vi.fn());

    mockUseProtocolFormContext.mockReturnValue(mockForm);

    mockForm.getValues.mockReturnValue({
      research_team: {
        team_public_contact_person: '',
        public_contact_person: null,
      },
    });
  });

  function renderComponent() {
    render(
      <TestProvider>
        <MemoryRouter>
          <PublicContactPersonFields />
        </MemoryRouter>
      </TestProvider>,
    );
  }

  test('shows main form structure', () => {
    renderComponent();

    expect(screen.getByTestId('contact-option')).toBeInTheDocument();
    expect(
      screen.getByText(
        'protocols.steps.researchTeams.publicContactPerson.title',
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'protocols.steps.researchTeams.publicContactPerson.description',
      ),
    ).toBeInTheDocument();
  });

  test('shows PI contact when PI option chosen', () => {
    mockForm.getValues.mockReturnValue({
      research_team: {
        team_public_contact_person: 'use_pi',
        public_contact_person: null,
      },
    });

    renderComponent();

    expect(screen.getByTestId('select-contact')).toHaveTextContent(
      'pi Contact',
    );
  });

  test('shows Co-PI contact when Co-PI option chosen', () => {
    mockForm.getValues.mockReturnValue({
      research_team: {
        team_public_contact_person: 'use_co_pi',
        public_contact_person: null,
      },
    });

    renderComponent();

    expect(screen.getByTestId('select-contact')).toHaveTextContent(
      'co_pi Contact',
    );
  });

  test('only shows one contact method at a time', () => {
    mockForm.getValues.mockReturnValue({
      research_team: {
        team_public_contact_person: 'use_pi',
        public_contact_person: null,
      },
    });

    renderComponent();

    expect(screen.getByTestId('select-contact')).toBeInTheDocument();
    expect(screen.queryByTestId('research-fields')).not.toBeInTheDocument();
  });
});
