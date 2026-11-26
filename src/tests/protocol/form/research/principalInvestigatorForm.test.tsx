// PrincipalInvestigatorForm.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import PrincipalInvestigatorForm from '@pages/auth/protocols/forms/components/researchTeamsComponents/principalInvestigatorForm';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, test, vi, type Mock } from 'vitest';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});
// Mock all the dependencies - these are like "fake versions" of real components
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
    t: (key: string) => key, // Fake translation that just returns the key
  }),
}));

vi.mock('@pages/auth/protocols/hooks/useNationalityCheck', () => ({
  default: vi.fn(),
}));

vi.mock('@pages/auth/protocols/hooks/useProtocolRole', () => ({
  default: vi.fn(),
}));

vi.mock('@components/userSearch/UserSearchContext', () => ({
  useUserSearch: vi.fn(),
}));

// Mock child components with simple test versions
vi.mock('@/components/UserProfile', () => ({
  default: ({ user }: any) => (
    <div data-testid="user-profile">User Profile: {user}</div>
  ),
}));

vi.mock(
  '@pages/auth/protocols/forms/components/ethicsAndRiskAssesmentComponent/conflictOfInterest',
  () => ({
    ConflictOfInterest: ({ fieldKey }: any) => (
      <div data-testid="conflict-of-interest">
        Conflict of Interest: {fieldKey}
      </div>
    ),
  }),
);

vi.mock(
  '@pages/auth/protocols/forms/components/researchTeamsComponents/components/RemoveMemberButton',
  () => ({
    default: ({ handleRemove }: any) => (
      <button data-testid="remove-member-button" onClick={handleRemove}>
        Remove Member
      </button>
    ),
  }),
);

// FIXED: Correct the mock path for ResearchTeamFields
vi.mock(
  '@pages/auth/protocols/forms/components/researchTeamsComponents/components/researchTeamFields',
  () => ({
    default: ({ formPrefix }: any) => (
      <div data-testid="research-team-fields">
        Research Team Fields: {formPrefix}
      </div>
    ),
  }),
);

vi.mock('@components/Form/ReduxFields/ReduxFormGroupField', () => ({
  default: ({ children, label, reference }: any) => (
    <div data-testid="redux-form-group">
      <div data-testid="group-reference">{reference}</div>
      <div data-testid="group-label">{label?.props?.children}</div>
      {children}
    </div>
  ),
}));

// FIXED: Mock Mantine components that are used in the component
vi.mock('@mantine/core', async () => {
  const actual =
    await vi.importActual<typeof import('@mantine/core')>('@mantine/core');
  return {
    ...actual,
    ActionIcon: ({ children, onClick, ...props }: any) => (
      <button data-testid="action-icon" onClick={onClick} {...props}>
        {children}
      </button>
    ),
    Paper: ({ children, ...props }: any) => (
      <div data-testid="paper" {...props}>
        {children}
      </div>
    ),
    Stack: ({ children }: any) => <div data-testid="stack">{children}</div>,
    Text: ({ children, ...props }: any) => (
      <span data-testid="text" {...props}>
        {children}
      </span>
    ),
    rem: (value: number) => `${value}px`,
  };
});

vi.mock('@tabler/icons-react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tabler/icons-react')>()),
  IconX: () => <span data-testid="x-icon">×</span>,
}));

vi.mock('@/constants/protocols', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/constants/protocols')>()),
  RESEARCH_TEAM_MEMBER_ROLE: {
    PRINCIPAL_INVESTIGATOR: 'principal_investigator',
  },
}));

vi.mock('@utils/objectUtils', () => ({
  deepCopy: vi.fn((obj) => JSON.parse(JSON.stringify(obj))),
}));

vi.mock('@utils/valueExtractor', () => ({
  default: vi.fn((obj, path) => {
    // Simple path extraction: research_team.principal_investigator.0 -> obj.research_team.principal_investigator[0]
    const paths = path.split('.');
    let result = obj;
    for (const p of paths) {
      if (result && typeof result === 'object' && p in result) {
        result = result[p];
      } else {
        return undefined;
      }
    }
    return result;
  }),
}));

// Get the mocked functions
const { useSelector } = await import('react-redux');
const useProtocolFormContext = (
  await import('@pages/auth/protocols/contexts/protocolFormContext')
).default.useProtocolFormContext;
const useNationalityCheck = (
  await import('@pages/auth/protocols/hooks/useNationalityCheck')
).default;
const useProtocolRole = (
  await import('@pages/auth/protocols/hooks/useProtocolRole')
).default;
const { useUserSearch } =
  await import('@components/userSearch/UserSearchContext');

const mockUseSelector = useSelector as unknown as Mock;
const mockUseProtocolFormContext = useProtocolFormContext as unknown as Mock;
const mockUseNationalityCheck = useNationalityCheck as unknown as Mock;
const mockUseProtocolRole = useProtocolRole as unknown as Mock;
const mockUseUserSearch = useUserSearch as unknown as Mock;

describe('PrincipalInvestigatorForm', () => {
  // Create fake data for testing - FIXED: Added missing form methods
  const mockForm = {
    getValues: vi.fn(),
    setFieldValue: vi.fn(),
    replaceListItem: vi.fn(),
    removeListItem: vi.fn(),
    watch: vi.fn(),
    getInputProps: vi.fn((field) => ({ name: field })), // ADDED: This was missing!
    insertListItem: vi.fn(), // ADDED: Might be needed by child components
  };

  const mockResearchTeamState = {
    research_team: {
      principal_investigator: [],
    },
  };

  const mockRemoveSelectedUser = vi.fn();

  beforeEach(() => {
    // Reset all mocks before each test
    vi.clearAllMocks();

    // Set up default fake data
    mockUseSelector.mockReturnValue({
      form: mockResearchTeamState,
    });

    mockUseProtocolFormContext.mockReturnValue(mockForm as any);

    mockUseNationalityCheck.mockReturnValue({
      shouldPiBeNational: () => false,
      isValueNational: () => false,
    } as any);

    mockUseProtocolRole.mockReturnValue({
      isStudentResearch: vi.fn().mockReturnValue(false),
    });

    mockUseUserSearch.mockReturnValue({
      removeSelectedUser: mockRemoveSelectedUser,
    } as any);

    // Default form has no PI data
    mockForm.getValues.mockReturnValue({
      research_team: {
        principal_investigator: [],
      },
    });
  });
  // Helper function to render the component with specific data
  const renderComponent = (piData: any[] = []) => {
    mockForm.getValues.mockReturnValue({
      research_team: {
        principal_investigator: piData,
      },
    });

    return render(
      <TestProvider>
        <MemoryRouter>
          <PrincipalInvestigatorForm />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders the main form structure', () => {
    renderComponent();

    expect(screen.getByTestId('redux-form-group')).toBeInTheDocument();
    expect(screen.getByTestId('group-reference')).toHaveTextContent(
      'principal_investigator',
    );
  });

  test('renders one form per principal investigator in the list', () => {
    renderComponent([{ email: '' }, { email: '' }]);

    const researchFields = screen.getAllByTestId('research-team-fields');
    expect(researchFields).toHaveLength(2);
    expect(researchFields[0]).toHaveTextContent(
      'research_team.principal_investigator.0',
    );
    expect(researchFields[1]).toHaveTextContent(
      'research_team.principal_investigator.1',
    );
  });

  test('shows user profile when PI is a system user with email', () => {
    renderComponent([{ is_user: true, email: 'pi@example.com', profile: 123 }]);

    expect(screen.getByTestId('user-profile')).toHaveTextContent(
      'User Profile: 123',
    );
  });

  test('does not show user profile when PI is not a system user', () => {
    renderComponent([{ is_user: false, email: 'pi@example.com' }]);

    expect(screen.queryByTestId('user-profile')).not.toBeInTheDocument();
  });

  test('shows the national-PI description when a national PI is required', () => {
    mockUseNationalityCheck.mockReturnValue({
      shouldPiBeNational: () => true,
    } as any);

    renderComponent();

    expect(
      screen.getByText('descriptionWhenNationalPiRequired'),
    ).toBeInTheDocument();
  });

  test('adds another PI when the add button is clicked', () => {
    renderComponent([{ email: '' }]);

    fireEvent.click(screen.getByText('Add Another Principal Investigator'));

    expect(mockForm.insertListItem).toHaveBeenCalledWith(
      'research_team.principal_investigator',
      expect.any(Object),
      1,
    );
  });

  test('disables the add button once there are two PIs', () => {
    renderComponent([{ email: '' }, { email: '' }]);

    expect(
      screen.getByText('Add Another Principal Investigator').closest('button'),
    ).toBeDisabled();
  });

  test('removing the second PI removes it from the list', () => {
    renderComponent([{ email: '' }, { email: '' }]);

    fireEvent.click(screen.getAllByTestId('remove-member-button')[1]);

    expect(mockForm.removeListItem).toHaveBeenCalledWith(
      'research_team.principal_investigator',
      1,
    );
  });

  test('removing the first PI resets it instead of removing it', () => {
    renderComponent([{ email: '' }]);

    fireEvent.click(screen.getByTestId('remove-member-button'));

    expect(mockForm.replaceListItem).toHaveBeenCalledWith(
      'research_team.principal_investigator',
      0,
      expect.any(Object),
    );
    expect(mockForm.setFieldValue).toHaveBeenCalledWith(
      'research_team.principal_investigator.0.nationality',
      null,
    );
  });

  test('handles undefined PI data gracefully', () => {
    mockForm.getValues.mockReturnValue({
      research_team: {
        principal_investigator: undefined,
      },
    });

    expect(() =>
      render(
        <TestProvider>
          <MemoryRouter>
            <PrincipalInvestigatorForm />
          </MemoryRouter>
        </TestProvider>,
      ),
    ).not.toThrow();
  });
});
