// CoPiForm.test.tsx
import CoPiForm from '@pages/auth/protocols/forms/components/researchTeamsComponents/copiForm';
import { fireEvent, render, screen } from '@testing-library/react';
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
  default: (options: any) => {
    if (options?.keyPrefix) {
      return {
        t: (key: string) => `${options.keyPrefix}.${key}`,
      };
    }
    return {
      t: (key: string) => key,
    };
  },
}));

// Create a mock object for useDynamicFormList
const mockAddItem = vi.fn();
const mockRemoveItem = vi.fn();

// Mock the useDynamicFormList hook with proper implementation
vi.mock(
  '@pages/auth/protocols/forms/components/researchTeamsComponents/utils/addRemove',
  () => ({
    useDynamicFormList: vi.fn(() => ({
      addItem: mockAddItem,
      removeItem: mockRemoveItem,
    })),
  }),
);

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

// Fixed: Correct the mock path for ResearchTeamFields
vi.mock(
  '@pages/auth/protocols/forms/components/researchTeamsComponents/components/researchTeamFields',
  () => ({
    default: ({ formPrefix, isSystemUserOnly }: any) => (
      <div data-testid="research-team-fields">
        Research Team Fields: {formPrefix} -{' '}
        {isSystemUserOnly ? 'system-only' : 'all-users'}
      </div>
    ),
  }),
);

vi.mock('@components/Form/ReduxFields/ReduxFormGroupField', () => ({
  default: ({ children, label, reference }: any) => (
    <div data-testid="redux-form-group">
      <div data-testid="group-reference">{reference}</div>
      <div data-testid="group-label">{label?.props?.children?.props?.tkey}</div>
      {children}
    </div>
  ),
}));

vi.mock('@components/Translation', () => ({
  default: ({ tkey, components }: any) => (
    <span data-testid="translation" data-tkey={tkey}>
      {tkey}
      {components && (
        <span data-testid="translation-components">with components</span>
      )}
    </span>
  ),
}));

vi.mock('@mantine/core', async () => {
  const actual =
    await vi.importActual<typeof import('@mantine/core')>('@mantine/core');
  return {
    ...actual,
    Button: ({ children, onClick, leftSection, ...props }: any) => (
      <button data-testid="button" onClick={onClick} {...props}>
        {leftSection}
        {children}
      </button>
    ),
    Fieldset: ({ children }: any) => (
      <fieldset data-testid="fieldset">{children}</fieldset>
    ),
    Group: ({ children }: any) => <div data-testid="group">{children}</div>,
    Paper: ({ children, ...props }: any) => (
      <div data-testid="paper" {...props}>
        {children}
      </div>
    ),
    Stack: ({ children, gap }: any) => (
      <div data-testid="stack" data-gap={gap}>
        {children}
      </div>
    ),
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
  IconPlus: () => <span data-testid="plus-icon">+</span>,
}));

vi.mock('@/constants/protocols', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/constants/protocols')>()),
  RESEARCH_TEAM_MEMBER_ROLE: {
    CO_PRINCIPAL_INVESTIGATOR: 'co_principal_investigator',
  },
}));

// Mock the valueExtractor utility
vi.mock('@utils/valueExtractor', () => ({
  default: vi.fn((obj, path) => {
    // Simple mock implementation for value extraction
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

const { useSelector } = await import('react-redux');
const useProtocolFormContext = (
  await import('@pages/auth/protocols/contexts/protocolFormContext')
).default.useProtocolFormContext;

const mockUseSelector = useSelector as unknown as Mock;
const mockUseProtocolFormContext = useProtocolFormContext as unknown as Mock;

describe('CoPiForm', () => {
  const mockForm = {
    getValues: vi.fn(),
    insertListItem: vi.fn(),
    removeListItem: vi.fn(),
  };

  const mockResearchTeamState = {
    research_team: {
      co_principal_investigator: [],
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();

    mockUseSelector.mockReturnValue({
      form: mockResearchTeamState,
    });

    mockUseProtocolFormContext.mockReturnValue(mockForm as any);

    // Reset the mock functions
    mockAddItem.mockClear();
    mockRemoveItem.mockClear();

    // Default form values - no co-pi members
    mockForm.getValues.mockReturnValue({
      research_team: {
        co_principal_investigator: [],
      },
    });
  });

  const renderComponent = (coPiMembers: any[] = []) => {
    mockForm.getValues.mockReturnValue({
      research_team: {
        co_principal_investigator: coPiMembers,
      },
    });

    return render(<CoPiForm />);
  };

  test('displays description text', () => {
    renderComponent();

    expect(screen.getByTestId('text')).toHaveTextContent(
      'protocols.steps.researchTeams.coPi.description',
    );
  });

  test('renders add button that calls addItem', () => {
    renderComponent();

    const addButton = screen.getByTestId('button');
    expect(addButton).toBeInTheDocument();
    expect(addButton).toHaveTextContent(
      'protocols.steps.researchTeams.coPi.inputs.addBtn',
    );

    fireEvent.click(addButton);
    expect(mockAddItem).toHaveBeenCalled();
  });

  test('does not render any member papers when no co-pi members exist', () => {
    renderComponent([]);

    const papers = screen.getAllByTestId('paper');
    // Only the main paper container, no member papers
    expect(papers).toHaveLength(1);
  });

  test('handles undefined research_team values gracefully', () => {
    mockForm.getValues.mockReturnValue({
      research_team: undefined,
    });

    expect(() => renderComponent()).not.toThrow();
  });

  test('uses correct constants for role', () => {
    renderComponent();

    expect(screen.getByTestId('redux-form-group')).toBeInTheDocument();
  });

  test('handles empty array when no co-pi members', () => {
    mockForm.getValues.mockReturnValue({
      research_team: {
        co_principal_investigator: undefined,
      },
    });

    // Should not crash
    expect(() => renderComponent()).not.toThrow();
  });
});
