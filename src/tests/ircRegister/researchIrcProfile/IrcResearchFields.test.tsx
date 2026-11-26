// tests/IrcResearchFields.test.tsx
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

import { TestProvider } from '@/tests/component/TestProvider';
import { IrcResearchFields } from '@pages/auth/ircRegister/researchIrcProfile';

// Mock Translation and all child components
vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

vi.mock('@pages/auth/ircRegister/researchIrcProfile/ircResearchEngage', () => ({
  default: () => <div>IrcResearchEngage Component</div>,
}));
vi.mock(
  '@pages/auth/ircRegister/researchIrcProfile/ircResearchFaculty',
  () => ({
    default: () => <div>IrcResearchFaculty Component</div>,
  }),
);
vi.mock('@pages/auth/ircRegister/researchIrcProfile/researchActivity', () => ({
  default: () => <div>ResearchActivity Component</div>,
}));
vi.mock('@pages/auth/ircRegister/researchIrcProfile/researchConducted', () => ({
  default: () => <div>ResearchConducted Component</div>,
}));
vi.mock('@pages/auth/ircRegister/Footer', () => ({
  default: () => <div>AuthFooter Component</div>,
}));

describe('IrcResearchFields', () => {
  const mockForm = {
    setValues: vi.fn(),
    resetDirty: vi.fn(),
    setFieldValue: vi.fn(),
    getValues: vi.fn(),
  };

  const defaultFormValues = {
    has_engaged_in_research: 'true',
    is_teaching_facility: true,
  };

  const renderComponent = (formOverrides = {}) => {
    const finalForm = {
      ...mockForm,
      getValues: vi.fn(() => ({
        ...defaultFormValues,
        ...formOverrides,
      })),
    };
    render(
      <TestProvider>
        <MemoryRouter>
          <IrcResearchFields form={finalForm as any} />
        </MemoryRouter>
      </TestProvider>,
    );
    return finalForm;
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders all translation titles and components', () => {
    renderComponent();
    expect(
      screen.getByText('completeIrcRegister.steps.researchProfile.title'),
    ).toBeInTheDocument();

    expect(
      screen.getByText('completeIrcRegister.steps.researchProfile.description'),
    ).toBeInTheDocument();

    expect(screen.getByText('IrcResearchEngage Component')).toBeInTheDocument();
    expect(
      screen.getByText('IrcResearchFaculty Component'),
    ).toBeInTheDocument();
    expect(screen.getByText('ResearchActivity Component')).toBeInTheDocument();
    expect(screen.getByText('ResearchConducted Component')).toBeInTheDocument();
    expect(screen.getByText('AuthFooter Component')).toBeInTheDocument();
  });

  test('calls setValues if has_engaged_in_research is false', () => {
    const finalForm = renderComponent({ has_engaged_in_research: 'false' });

    expect(finalForm.setValues).toHaveBeenCalledWith(
      expect.objectContaining({
        has_engaged_in_research: 'false',
        irc: undefined, // unless you mock irc.id, this will be undefined
      }),
    );
  });

  test('calls setValues to nullify student_research_project if teaching facility is false', () => {
    const finalForm = renderComponent({ is_teaching_facility: false });

    expect(finalForm.setValues).toHaveBeenCalledWith({
      student_research_project: null,
    });
  });

  test('does not render research sections when has_engaged_in_research is false', () => {
    renderComponent({ has_engaged_in_research: 'false' });

    expect(screen.getByText('IrcResearchEngage Component')).toBeInTheDocument();
    expect(
      screen.queryByText('IrcResearchFaculty Component'),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText('ResearchActivity Component'),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText('ResearchConducted Component'),
    ).not.toBeInTheDocument();
  });
});
