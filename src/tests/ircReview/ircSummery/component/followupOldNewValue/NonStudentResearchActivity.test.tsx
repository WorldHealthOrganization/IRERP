import { TestProvider } from '@/tests/component/TestProvider';
import theme from '@/theme';
import downloadAuthFile from '@libs/downloadAuthFile';
import { MantineProvider } from '@mantine/core';
import { NonStudentResearchActivityOldNewValue } from '@pages/auth/ircReview/ircSummary/components/followupOldNewValue/NonStudentResearchActivity';
import { fireEvent, render, screen } from '@testing-library/react';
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

vi.mock('@utils/array.utils', () => ({
  isNotEmptyArray: (arr: any) => Array.isArray(arr) && arr.length > 0,
}));

describe('NonStudentResearchActivityOldNewValue', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset the mock implementation
    (downloadAuthFile as unknown as Mock).mockImplementation(vi.fn());
  });

  const renderComponent = (data: any) => {
    return render(
      <TestProvider>
        <MantineProvider theme={theme}>
          <NonStudentResearchActivityOldNewValue data={data} />
        </MantineProvider>
      </TestProvider>,
    );
  };

  it('renders document fields with test IDs', () => {
    const mockDownload = vi.fn();
    (downloadAuthFile as unknown as Mock).mockImplementation(mockDownload);

    const data = {
      fields: [
        {
          field_name: 'research_documents',
          updated_value: { research_documents: [{ file: 'new-file.pdf' }] },
          value: { research_documents: [{ file: 'old-file.pdf' }] },
        },
      ],
    };

    renderComponent(data);

    // Verify field group and label
    expect(
      screen.getByTestId('field-group-research_documents'),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId('field-label-research_documents'),
    ).toHaveTextContent('Proof of research completed -');

    // Verify document badges
    const newBadge = screen.getByTestId(
      'new-document-badge-research_documents',
    );
    const oldBadge = screen.getByTestId(
      'old-document-badge-research_documents',
    );

    expect(newBadge).toHaveTextContent('New research documents');
    expect(oldBadge).toHaveTextContent('Old research documents');

    // Test badge clicks
    fireEvent.click(newBadge);
    expect(mockDownload).toHaveBeenCalledWith('new-file.pdf');

    fireEvent.click(oldBadge);
    expect(mockDownload).toHaveBeenCalledWith('old-file.pdf');
  });

  it('renders text fields with test IDs', () => {
    const data = {
      fields: [
        {
          field_name: 'research_title',
          updated_value: { research_title: 'New Research' },
          value: { research_title: 'Old Research' },
        },
      ],
    };

    renderComponent(data);

    // Verify field group and label
    expect(
      screen.getByTestId('field-group-research_title'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('field-label-research_title')).toHaveTextContent(
      'research title -',
    );

    // Verify text values
    expect(
      screen.getByTestId('new-text-value-research_title'),
    ).toHaveTextContent('New Research');
    expect(
      screen.getByTestId('old-text-value-research_title'),
    ).toHaveTextContent('Old Research');
    expect(screen.getByTestId('old-text-value-research_title')).toHaveStyle(
      'text-decoration: line-through',
    );
  });
  it('handles null values gracefully', () => {
    const data = {
      fields: [
        {
          field_name: 'research_title',
          updated_value: { research_title: null },
          value: { research_title: null },
        },
      ],
    };

    renderComponent(data);

    expect(
      screen.getByTestId('field-group-research_title'),
    ).toBeInTheDocument();
    expect(
      screen.queryByTestId('new-text-value-research_title'),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId('old-text-value-research_title'),
    ).not.toBeInTheDocument();
  });

  it('renders only new value when old value is missing', () => {
    const data = {
      fields: [
        {
          field_name: 'research_title',
          updated_value: { research_title: 'New Research' },
          value: { research_title: null },
        },
      ],
    };

    renderComponent(data);

    expect(
      screen.getByTestId('new-text-value-research_title'),
    ).toBeInTheDocument();
    expect(
      screen.queryByTestId('old-text-value-research_title'),
    ).not.toBeInTheDocument();
  });

  it('renders only old value when new value is missing', () => {
    const data = {
      fields: [
        {
          field_name: 'research_title',
          updated_value: { research_title: null },
          value: { research_title: 'Old Research' },
        },
      ],
    };

    renderComponent(data);

    expect(
      screen.queryByTestId('new-text-value-research_title'),
    ).not.toBeInTheDocument();
    expect(
      screen.getByTestId('old-text-value-research_title'),
    ).toBeInTheDocument();
  });
});
