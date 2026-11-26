// RequiredSupplementaryDocumentFields.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import RequiredSupplementaryDocumentFields from '@pages/auth/protocols/forms/components/supportingDocuments/RequiredSupplementaryDocumentFields';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi, type Mock } from 'vitest';

// Mock dependencies
vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  default: { useProtocolFormContext: vi.fn() },
}));

vi.mock(
  '@pages/auth/protocols/forms/components/supportingDocuments/components/ConditionalDocumentFields',
  () => ({
    default: ({ field, index }: any) => (
      <div data-testid={`document-field-${index}`}>
        Document {index}: {field?.name || 'Unknown'}
      </div>
    ),
  }),
);
vi.mock('@components/Translation', () => ({
  default: ({ tkey }: any) => <span data-testid="translation">{tkey}</span>,
}));

vi.mock('@mantine/core', async () => {
  const actual =
    await vi.importActual<typeof import('@mantine/core')>('@mantine/core');
  return {
    ...actual,
    Paper: ({ children }: any) => <div data-testid="paper">{children}</div>,
    Stack: ({ children }: any) => <div data-testid="stack">{children}</div>,
    Text: ({ children }: any) => <div data-testid="text">{children}</div>,
    rem: (v: number) => v,
  };
});

const useProtocolFormContext = (
  await import('@pages/auth/protocols/contexts/protocolFormContext')
).default.useProtocolFormContext;

const mockUseProtocolFormContext = useProtocolFormContext as unknown as Mock;

describe('RequiredSupplementaryDocumentFields', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = () =>
    render(
      <TestProvider>
        <RequiredSupplementaryDocumentFields />
      </TestProvider>,
    );

  test('renders component structure', () => {
    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        supporting_documents: { documents: [] },
      })),
    } as any);

    renderComponent();

    expect(screen.getByTestId('translation')).toBeInTheDocument();
  });

  test('displays title with translation', () => {
    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        supporting_documents: { documents: [] },
      })),
    } as any);

    renderComponent();

    expect(screen.getByTestId('translation')).toHaveTextContent(
      'protocols.steps.supportingDocument.requiredSupplmentary.title',
    );
  });

  test('renders document fields from form data', () => {
    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        supporting_documents: {
          documents: [
            { id: 1, name: 'Protocol Document' },
            { id: 2, name: 'Ethics Approval' },
            { id: 3, name: 'CV' },
          ],
        },
      })),
    } as any);

    renderComponent();

    expect(screen.getByTestId('document-field-0')).toHaveTextContent(
      'Document 0: Protocol Document',
    );
    expect(screen.getByTestId('document-field-1')).toHaveTextContent(
      'Document 1: Ethics Approval',
    );
    expect(screen.getByTestId('document-field-2')).toHaveTextContent(
      'Document 2: CV',
    );
  });

  test('wraps each document in Paper component', () => {
    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        supporting_documents: {
          documents: [
            { id: 1, name: 'Protocol Document' },
            { id: 2, name: 'Ethics Approval' },
          ],
        },
      })),
    } as any);

    renderComponent();

    const papers = screen.getAllByTestId('paper');
    expect(papers).toHaveLength(2);
  });

  test('passes correct props to ConditionalDocumentFields', () => {
    const mockDocuments = [{ id: 1, name: 'Test Document' }];

    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        supporting_documents: { documents: mockDocuments },
      })),
    } as any);

    renderComponent();

    expect(screen.getByTestId('document-field-0')).toHaveTextContent(
      'Document 0: Test Document',
    );
  });

  test('handles empty documents array', () => {
    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        supporting_documents: { documents: [] },
      })),
    } as any);

    renderComponent();

    expect(screen.queryByTestId('document-field-0')).not.toBeInTheDocument();
    expect(screen.queryByTestId('paper')).not.toBeInTheDocument();
  });

  test('handles undefined documents', () => {
    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        supporting_documents: { documents: undefined },
      })),
    } as any);

    renderComponent();

    expect(screen.queryByTestId('document-field-0')).not.toBeInTheDocument();
    expect(screen.queryByTestId('paper')).not.toBeInTheDocument();
  });

  test('uses form context', () => {
    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        supporting_documents: { documents: [] },
      })),
    } as any);

    renderComponent();

    expect(mockUseProtocolFormContext).toHaveBeenCalled();
  });
});
