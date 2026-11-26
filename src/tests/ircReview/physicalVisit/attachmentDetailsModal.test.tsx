import { TestProvider } from '@/tests/component/TestProvider';
import { modals } from '@mantine/modals';
import AttachmentDetailsModal from '@pages/auth/ircReview/physicalVisit/attachmentDetailsModal';
import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';

vi.mock('@mantine/modals', () => ({
  modals: {
    close: vi.fn(),
  },
}));

vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

vi.mock('@components/ProtectedImage', () => ({
  default: (props: any) => (
    <div data-testid={`protected-image-${props.type || 'unknown'}`}>
      {props.children || props.src || 'ProtectedImage'}
    </div>
  ),
}));

describe('AttachmentDetailsModal', () => {
  const mockImages = [
    {
      file: 'https://example.com/image1.jpg',
      title: 'Image One',
    },
    {
      file: 'https://example.com/doc1.pdf',
      title: 'Document One',
    },
    {
      file: 'https://example.com/image2.png',
      title: 'Image Two',
    },
    {
      file: 'https://example.com/report.docx',
      title: 'Report Document',
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders title and description string with quotes and capitalization', () => {
    render(
      <TestProvider>
        <AttachmentDetailsModal
          title="My Title"
          desc="some description text"
          // @ts-expect-error ignore
          images={[]}
        />
      </TestProvider>,
    );
    expect(screen.getByText('My Title')).toBeInTheDocument();
    expect(screen.getByText('" Some description text "')).toBeInTheDocument();
  });

  it('renders description as ReactNode without modification', () => {
    render(
      <TestProvider>
        <AttachmentDetailsModal
          title="My Title"
          desc={<span data-testid="desc-node">Custom Desc</span>}
          // @ts-expect-error ignore
          images={[]}
        />
      </TestProvider>,
    );
    expect(screen.getByTestId('desc-node')).toBeInTheDocument();
  });

  it('renders documents and previewable images', () => {
    render(
      <TestProvider>
        <AttachmentDetailsModal
          title="Title"
          desc="desc"
          images={mockImages as any}
        />
      </TestProvider>,
    );

    expect(screen.getByText('Document One')).toBeInTheDocument();
    expect(screen.getByText('Report Document')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /preview/i })).toHaveLength(2);

    // Images rendered as ProtectedImage components with type="image"
    const protectedImages = screen.getAllByTestId('protected-image-image');
    expect(protectedImages.length).toBe(2); // two images from mockImages
    expect(protectedImages[0]).toHaveTextContent(
      'https://example.com/image1.jpg',
    );
    expect(protectedImages[1]).toHaveTextContent(
      'https://example.com/image2.png',
    );
  });

  it('renders avatar ProtectedImage with initials and name text', () => {
    render(
      <TestProvider>
        <AttachmentDetailsModal
          title="Title"
          desc="desc"
          // @ts-expect-error ignore
          images={[]}
          first_name="John"
          last_name="Doe"
        />
      </TestProvider>,
    );

    const avatar = screen.getByTestId('protected-image-avatar');
    expect(avatar).toHaveTextContent('JD');

    expect(screen.getByText('John Doe')).toBeInTheDocument();
  });

  it('calls modals.close when close button is clicked', () => {
    render(
      <TestProvider>
        {/* @ts-expect-error ignore */}
        <AttachmentDetailsModal title="Title" desc="desc" images={[]} />
      </TestProvider>,
    );
    const closeButton = screen.getByRole('button', { name: /close modal/i });
    fireEvent.click(closeButton);
    expect(modals.close).toHaveBeenCalledWith('attachment-modal');
  });
});
