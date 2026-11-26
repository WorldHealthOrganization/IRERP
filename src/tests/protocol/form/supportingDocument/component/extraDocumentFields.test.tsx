import { TestProvider } from '@/tests/component/TestProvider';
import ExtraDocumentFields from '@pages/auth/protocols/forms/components/supportingDocuments/ExtraDocumentFields';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi, type Mock } from 'vitest';

vi.mock('react-redux', async () => {
  const actual =
    await vi.importActual<typeof import('react-redux')>('react-redux');
  return { ...actual, useSelector: vi.fn() };
});

vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  default: { useProtocolFormContext: vi.fn() },
}));

vi.mock('@hooks/useTranslation', () => ({
  default: () => ({
    t: (key: string) =>
      ({
        'protocols.steps.supportingDocument.inputs.extraDocuments.title':
          'Extra Documents',
        'protocols.steps.supportingDocument.inputs.extraDocuments.titleLabel':
          'Document Title',
        'protocols.steps.supportingDocument.inputs.extraDocuments.titlePlaceholder':
          'Enter title...',
        'protocols.steps.supportingDocument.inputs.extraDocuments.docLabel':
          'Upload Document',
      })[key] || key,
  }),
}));

vi.mock('@components/Form/ReduxFormField', () => ({
  default: (props: any) => (
    <div data-testid={`field-${props.id}`}>
      <div data-testid={`label-${props.id}`}>{props.label}</div>
      <div data-testid={`type-${props.id}`}>{props.type}</div>
    </div>
  ),
}));

vi.mock('@mantine/core', async () => {
  const actual: any =
    await vi.importActual<typeof import('@mantine/core')>('@mantine/core');
  // Keep each stub's static `extend`, which the app theme calls on load
  const stub = (name: string, component: any) =>
    Object.assign(component, { extend: actual[name]?.extend });
  return {
    ...actual,
    Paper: stub('Paper', ({ children }: any) => (
      <div data-testid="paper">{children}</div>
    )),
    Stack: stub('Stack', ({ children }: any) => (
      <div data-testid="stack">{children}</div>
    )),
    Grid: stub('Grid', ({ children }: any) => (
      <div data-testid="grid">{children}</div>
    )),
    Group: stub('Group', ({ children }: any) => (
      <div data-testid="group">{children}</div>
    )),
    Button: stub('Button', ({ children, onClick }: any) => (
      <button data-testid="add-button" onClick={onClick}>
        {children}
      </button>
    )),
    ActionIcon: stub('ActionIcon', ({ onClick }: any) => (
      <button data-testid="remove-button" onClick={onClick}>
        ×
      </button>
    )),
    Text: stub('Text', ({ children }: any) => (
      <div data-testid="text">{children}</div>
    )),
    ThemeIcon: stub('ThemeIcon', ({ children }: any) => <div>{children}</div>),
    rem: (v: number) => v,
  };
});

vi.mock('@tabler/icons-react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tabler/icons-react')>()),
  IconPlus: () => <span>+</span>,
  IconX: () => <span>×</span>,
}));

// Mock global constant
vi.mock('@/constants', () => ({
  ___ACCEPTED_FILE_EXTENSIONS__: ['.pdf', '.doc', '.docx'],
}));

const { useSelector } = await import('react-redux');
const useProtocolFormContext = (
  await import('@pages/auth/protocols/contexts/protocolFormContext')
).default.useProtocolFormContext;

const mockUseSelector = useSelector as unknown as Mock;
const mockUseProtocolFormContext = useProtocolFormContext as unknown as Mock;

describe('ExtraDocumentFields', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockUseSelector.mockReturnValue({
      form: { supporting_documents: {} },
    });

    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        supporting_documents: { additional_documents: [] },
      })),
      insertListItem: vi.fn(),
      removeListItem: vi.fn(),
      getInputProps: vi.fn((field) => ({ name: field })),
    } as any);
  });

  const renderComponent = () =>
    render(
      <TestProvider>
        <ExtraDocumentFields />
      </TestProvider>,
    );

  test('renders component structure', () => {
    renderComponent();

    expect(screen.getByTestId('paper')).toBeInTheDocument();
    expect(screen.getByText('Extra Documents')).toBeInTheDocument();
    expect(screen.getByTestId('add-button')).toBeInTheDocument();
  });

  test('shows add button when no documents exist', () => {
    renderComponent();

    expect(screen.getByTestId('add-button')).toHaveTextContent(
      'Add Other Documents',
    );
    expect(screen.queryByTestId('remove-button')).not.toBeInTheDocument();
  });

  test('adds document when button clicked', () => {
    const insertListItemMock = vi.fn();
    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        supporting_documents: { additional_documents: [] },
      })),
      insertListItem: insertListItemMock,
      removeListItem: vi.fn(),
      getInputProps: vi.fn((field) => ({ name: field })),
    } as any);

    renderComponent();
    fireEvent.click(screen.getByTestId('add-button'));

    expect(insertListItemMock).toHaveBeenCalledWith(
      'supporting_documents.additional_documents',
      {
        title: '',
        files: [],
      },
    );
  });
});
