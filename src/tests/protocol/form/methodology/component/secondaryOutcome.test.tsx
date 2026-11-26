import { selectProtocol } from '@/redux/slices/protocol.slice';
import { TestProvider } from '@/tests/component/TestProvider';
import { fireEvent, render, screen } from '@testing-library/react';
import { useSelector } from 'react-redux';
import { vi, type Mock } from 'vitest';

vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

vi.mock('@hooks/useTranslation', () => ({
  __esModule: true,
  default: () => ({ t: (k: string) => `translated:${k}` }),
}));

vi.mock('@components/Form', () => ({
  __esModule: true,
  default: (_props: any) => <div data-testid="form-generator">FORMGEN</div>,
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

// Mock ReduxFormField so the real comment wiring (which needs route params) is not rendered
vi.mock('@components/Form/ReduxFormField', () => ({
  __esModule: true,
  default: (props: any) => (
    <div data-testid={`redux-form-field-${props.reference}`}>{props.label}</div>
  ),
}));

vi.mock('react-redux', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-redux')>();
  return {
    ...actual,
    useSelector: vi.fn((selector: any) => {
      if (selector === selectProtocol) {
        return { form: { methodology: {} } };
      }
      return undefined;
    }),
  };
});

const mockedUseSelector = useSelector as unknown as Mock;

let currentValues = {
  methodology: { secondary_outcomes: [] as any[] | undefined },
};
const insertListItemSpy = vi.fn();
const removeListItemSpy = vi.fn();
const setFieldValueSpy = vi.fn();

vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  __esModule: true,
  default: {
    useProtocolFormContext: () => ({
      getValues: () => currentValues,
      get values() {
        return currentValues;
      },
      insertListItem: insertListItemSpy,
      removeListItem: removeListItemSpy,
      setFieldValue: setFieldValueSpy,
      key: (k: string) => `key:${k}`,
      getInputProps: (name: string) => ({ value: '', name }),
      watch: vi.fn(),
    }),
  },
}));

import SecondaryOutcome from '@pages/auth/protocols/forms/components/methodologyComponents/secondaryOutcome';

describe('SecondaryOutcome', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    currentValues = { methodology: { secondary_outcomes: [] } };
    mockedUseSelector.mockReturnValue({
      form: { methodology: currentValues.methodology },
    });
  });

  const renderComponent = () =>
    render(
      <TestProvider>
        <SecondaryOutcome />
      </TestProvider>,
    );

  test('renders title and description translations and Add button', () => {
    renderComponent();

    expect(
      screen.getByText('protocols.steps.methodology.secondaryOutcome.title'),
    ).toBeInTheDocument();

    expect(
      screen.getByText('protocols.steps.methodology.secondaryOutcome.desc'),
    ).toBeInTheDocument();

    const addButton = screen.getByRole('button', {
      name: /protocols.steps.methodology.secondaryOutcome.btnText/i,
    });
    expect(addButton).toBeInTheDocument();
    expect(addButton).not.toBeDisabled();
  });

  test('clicking Add button calls insertListItem when there are no items', () => {
    renderComponent();

    const addButton = screen.getByRole('button', {
      name: /protocols.steps.methodology.secondaryOutcome.btnText/i,
    });

    fireEvent.click(addButton);

    expect(insertListItemSpy).toHaveBeenCalledTimes(1);
    expect(insertListItemSpy).toHaveBeenCalledWith(
      'methodology.secondary_outcomes',
      {
        type: 'secondary',
        name: '',
        method: '',
        time_frame: '',
      },
    );
  });

  test('Add button becomes disabled when 5 items exist', () => {
    currentValues = {
      methodology: {
        secondary_outcomes: [1, 2, 3, 4, 5],
      },
    };
    mockedUseSelector.mockReturnValue({
      form: { methodology: currentValues.methodology },
    });

    renderComponent();

    const addButton = screen.getByRole('button', {
      name: /protocols.steps.methodology.secondaryOutcome.btnText/i,
    });
    expect(addButton).toBeDisabled();
  });

  test('renders existing secondary outcome items and clicking remove calls removeListItem', () => {
    currentValues = {
      methodology: {
        secondary_outcomes: [{}, {}],
      },
    };
    mockedUseSelector.mockReturnValue({
      form: { methodology: currentValues.methodology },
    });

    renderComponent();

    const svgs = document.querySelectorAll('svg');
    if (svgs.length > 0) {
      const svg = svgs[0];
      const parentButton = svg.closest('button') as HTMLButtonElement | null;
      if (parentButton) {
        fireEvent.click(parentButton);
      }
    } else {
      const allButtons = screen.getAllByRole('button');
      if (allButtons.length >= 2) {
        fireEvent.click(allButtons[allButtons.length - 2]);
      }
    }

    expect(removeListItemSpy).toHaveBeenCalled();
  });
});
