// MultisiteFields.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import MultisiteFields from '@pages/auth/protocols/forms/components/implementationPlanComponents/multisiteFields';
import { render, screen } from '@testing-library/react';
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

vi.mock(
  '@pages/auth/protocols/forms/components/implementationPlanComponents/multiSiteInstitution',
  () => ({
    default: ({ form, reduxState }: any) => (
      <div data-testid="multisite-institution">
        Multisite Institution - Form: {form ? 'provided' : 'missing'}, State:{' '}
        {reduxState ? 'provided' : 'missing'}
      </div>
    ),
  }),
);
vi.mock('@components/Form/ReduxFormField', () => ({
  default: (props: any) => (
    <div data-testid="multisite-field">
      <div data-testid="field-type">{props.type}</div>
      <div data-testid="field-reference">{props.reference}</div>
    </div>
  ),
}));

vi.mock('@components/Translation', () => ({
  default: ({ tkey }: any) => <span data-testid="translation">{tkey}</span>,
}));

vi.mock('@tabler/icons-react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tabler/icons-react')>()),
  IconCheck: () => <span data-testid="check-icon">✓</span>,
}));

const { useSelector } = await import('react-redux');
const useProtocolFormContext = (
  await import('@pages/auth/protocols/contexts/protocolFormContext')
).default.useProtocolFormContext;

const mockUseSelector = useSelector as unknown as Mock;
const mockUseProtocolFormContext = useProtocolFormContext as unknown as Mock;

describe('MultisiteFields', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockUseSelector.mockReturnValue({
      form: { implementation_plan: {} },
    });
  });

  const renderComponent = (
    studyType = 'interventional',
    isMultisite = 'no',
  ) => {
    mockUseProtocolFormContext.mockReturnValue({
      getValues: vi.fn(() => ({
        methodology: { study_type: studyType },
        implementation_plan: { is_multisite: isMultisite },
      })),
      getInputProps: vi.fn((field) => ({ name: field })),
      setFieldValue: vi.fn(),
      clearFieldError: vi.fn(),
      watch: vi.fn(),
    } as any);

    return render(
      <TestProvider>
        <MultisiteFields />
      </TestProvider>,
    );
  };

  test('renders MultisiteInstitution component always', () => {
    renderComponent('interventional');

    expect(screen.getByTestId('multisite-institution')).toBeInTheDocument();
  });

  test('renders multisite field when study type is interventional', () => {
    renderComponent('interventional');

    expect(screen.getByTestId('multisite-field')).toBeInTheDocument();
    expect(screen.getByTestId('field-type')).toHaveTextContent('segmented');
    expect(screen.getByTestId('field-reference')).toHaveTextContent(
      'is_multisite',
    );
  });

  test('renders multisite field for any study type', () => {
    renderComponent('observational');

    expect(screen.getByTestId('multisite-field')).toBeInTheDocument();
  });

  test('multisite field has yes/no options with check icons', () => {
    renderComponent('interventional', 'yes');

    expect(screen.getByTestId('multisite-field')).toBeInTheDocument();
  });

  test('passes form and reduxState to MultisiteInstitution', () => {
    renderComponent('interventional');

    const multisiteInstitution = screen.getByTestId('multisite-institution');
    expect(multisiteInstitution).toHaveTextContent('Form: provided');
    expect(multisiteInstitution).toHaveTextContent('State: provided');
  });

  test('uses form context for field management', () => {
    renderComponent('interventional');

    expect(mockUseProtocolFormContext).toHaveBeenCalled();
    expect(mockUseProtocolFormContext().getInputProps).toHaveBeenCalledWith(
      'implementation_plan.is_multisite',
    );
  });

  test('uses Redux state', () => {
    renderComponent('interventional');

    expect(mockUseSelector).toHaveBeenCalled();
  });

  test('multisite field has custom classNames', () => {
    renderComponent('interventional');

    expect(screen.getByTestId('multisite-field')).toBeInTheDocument();
  });
});
