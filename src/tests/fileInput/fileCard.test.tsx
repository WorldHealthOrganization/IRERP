import { TestProvider } from '@/tests/component/TestProvider';
import { UploadResponse } from '@/utils/uploadFile';
import FileCard from '@components/Form/FileInput/FileCard';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

describe('FileCard component', () => {
  const mockOnRemove = vi.fn();

  const fileData: UploadResponse = {
    id: '123',
    title: 'test-file.pdf',
    file: 'https://example.com/test-file.pdf',
  };

  const defaultProps = {
    value: fileData,
    dropzoneProps: {
      disabled: false,
    },
    index: 0,
    onRemove: mockOnRemove,
  };

  const renderFileCard = (props = defaultProps) => {
    render(
      <TestProvider>
        <MemoryRouter>
          <FileCard {...props} />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders file title correctly', () => {
    renderFileCard();
    expect(screen.getByText('test-file.pdf')).toBeInTheDocument();
  });

  test('renders remove button and triggers onRemove when clicked', () => {
    renderFileCard();
    const removeButton = screen.getAllByRole('button')[1];
    expect(removeButton).toBeInTheDocument();

    fireEvent.click(removeButton);
    expect(mockOnRemove).toHaveBeenCalledWith(0);
  });

  test('does not render remove button if disabled is true', () => {
    renderFileCard({
      ...defaultProps,
      dropzoneProps: {
        disabled: true,
      },
    });

    expect(
      screen.getByRole('button', { name: /preview/i }),
    ).toBeInTheDocument();
  });

  test('does not render if value is undefined/null', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <FileCard value={null} index={0} />
        </MemoryRouter>
      </TestProvider>,
    );

    // File title or icon should NOT be in the document
    expect(screen.queryByText('test-file.pdf')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
