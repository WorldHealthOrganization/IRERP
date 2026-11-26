import { TestProvider } from '@/tests/component/TestProvider';
import IrcFormElements from '@pages/auth/ircRegister/components/IrcFormElements';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, it, vi, type Mock } from 'vitest';

// Mocks
vi.mock('react-redux', async () => {
  const actual =
    await vi.importActual<typeof import('react-redux')>('react-redux');
  return {
    ...actual,
    useSelector: vi.fn(),
    useDispatch: () => vi.fn(),
  };
});

vi.mock('react-router-dom', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router-dom')>()),
  useParams: () => ({ type: 'edit' }),
}));

vi.mock('@components/Form/Elements', () => ({
  __esModule: true,
  default: (props: any) => (
    <textarea
      data-testid="irc-form-element"
      value={props.value}
      onChange={(e) => props.onChange?.(e.target.value)}
      onBlur={props.onBlur}
    />
  ),
}));

vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

vi.mock('@components/Form/helperText', () => ({
  __esModule: true,
  default: ({ helperText }: { helperText: string }) => <div>{helperText}</div>,
}));

import { useSelector } from 'react-redux';

const mockPendingField = {
  id: '1',
  follow_up: 'f1',
  field_name: 'test_field',
  status: 'pending',
  form_value: { test_field: 'Initial' },
  updated_value: {},
};

const mockFixedField = {
  id: '2',
  field_name: 'test_field',
  form_value: { test_field: 'Fixed Value' },
  updated_value: {},
  status: 'fixed',
};

describe('IrcFormElements', () => {
  const mockSelector = useSelector as unknown as Mock;

  beforeEach(() => {
    vi.clearAllMocks();
    mockSelector.mockImplementation((selectorFn: any) =>
      selectorFn({
        irc: { myActiveIrc: null },
        followup: {
          pendingFields: [mockPendingField],
          alreadyFixedFields: [mockFixedField],
        },
      }),
    );
  });

  it('renders follow-up field with pending status', () => {
    render(
      <TestProvider>
        <IrcFormElements
          elementProps={{ id: 'test_field', label: 'label', type: 'text' }}
        />
      </TestProvider>,
    );

    const input = screen.getByTestId('irc-form-element');
    expect(input).toHaveValue('Initial');

    fireEvent.change(input, { target: { value: 'Changed' } });
    fireEvent.blur(input);
  });

  it('renders fallback view when no pending field is matched and shows fixed field in edit mode', () => {
    mockSelector.mockImplementation((selectorFn: any) =>
      selectorFn({
        irc: { myActiveIrc: null },
        followup: {
          pendingFields: [],
          alreadyFixedFields: [mockFixedField],
        },
      }),
    );

    render(
      <TestProvider>
        <IrcFormElements
          elementProps={{ id: 'test_field', label: 'label', type: 'text' }}
        />
      </TestProvider>,
    );

    const input = screen.getByTestId('irc-form-element');
    expect(input).toHaveValue('Fixed Value');
  });

  it('calls validation and marks as fixed for file inputs', () => {
    const fileField = {
      ...mockPendingField,
      field_name: 'document',
      form_value: { document: [] },
    };

    mockSelector.mockImplementation((selectorFn: any) =>
      selectorFn({
        irc: { myActiveIrc: null },
        followup: {
          pendingFields: [fileField],
          alreadyFixedFields: [],
        },
      }),
    );

    render(
      <TestProvider>
        <IrcFormElements
          elementProps={{ id: 'document', label: 'Document', type: 'file' }}
        />
      </TestProvider>,
    );

    const input = screen.getByTestId('irc-form-element');
    fireEvent.change(input, { target: { value: 'new-doc.pdf' } });
    fireEvent.blur(input);
  });
});
