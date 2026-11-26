// SecondaryIdentifyingNumbers.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import SecondaryIdentifyingNumbers from '@pages/auth/protocols/forms/components/aboutYourResearchComponents/secondaryIdentifyingNumbers';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi, type Mock } from 'vitest';

// Mock dependencies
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
        title: 'Secondary Identifying Numbers',
        desc: 'Add secondary identification numbers',
        btnText: 'Add Secondary ID',
        'inputs.issuingAuthority.label': 'Issuing Authority',
        'inputs.issuingAuthority.desc': 'Authority description',
        'inputs.issuingAuthority.placeholder': 'Enter authority...',
        'inputs.identifyNumber.label': 'Identifier Number',
        'inputs.identifyNumber.desc': 'Number description',
        'inputs.identifyNumber.placeholder': 'Enter number...',
      })[key] || key,
  }),
}));

vi.mock('@components/Translation', () => ({
  default: ({ tkey }: any) => <span data-testid="translation">{tkey}</span>,
}));

vi.mock('@components/Form/ReduxFields/ReduxFormGroupField', () => ({
  default: ({ children, label }: any) => (
    <div data-testid="redux-form-group">
      <div data-testid="group-label">{label}</div>
      {children}
    </div>
  ),
}));

// Mock ReduxFormField so the real comment wiring (which needs route params) is not rendered
vi.mock('@components/Form/ReduxFormField', () => ({
  __esModule: true,
  default: (props: any) => (
    <div data-testid={`redux-form-field-${props.reference}`}>{props.label}</div>
  ),
}));

vi.mock('@components/Form', () => ({
  default: ({ fields }: any) => (
    <div data-testid="form-generator">
      <div data-testid="field-count">{fields[0].fields.length}</div>
    </div>
  ),
  TFieldSet: {},
}));

vi.mock('@mantine/core', async () => {
  const actual: any =
    await vi.importActual<typeof import('@mantine/core')>('@mantine/core');
  // Keep each stub's static `extend`, which the app theme calls on load
  const withExtend = (stubs: Record<string, any>) =>
    Object.fromEntries(
      Object.entries(stubs).map(([name, stub]) => [
        name,
        Object.assign(stub, { extend: actual[name]?.extend }),
      ]),
    );
  return {
    ...actual,
    ...withExtend({
      Paper: ({ children }: any) => <div data-testid="paper">{children}</div>,
      Stack: ({ children }: any) => <div data-testid="stack">{children}</div>,
      Fieldset: ({ children }: any) => (
        <div data-testid="fieldset">{children}</div>
      ),
      Flex: ({ children }: any) => <div data-testid="flex">{children}</div>,
      Button: ({ children, onClick }: any) => (
        <button data-testid="add-button" onClick={onClick}>
          {children}
        </button>
      ),
      ActionIcon: ({ onClick }: any) => (
        <button data-testid="remove-button" onClick={onClick}>
          ×
        </button>
      ),
      Divider: () => <div data-testid="divider"></div>,
      Text: ({ children }: any) => <div data-testid="text">{children}</div>,
    }),
    rem: (v: number) => v,
  };
});

vi.mock('@tabler/icons-react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tabler/icons-react')>()),
  IconPlus: () => <span>+</span>,
  IconX: () => <span>×</span>,
}));

const { useSelector } = await import('react-redux');
const useProtocolFormContext = (
  await import('@pages/auth/protocols/contexts/protocolFormContext')
).default.useProtocolFormContext;

const mockUseSelector = useSelector as unknown as Mock;
const mockUseProtocolFormContext = useProtocolFormContext as unknown as Mock;

describe('SecondaryIdentifyingNumbers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseSelector.mockReturnValue({
      form: { about: { secondary_ids: [] } },
    });
    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({ about: { secondary_ids: [] } })),
      insertListItem: vi.fn(),
      removeListItem: vi.fn(),
      getInputProps: vi.fn(),
    } as any);
  });

  const renderComponent = () =>
    render(
      <TestProvider>
        <SecondaryIdentifyingNumbers />
      </TestProvider>,
    );

  test('renders component structure', () => {
    renderComponent();
    expect(screen.getByTestId('redux-form-group')).toBeInTheDocument();
    expect(screen.getByTestId('paper')).toBeInTheDocument();
    expect(screen.getByTestId('fieldset')).toBeInTheDocument();
  });

  test('displays title and description', () => {
    renderComponent();
    expect(screen.getByTestId('translation')).toHaveTextContent('title');
    expect(
      screen.getByText('Add secondary identification numbers'),
    ).toBeInTheDocument();
  });

  test('shows add button', () => {
    renderComponent();
    expect(screen.getByTestId('add-button')).toHaveTextContent(
      'Add Secondary ID',
    );
  });

  test('adds secondary fields when button clicked', () => {
    const insertListItemMock = vi.fn();
    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({ about: { secondary_ids: [] } })),
      insertListItem: insertListItemMock,
      removeListItem: vi.fn(),
      getInputProps: vi.fn(),
    } as any);

    renderComponent();
    fireEvent.click(screen.getByTestId('add-button'));

    expect(insertListItemMock).toHaveBeenCalledWith('about.secondary_ids', {
      issuing_authority: '',
      identifier_number: '',
    });
  });

  test('renders existing secondary IDs', () => {
    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        about: {
          secondary_ids: [
            { issuing_authority: 'Auth1', identifier_number: '123' },
            { issuing_authority: 'Auth2', identifier_number: '456' },
          ],
        },
      })),
      insertListItem: vi.fn(),
      removeListItem: vi.fn(),
      getInputProps: vi.fn(),
    } as any);

    renderComponent();

    const formGenerators = screen.getAllByTestId('form-generator');
    expect(formGenerators).toHaveLength(2);
  });

  test('removes secondary fields when remove button clicked', () => {
    const removeListItemMock = vi.fn();
    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        about: {
          secondary_ids: [
            { issuing_authority: 'Auth1', identifier_number: '123' },
          ],
        },
      })),
      insertListItem: vi.fn(),
      removeListItem: removeListItemMock,
      getInputProps: vi.fn(),
    } as any);

    renderComponent();
    fireEvent.click(screen.getByTestId('remove-button'));

    expect(removeListItemMock).toHaveBeenCalledWith('about.secondary_ids', 0);
  });

  test('shows dividers between multiple entries', () => {
    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        about: {
          secondary_ids: [
            { issuing_authority: 'Auth1', identifier_number: '123' },
            { issuing_authority: 'Auth2', identifier_number: '456' },
          ],
        },
      })),
      insertListItem: vi.fn(),
      removeListItem: vi.fn(),
      getInputProps: vi.fn(),
    } as any);

    renderComponent();

    const dividers = screen.getAllByTestId('divider');
    expect(dividers).toHaveLength(1); // One divider between two entries
  });
});
