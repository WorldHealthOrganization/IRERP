import { IProtocolForm } from '@/interface/protocol.interface';
import { TestProvider } from '@/tests/component/TestProvider';
import { UseFormReturnType } from '@mantine/form';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

vi.mock('@components/Form/Elements', () => ({
  __esModule: true,
  default: (props: any) => (
    <div data-testid={`form-element-${props.type}`}>
      {props.label ?? 'label'}
    </div>
  ),
}));

vi.mock(
  '@pages/auth/protocols/forms/components/sponserAndBudgetComponents/sponserShip/commponents/sponsorFields',
  () => ({
    __esModule: true,
    default: (props: any) => (
      <div data-testid={`sponsor-fields-${props.fieldPrefix ?? 'unknown'}`} />
    ),
  }),
);

vi.mock('@components/Form/ReduxFields/ReduxFormField', () => ({
  __esModule: true,
  default: (props: any) => (
    <div data-testid={`redux-form-field-${props.reference || 'unknown'}`}>
      {props.label ?? 'label'}
      {props.children}
    </div>
  ),
}));

// Fix: Mock ReduxFormGroupField properly with reference handling
vi.mock('@components/Form/ReduxFields/ReduxFormGroupField', () => ({
  __esModule: true,
  default: ({ children, label, reference }: any) => (
    <div data-testid="redux-form-group-field" data-reference={reference || ''}>
      <div data-testid="field-label">{label ?? 'label'}</div>
      <div data-testid="field-content">{children}</div>
    </div>
  ),
}));

vi.mock('@components/Form/ReduxFields/ReduxFieldBase', () => ({
  __esModule: true,
  default: ({ children }: any) => (
    <div data-testid="redux-field-base">{children}</div>
  ),
}));

vi.mock('@components/ViewComponents/hooks/useCommentForm', () => ({
  __esModule: true,
  default: () => ({
    comments: [],
    addComment: vi.fn(),
    loading: false,
  }),
}));

vi.mock('@hooks/useTranslation', () => ({
  __esModule: true,
  default: () => ({
    t: (key: string) => key ?? 'label',
  }),
}));

vi.mock(
  '@pages/auth/protocols/forms/components/sponserAndBudgetComponents/sponserShip/utils/currency.utils',
  () => ({
    getUniqueCurrencyOptions: vi.fn(() => [
      { value: 'USD', label: 'USD' },
      { value: 'EUR', label: 'EUR' },
    ]),
  }),
);

vi.mock(
  '@pages/auth/protocols/forms/components/sponserAndBudgetComponents/sponserShip/utils/sponsor',
  () => ({
    getEmptySponsor: vi.fn((type: string) => ({
      type,
      name: '',
      estimated_budget: '',
      estimated_budget_currency: 'USD',
    })),
  }),
);

const insertListItemSpy = vi.fn();
const setFieldValueSpy = vi.fn();
const watchSpy = vi.fn();
const getValuesSpy = vi.fn();
const keySpy = vi.fn((path: string) => path); // Add key function

vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  __esModule: true,
  default: {
    useProtocolFormContext: () =>
      ({
        getValues: getValuesSpy.mockReturnValue({
          sponsorship_budget: {
            is_self_sponsored: true,
            sponsors: [
              {
                type: 'primary',
                estimated_budget: '1000',
                estimated_budget_currency: 'USD',
              },
            ],
          },
        }),
        insertListItem: insertListItemSpy,
        setFieldValue: setFieldValueSpy,
        watch: watchSpy.mockImplementation((field, callback) => {
          if (
            field === 'sponsorship_budget.sponsors.0.estimated_budget_currency'
          ) {
            callback({ value: 'USD' });
          }
          return field; // Return something to prevent undefined
        }),
        getInputProps: vi.fn((key: string) => ({ value: '1000', name: key })),
        key: keySpy, // Add the key method
        values: {}, // Add values
        errors: {}, // Add errors
      }) as unknown as UseFormReturnType<IProtocolForm>,
  },
}));

vi.mock('react-redux', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-redux')>();
  return {
    ...actual,
    useSelector: vi.fn(() => ({
      form: {
        sponsorship_budget: {
          sponsors: [
            {
              type: 'primary',
              estimated_budget: '1000',
              estimated_budget_currency: 'USD',
            },
          ],
        },
      },
    })),
  };
});

// Import after mocks
import SponserShip from '@pages/auth/protocols/forms/components/sponserAndBudgetComponents/PrimarySponsor';

describe('SponserShip', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Reset getValues mock to return initial state
    getValuesSpy.mockReturnValue({
      sponsorship_budget: {
        is_self_sponsored: true,
        sponsors: [
          {
            type: 'primary',
            estimated_budget: '1000',
            estimated_budget_currency: 'USD',
          },
        ],
      },
    });
  });

  const renderComponent = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <SponserShip />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  it('renders primary sponsor section with correct labels', () => {
    renderComponent();

    expect(
      screen.getByText('protocols.steps.sponsorAndBudget.sponsorShip.title'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('protocols.steps.sponsorAndBudget.sponsorShip.subTitle'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('protocols.steps.sponsorAndBudget.sponsorShip.desc'),
    ).toBeInTheDocument();
  });

  it('renders ReduxFormGroupField with correct reference', () => {
    renderComponent();

    const formGroupField = screen.getByTestId('redux-form-group-field');
    expect(formGroupField).toBeInTheDocument();
    expect(formGroupField).toHaveAttribute('data-reference', 'primary_sponsor');
  });

  it('renders currency amount form element', () => {
    renderComponent();

    expect(
      screen.getByTestId('form-element-currency-amount'),
    ).toBeInTheDocument();
  });

  it('sets type to primary if sponsors exist', () => {
    // Mock getValues to return existing sponsor
    getValuesSpy.mockReturnValue({
      sponsorship_budget: {
        is_self_sponsored: true,
        sponsors: [
          {
            type: 'secondary',
            estimated_budget: '1000',
            estimated_budget_currency: 'USD',
          },
        ],
      },
    });

    renderComponent();

    expect(setFieldValueSpy).toHaveBeenCalledWith(
      'sponsorship_budget.sponsors.0.type',
      'primary',
    );
  });

  it('watches primary sponsor currency changes', () => {
    renderComponent();

    expect(watchSpy).toHaveBeenCalledWith(
      'sponsorship_budget.sponsors.0.estimated_budget_currency',
      expect.any(Function),
    );
  });

  it('does not update secondary sponsors if only one sponsor exists', () => {
    // Mock getValues to return single sponsor
    getValuesSpy.mockReturnValue({
      sponsorship_budget: {
        is_self_sponsored: true,
        sponsors: [
          {
            type: 'primary',
            estimated_budget: '1000',
            estimated_budget_currency: 'USD',
          },
        ],
      },
    });

    renderComponent();

    const currencyChangeCallback = watchSpy.mock.calls.find(
      (call) =>
        call[0] === 'sponsorship_budget.sponsors.0.estimated_budget_currency',
    )?.[1];

    setFieldValueSpy.mockClear();

    if (currencyChangeCallback) {
      currencyChangeCallback({ value: 'EUR' });
    }

    // Should not update any secondary sponsor currencies since there are none
    const secondaryCurrencyCalls = setFieldValueSpy.mock.calls.filter((call) =>
      call[0].includes('sponsors.1'),
    );
    expect(secondaryCurrencyCalls).toHaveLength(0);
  });

  it('watches is_self_sponsored field', () => {
    renderComponent();

    expect(watchSpy).toHaveBeenCalledWith(
      'sponsorship_budget.is_self_sponsored',
    );
  });
});
