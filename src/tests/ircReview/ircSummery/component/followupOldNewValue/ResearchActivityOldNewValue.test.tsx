import { TestProvider } from '@/tests/component/TestProvider';
import theme from '@/theme';
import downloadAuthFile from '@libs/downloadAuthFile';
import { MantineProvider } from '@mantine/core';
import { ResearchActivityOldNewValue } from '@pages/auth/ircReview/ircSummary/components/followupOldNewValue/ResearchActivityOldNewValue';
import { render, screen } from '@testing-library/react';
import { vi, type Mock } from 'vitest';

// Mock dependencies
vi.mock('@utils/normalizeSnakeCase', () => ({
  default: (str: string) => str.split('_').join(' '),
}));

// Mock the downloadAuthFile function
vi.mock('@libs/downloadAuthFile', () => {
  const mockDownloadAuthFile = vi.fn();
  return { default: mockDownloadAuthFile };
});

describe('ResearchActivityOldNewValue', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (downloadAuthFile as unknown as Mock).mockImplementation(vi.fn());
  });

  const renderComponent = (data: any) => {
    return render(
      <TestProvider>
        <MantineProvider theme={theme}>
          <ResearchActivityOldNewValue data={data} />
        </MantineProvider>
      </TestProvider>,
    );
  };

  // it('renders and handles document fields correctly', () => {
  //   const data = {
  //     fields: [
  //       {
  //         field_name: 'is_teaching_facility',
  //         updated_value: { is_teaching_facility: true },
  //         value: { is_teaching_facility: false },
  //       },
  //       {
  //         field_name: 'research_documents',
  //         updated_value: { research_documents: [{ file: 'new-file.pdf' }] },
  //         value: { research_documents: [{ file: 'old-file.pdf' }] },
  //       },
  //     ],
  //   };
  //   renderComponent(data);

  //   const newBadge = screen.getByTestId('new-document-badge');
  //   const oldBadge = screen.getByTestId('old-document-badge');

  //   fireEvent.click(newBadge);
  //   fireEvent.click(oldBadge);

  //   // Verify the stringified arguments contain the expected file paths
  //   expect(downloadAuthFile).toHaveBeenNthCalledWith(
  //     1,
  //     expect.stringContaining('new-file.pdf'),
  //   );
  //   expect(downloadAuthFile).toHaveBeenNthCalledWith(
  //     2,
  //     expect.stringContaining('old-file.pdf'),
  //   );
  // });
  it('shows only is_teaching_facility when false', () => {
    const data = {
      fields: [
        {
          field_name: 'is_teaching_facility',
          updated_value: { is_teaching_facility: false },
          value: { is_teaching_facility: true },
        },
        {
          field_name: 'research_documents',
          updated_value: { research_documents: [{ file: 'new-file.pdf' }] },
        },
      ],
    };

    renderComponent(data);

    expect(screen.getByText('is teaching facility -')).toBeInTheDocument();
    expect(screen.getByText('No')).toBeInTheDocument();
    expect(screen.getByText('Yes')).toHaveStyle(
      'text-decoration: line-through',
    );
    expect(screen.queryByText('research documents')).not.toBeInTheDocument();
  });

  it('renders text fields correctly', () => {
    const data = {
      fields: [
        {
          field_name: 'is_teaching_facility',
          updated_value: { is_teaching_facility: true },
        },
        {
          field_name: 'research_title',
          updated_value: { research_title: 'New Title' },
          value: { research_title: 'Old Title' },
        },
      ],
    };

    renderComponent(data);

    expect(screen.getByText('research title -')).toBeInTheDocument();
    expect(screen.getByText('New Title')).toBeInTheDocument();
    expect(screen.getByText('Old Title')).toHaveStyle(
      'text-decoration: line-through',
    );
  });

  // it('handles null/undefined values gracefully', () => {
  //   const data = {
  //     fields: [
  //       {
  //         field_name: 'is_teaching_facility',
  //         updated_value: { is_teaching_facility: null },
  //         value: { is_teaching_facility: undefined },
  //       },
  //     ],
  //   };

  //   renderComponent(data);

  //   expect(screen.queryByText('Yes')).not.toBeInTheDocument();
  //   expect(screen.queryByText('No')).not.toBeInTheDocument();
  // });

  it('renders boolean fields as Yes/No', () => {
    const data = {
      fields: [
        {
          field_name: 'is_teaching_facility',
          updated_value: { is_teaching_facility: true },
          value: { is_teaching_facility: false },
        },
      ],
    };

    renderComponent(data);

    expect(screen.getByText('Yes')).toBeInTheDocument();
    expect(screen.getByText('No')).toHaveStyle('text-decoration: line-through');
  });

  it('renders empty stack when no fields', () => {
    const data = { fields: [] };
    const { container } = renderComponent(data);
    expect(
      container.querySelector('.mantine-Stack-root'),
    ).toBeEmptyDOMElement();
  });
});
