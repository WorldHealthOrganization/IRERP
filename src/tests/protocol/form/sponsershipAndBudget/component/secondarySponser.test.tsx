// SecondarySponsor.test.tsx
import { selectProtocol } from '@/redux/slices/protocol.slice';
import { TestProvider } from '@/tests/component/TestProvider';
import { fireEvent, render, screen } from '@testing-library/react';
import { useSelector } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { vi, type Mock } from 'vitest';

vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

vi.mock('@components/Form/ReduxFields/ReduxFormGroupField', () => ({
  __esModule: true,
  default: (props: any) => (
    <div data-testid="redux-form-group-field">
      <div data-testid="redux-form-label">{props.label}</div>
      <div data-testid="redux-form-children">{props.children}</div>
    </div>
  ),
}));

vi.mock('@components/Form/ReduxFormField', () => ({
  __esModule: true,
  default: (props: any) => (
    <div data-testid={`redux-form-field-${props.reference}`}>
      {props.label}
      {props.children}
    </div>
  ),
}));

vi.mock('@components/Form/Elements', () => ({
  __esModule: true,
  default: (props: any) => (
    <div data-testid={`form-element-${props.type}`}>{props.label}</div>
  ),
}));

vi.mock(
  '@pages/auth/protocols/forms/components/sponsorAndBudgetComponents/commponents/sponsorFields',
  () => ({
    __esModule: true,
    default: (props: any) => (
      <div data-testid={`sponsor-fields-${props.fieldPrefix || 'unknown'}`} />
    ),
  }),
);

// Mock Mantine components that depend on theme internals (ActionIcon and Button).
// Keep all other Mantine exports intact by using importOriginal.
vi.mock('@mantine/core', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@mantine/core')>();
  return {
    ...actual,
    // render ActionIcon as a plain button (preserve onClick)
    ActionIcon: Object.assign(
      (props: any) => {
        // keep children and other props, but render as simple button
        const { children, onClick, 'data-testid': dt } = props;
        return (
          <button
            data-testid={dt || 'mock-actionicon'}
            onClick={onClick}
            type="button"
            aria-label={props['aria-label'] || undefined}
          >
            {children}
          </button>
        );
      },
      { extend: actual.ActionIcon.extend },
    ),
    // render Button as a native button to preserve role and label matching
    Button: Object.assign(
      (props: any) => {
        const { children, onClick, 'data-testid': dt } = props;
        return (
          <button
            data-testid={dt || 'mock-button'}
            onClick={onClick}
            type="button"
          >
            {children}
          </button>
        );
      },
      { extend: actual.Button.extend },
    ),
  };
});

let currentFormValues = {
  sponsorship_budget: {
    is_secondary_sponsor: false,
    sponsors: [] as any[],
  },
};

const insertListItemSpy = vi.fn();
const removeListItemSpy = vi.fn();
const setFieldValueSpy = vi.fn();

vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  __esModule: true,
  default: {
    useProtocolFormContext: () => ({
      getValues: () => currentFormValues,
      insertListItem: insertListItemSpy,
      removeListItem: removeListItemSpy,
      setFieldValue: setFieldValueSpy,
      values: currentFormValues,
      getInputProps: (key: string) => ({ value: '', name: key }),
      key: (k: string) => `key:${k}`,
      watch: vi.fn(),
    }),
  },
}));

vi.mock('react-redux', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-redux')>();
  return {
    ...actual,
    useSelector: vi.fn((selector: any) => {
      if (selector === selectProtocol) {
        return {
          form: { sponsorship_budget: currentFormValues.sponsorship_budget },
        };
      }
      return undefined;
    }),
  };
});

const mockedUseSelector = useSelector as unknown as Mock;

import SecondarySponsor from '@pages/auth/protocols/forms/components/sponserAndBudgetComponents/secondarySponser';

describe('SecondarySponsor', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    currentFormValues = {
      sponsorship_budget: {
        is_secondary_sponsor: false,
        sponsors: [],
      },
    };
    mockedUseSelector.mockReturnValue({
      form: { sponsorship_budget: currentFormValues.sponsorship_budget },
    });
  });

  const renderComponent = () =>
    render(
      <TestProvider>
        <MemoryRouter>
          <SecondarySponsor />
        </MemoryRouter>
      </TestProvider>,
    );

  it('does not render secondary sponsors area when is_secondary_sponsor is false', () => {
    renderComponent();
    expect(screen.getByTestId('redux-form-group-field')).toBeInTheDocument();
    expect(
      screen.queryByText(
        'protocols.steps.sponsorAndBudget.secondarySponsor.btnText',
      ),
    ).not.toBeInTheDocument();
  });

  it('inserts a secondary sponsor automatically when is_secondary_sponsor becomes true and one primary sponsor exists', () => {
    currentFormValues = {
      sponsorship_budget: {
        is_secondary_sponsor: true,
        sponsors: [{ estimated_budget_currency: 'USD' }],
      },
    };
    mockedUseSelector.mockReturnValue({
      form: { sponsorship_budget: currentFormValues.sponsorship_budget },
    });

    renderComponent();

    expect(insertListItemSpy).toHaveBeenCalledTimes(1);
    expect(insertListItemSpy).toHaveBeenCalledWith(
      'sponsorship_budget.sponsors',
      expect.any(Object),
    );
  });

  it('clicking Add Secondary Sponsor button calls insertListItem (only counts the click)', () => {
    currentFormValues = {
      sponsorship_budget: {
        is_secondary_sponsor: true,
        sponsors: [{ estimated_budget_currency: 'USD' }],
      },
    };
    mockedUseSelector.mockReturnValue({
      form: { sponsorship_budget: currentFormValues.sponsorship_budget },
    });

    renderComponent();

    // clear calls caused by auto-insert in useEffect so we count only the click
    insertListItemSpy.mockClear();

    const addBtn = screen.getByRole('button', {
      name: /protocols.steps.sponsorAndBudget.secondarySponsor.btnText/i,
    });
    fireEvent.click(addBtn);

    expect(insertListItemSpy).toHaveBeenCalledTimes(1);
    expect(insertListItemSpy).toHaveBeenCalledWith(
      'sponsorship_budget.sponsors',
      expect.any(Object),
    );
  });

  it('synchronizes secondary sponsor currency to primary sponsor currency', () => {
    currentFormValues = {
      sponsorship_budget: {
        is_secondary_sponsor: true,
        sponsors: [
          { estimated_budget_currency: 'USD' },
          { estimated_budget_currency: 'EUR' },
          { estimated_budget_currency: 'EUR' },
        ],
      },
    };
    mockedUseSelector.mockReturnValue({
      form: { sponsorship_budget: currentFormValues.sponsorship_budget },
    });

    renderComponent();

    expect(setFieldValueSpy).toHaveBeenCalled();
    expect(setFieldValueSpy).toHaveBeenCalledWith(
      'sponsorship_budget.sponsors.1.estimated_budget_currency',
      'USD',
    );
    expect(setFieldValueSpy).toHaveBeenCalledWith(
      'sponsorship_budget.sponsors.2.estimated_budget_currency',
      'USD',
    );
  });
});
