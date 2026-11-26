// MembersForm.test.tsx
import MembersForm from '@pages/auth/protocols/forms/components/researchTeamsComponents/membersForm';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi, type Mock } from 'vitest';

// Mock dependencies
vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  default: { useProtocolFormContext: vi.fn() },
}));

vi.mock(
  '@pages/auth/protocols/forms/components/researchTeamsComponents/coInvestigatorsForm',
  () => ({
    default: () => (
      <div data-testid="co-investigators-form">Co-Investigators Form</div>
    ),
  }),
);
vi.mock(
  '@pages/auth/protocols/forms/components/researchTeamsComponents/principalInvestigatorForm',
  () => ({
    default: () => (
      <div data-testid="principal-investigator-form">
        Principal Investigator Form
      </div>
    ),
  }),
);
vi.mock(
  '@pages/auth/protocols/forms/components/researchTeamsComponents/publicContactPersonFields',
  () => ({
    default: () => (
      <div data-testid="public-contact-fields">Public Contact Fields</div>
    ),
  }),
);
vi.mock(
  '@pages/auth/protocols/forms/components/researchTeamsComponents/scientificContactPerson',
  () => ({
    default: () => (
      <div data-testid="scientific-contact-fields">
        Scientific Contact Fields
      </div>
    ),
  }),
);
vi.mock(
  '@pages/auth/protocols/forms/components/researchTeamsComponents/supervisorForm',
  () => ({
    default: () => <div data-testid="supervisor-form">Supervisor Form</div>,
  }),
);
const useProtocolFormContext = (
  await import('@pages/auth/protocols/contexts/protocolFormContext')
).default.useProtocolFormContext;

const mockUseProtocolFormContext = useProtocolFormContext as unknown as Mock;

describe('MembersForm', () => {
  const mockForm = {
    getValues: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockUseProtocolFormContext.mockReturnValue(mockForm as any);
  });

  const renderComponent = (researchTeam: Record<string, unknown> = {}) => {
    mockForm.getValues.mockReturnValue({
      research_team: {
        is_student_research: 'false',
        ...researchTeam,
      },
    });

    return render(<MembersForm />);
  };

  test('renders the PI, co-investigators and contact fields', () => {
    renderComponent();

    expect(
      screen.getByTestId('principal-investigator-form'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('co-investigators-form')).toBeInTheDocument();
    expect(screen.getByTestId('public-contact-fields')).toBeInTheDocument();
    expect(screen.getByTestId('scientific-contact-fields')).toBeInTheDocument();
  });

  test('renders supervisor form when is_student_research is true', () => {
    renderComponent({ is_student_research: 'true' });

    expect(screen.getByTestId('supervisor-form')).toBeInTheDocument();
    expect(
      screen.getByTestId('principal-investigator-form'),
    ).toBeInTheDocument();
  });

  test('does not render supervisor form when is_student_research is false', () => {
    renderComponent({ is_student_research: 'false' });

    expect(screen.queryByTestId('supervisor-form')).not.toBeInTheDocument();
  });

  test('does not render supervisor form when is_student_research is undefined', () => {
    renderComponent({ is_student_research: undefined });

    expect(screen.queryByTestId('supervisor-form')).not.toBeInTheDocument();
  });
});
