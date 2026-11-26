import ResearchActivity from '@pages/auth/ircReview/researchProfile/ResearchActivity';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TestProvider } from '../component/TestProvider';

describe('ResearchActivity', () => {
  it('renders teaching facility status as "Yes" and shows student research count', () => {
    const mockDetails = {
      is_teaching_facility: true,
      student_research_project: 12,
    } as Parameters<typeof ResearchActivity>[0]['researchDetails'];

    render(
      <TestProvider>
        <ResearchActivity researchDetails={mockDetails} />
      </TestProvider>,
    );

    expect(
      screen.getByText('The institution/department is a teaching facility'),
    ).toBeInTheDocument();

    expect(screen.getByText('Yes')).toBeInTheDocument();
    expect(
      screen.getByText('Student Research Projects Annually'),
    ).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
  });

  it('renders teaching facility status as "No" and does not show student project section', () => {
    const mockDetails = {
      is_teaching_facility: false,
      student_research_project: 50,
    } as Parameters<typeof ResearchActivity>[0]['researchDetails'];

    render(
      <TestProvider>
        <ResearchActivity researchDetails={mockDetails} />
      </TestProvider>,
    );

    expect(screen.getByText('No')).toBeInTheDocument();
    expect(
      screen.queryByText('Student Research Projects Annually'),
    ).not.toBeInTheDocument();
    expect(screen.queryByText('50')).not.toBeInTheDocument();
  });

  // it('renders "-" if is_teaching_facility is undefined', () => {
  //   const mockDetails: Parameters<
  //     typeof ResearchActivity
  //   >[0]['researchDetails'] = {};

  //   render(
  //     <TestProvider>
  //       <ResearchActivity researchDetails={mockDetails} />
  //     </TestProvider>,
  //   );

  //   expect(screen.getByText('-')).toBeInTheDocument();
  // });

  it('renders "-" for student projects if value is undefined', () => {
    const mockDetails = {
      is_teaching_facility: true,
      student_research_project: undefined,
    } as Parameters<typeof ResearchActivity>[0]['researchDetails'];

    render(
      <TestProvider>
        <ResearchActivity researchDetails={mockDetails} />
      </TestProvider>,
    );

    expect(screen.getByText('Yes')).toBeInTheDocument();
    expect(
      screen.getByText('Student Research Projects Annually'),
    ).toBeInTheDocument();
    expect(screen.getByText('-')).toBeInTheDocument();
  });
});
