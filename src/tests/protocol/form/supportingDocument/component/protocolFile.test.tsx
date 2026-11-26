// ProtocolFile.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import ProtocolFile from '@pages/auth/protocols/forms/components/supportingDocuments/components/ProtocolFile';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import type { ComponentProps } from 'react';

// Mock dependencies
vi.mock('@libs/downloadAuthFile', () => ({
  default: vi.fn(),
}));

vi.mock('date-fns', () => ({
  format: vi.fn(() => 'Jan 01, 2023'),
}));

describe('ProtocolFile', () => {
  const mockFile = {
    original_name: 'test-document.pdf',
    version: '1.0',
    renamed_name: 'protocol_test_v1.pdf',
    created_at: '2023-01-01T00:00:00Z',
    file: '/files/test.pdf',
    url: '/files/test.pdf',
    id: '123',
  } as unknown as ComponentProps<typeof ProtocolFile>['file'];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders file information correctly', () => {
    render(
      <TestProvider>
        <ProtocolFile file={mockFile} />
      </TestProvider>,
    );

    expect(screen.getByText('Version')).toBeInTheDocument();
    expect(screen.getByText('1.0')).toBeInTheDocument();

    expect(screen.getByText('Original File')).toBeInTheDocument();
    expect(screen.getByText('test-document.pdf')).toBeInTheDocument();

    expect(screen.getByText('Renamed Name')).toBeInTheDocument();
    expect(screen.getByText('protocol_test_v1.pdf')).toBeInTheDocument();

    expect(screen.getByText('Uploaded')).toBeInTheDocument();
    expect(screen.getByText('Jan 01, 2023')).toBeInTheDocument();
  });

  test('renders download button', () => {
    render(
      <TestProvider>
        <ProtocolFile file={mockFile} />
      </TestProvider>,
    );

    const downloadButton = screen.getByRole('button');
    expect(downloadButton).toBeInTheDocument();
  });

  test('renders file icon', () => {
    render(
      <TestProvider>
        <ProtocolFile file={mockFile} />
      </TestProvider>,
    );

    // The IconFileInvoice should be rendered (check by color blue which is in the component)
    const card = screen
      .getByText('Version')
      .closest('.border-l-\\[--mantine-color-blue-8\\]');
    expect(card).toBeInTheDocument();
  });

  test('handles file with missing properties without crashing', () => {
    const incompleteFile = {
      original_name: 'test.pdf',
      version: '',
      renamed_name: '',
      created_at: '',
      file: '',
      url: '',
      id: '',
    } as unknown as ComponentProps<typeof ProtocolFile>['file'];

    expect(() => {
      render(
        <TestProvider>
          <ProtocolFile file={incompleteFile} />
        </TestProvider>,
      );
    }).not.toThrow();

    // Just verify the component renders with the basic data
    expect(screen.getByText('Original File')).toBeInTheDocument();
    expect(screen.getByText('test.pdf')).toBeInTheDocument();
  });
});
