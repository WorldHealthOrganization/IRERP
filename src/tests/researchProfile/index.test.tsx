import ResearchProfile from '@pages/auth/ircReview/researchProfile';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { TestProvider } from '../component/TestProvider';

// 🧪 Mock useParams to return fixed ID
vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useParams: () => ({ id: '123' }),
  };
});

// 🧪 Mock child components
vi.mock(
  '@pages/auth/ircRegister/researchIrcProfile/researchProfile/components/ResearchEngagedStatus',
  () => ({
    __esModule: true,
    default: () => <div data-testid="engaged-status">Engaged Status</div>,
  }),
);

vi.mock(
  '@pages/auth/ircRegister/researchIrcProfile/researchProfile/components/ResearchActivity',
  () => ({
    __esModule: true,
    default: () => <div data-testid="research-activity">Research Activity</div>,
  }),
);

vi.mock(
  '@pages/auth/ircRegister/researchIrcProfile/researchProfile/components/NonStudentResearchProjects',
  () => ({
    __esModule: true,
    default: () => <div data-testid="non-student">Non-student Research</div>,
  }),
);

vi.mock(
  '@pages/auth/ircRegister/researchIrcProfile/researchProfile/components/ResearchTypeFields',
  () => ({
    __esModule: true,
    default: () => <div data-testid="research-types">Research Types</div>,
  }),
);

// 🧪 Mock FieldWithMarkFollowUp with test ID
vi.mock('@pages/auth/ircReview/FieldWithMarkFollowUp', () => ({
  __esModule: true,
  default: ({
    fieldTitle,
    component: Component,
  }: {
    fieldTitle: string;
    component?: React.ElementType;
  }) => (
    <>
      <div data-testid="field">{fieldTitle}</div>
      {Component && <Component />}
    </>
  ),
}));

// 🧪 Mock useIrc hook
vi.mock('@hooks/useIrc', () => ({
  __esModule: true,
  default: () => ({
    isLoading: false,
    data: {
      data: {
        research_info: [
          {
            has_engaged_in_research: true,
            engaged_faculty_member: '5',
            ethics_trained_members: '3',
            phd_holders: '2',
            avg_research_budget: 'INR_200000',
            is_teaching_facility: true,
            student_research_project: '10',
            non_student_research_project: '2',
            research_documents: [{ file: 'file1.pdf' }],
            research_type_detail: [{ name: 'Survey' }],
          },
        ],
      },
    },
  }),
}));

describe('ResearchProfile', () => {
  const setup = () =>
    render(
      <TestProvider>
        <MemoryRouter>
          <ResearchProfile />
        </MemoryRouter>
      </TestProvider>,
    );

  it('renders all field sections when research is engaged', () => {
    setup();

    expect(
      screen.getByText('Does the institute/department engage in research?'),
    ).toBeInTheDocument();

    // ✅ Expect all 7 fields to be rendered
    expect(screen.getAllByTestId('field')).toHaveLength(7);

    // ✅ Section components
    // expect(screen.getByTestId('research-activity')).toBeInTheDocument();
    // expect(screen.getByTestId('non-student')).toBeInTheDocument();
    // expect(screen.getByTestId('research-types')).toBeInTheDocument();
  });
});
