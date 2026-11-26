import downloadAuthFile from '@libs/downloadAuthFile';
import NonStudentResearchProjects from '@pages/auth/ircReview/researchProfile/NonStudentResearchProjects';
import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { TestProvider } from '../component/TestProvider';

// Mock the downloadAuthFile function
vi.mock('@libs/downloadAuthFile', () => ({
  __esModule: true,
  default: vi.fn(),
}));

describe('NonStudentResearchProjects', () => {
  const mockResearchDetails = {
    non_student_research_project: 5,
    research_documents: [{ file: 'file1.pdf' }, { file: 'file2.pdf' }],
  };

  it('renders the number of non-student research projects', () => {
    render(
      <TestProvider>
        <NonStudentResearchProjects researchDetails={mockResearchDetails} />
      </TestProvider>,
    );
    expect(
      screen.getByText(
        'Number of non-student research projects conducted annually',
      ),
    ).toBeInTheDocument();

    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('renders buttons for each research document', () => {
    render(
      <TestProvider>
        <NonStudentResearchProjects researchDetails={mockResearchDetails} />
      </TestProvider>,
    );

    const buttons = screen.getAllByRole('button', {
      name: /proof of research completed/i,
    });
    expect(buttons.length).toBe(2);
  });

  it('calls downloadAuthFile when a document button is clicked', () => {
    render(
      <TestProvider>
        <NonStudentResearchProjects researchDetails={mockResearchDetails} />
      </TestProvider>,
    );
    const buttons = screen.getAllByRole('button', {
      name: /proof of research completed/i,
    });

    fireEvent.click(buttons[0]);
    expect(downloadAuthFile).toHaveBeenCalledWith('file1.pdf');

    fireEvent.click(buttons[1]);
    expect(downloadAuthFile).toHaveBeenCalledWith('file2.pdf');
  });

  it('renders "-" when non_student_research_project is missing', () => {
    render(
      <TestProvider>
        <NonStudentResearchProjects
          researchDetails={{ research_documents: [] } as never}
        />
      </TestProvider>,
    );
    expect(screen.getByText('-')).toBeInTheDocument();
  });

  it('does not render any buttons when research_documents is empty or missing', () => {
    const { rerender } = render(
      <TestProvider>
        <NonStudentResearchProjects
          researchDetails={{ research_documents: [] } as never}
        />
      </TestProvider>,
    );
    expect(screen.queryByRole('button')).toBeNull();

    rerender(
      <TestProvider>
        <NonStudentResearchProjects researchDetails={{} as never} />
      </TestProvider>,
    );
    expect(screen.queryByRole('button')).toBeNull();
  });
});
