import { TestProvider } from '@/tests/component/TestProvider';
import { IrcDocument } from '@/validations/irc.validation';
import { TPlatformConfiguration } from '@/validations/platform.validation';
import { UseFormReturnType } from '@mantine/form';
import PaymentProofFields from '@pages/auth/ircRegister/ircDocument/components/PaymentProofFields';
import { configureStore } from '@reduxjs/toolkit';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// ✅ Mock react-redux hooks
vi.mock('react-redux', async () => {
  const actual = await vi.importActual<any>('react-redux');
  return {
    ...actual,
    useDispatch: () => vi.fn(),
    useSelector: actual.useSelector,
  };
});

// ✅ Mock form
const mockForm = {
  getInputProps: vi.fn((name) => ({
    name,
    value: '',
    onChange: vi.fn(),
  })),
} as unknown as UseFormReturnType<IrcDocument>;

const settings: TPlatformConfiguration = {
  erc_name: 'Test IRC',
} as any;

const initialState = {
  followup: {
    pendingFields: [
      {
        field_name: 'paid_amount',
        updated_value: { paid_amount: '5000' },
        form_value: { paid_amount: '4000' },
      },
      {
        field_name: 'currency',
        updated_value: { currency: 'USD' },
        form_value: { currency: 'NPR' },
      },
    ],
    alreadyFixedFields: [
      {
        field_name: 'paid_amount',
        updated_value: { paid_amount: '4500' },
        form_value: { paid_amount: '4500' },
      },
      {
        field_name: 'currency',
        updated_value: { currency: 'EUR' },
        form_value: { currency: 'EUR' },
      },
    ],
  },
};

describe('PaymentProofFields', () => {
  let store: ReturnType<typeof configureStore>;

  beforeEach(() => {
    store = configureStore({
      reducer: {
        followup: (state = initialState.followup) => state,
        irc: (state = { myActiveIrc: null }) => state,
      },
    });
  });

  it('renders Paid Amount field and helper text', () => {
    render(
      <TestProvider>
        <Provider store={store}>
          <MemoryRouter>
            <PaymentProofFields form={mockForm} settings={settings} />
          </MemoryRouter>
        </Provider>
      </TestProvider>,
    );

    expect(screen.getByText(/Paid Amount/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Provide the total amount paid to the IRC/i),
    ).toBeInTheDocument();
  });

  it('renders file upload label and button', () => {
    render(
      <TestProvider>
        <Provider store={store}>
          <MemoryRouter>
            <PaymentProofFields form={mockForm} settings={settings} />
          </MemoryRouter>
        </Provider>
      </TestProvider>,
    );

    expect(
      screen.getByText(/ircRegisterDocument.step.payment_proof.label/i),
    ).toBeInTheDocument();

    expect(
      screen.getByText(/ircRegisterDocument.step.payment_proof.button/i),
    ).toBeInTheDocument();
  });
});
