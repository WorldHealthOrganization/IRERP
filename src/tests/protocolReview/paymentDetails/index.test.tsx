import { ROLES } from '@/constants/protocols';
import { IPaymentFields } from '@/interface/protocol.interface';
import { initialProtocolState } from '@/redux/initialStates';
import {
  resetProtocolView,
  setProtocolView,
} from '@/redux/slices/protocol.slice';
import { store } from '@/redux/store';
import { TestProvider } from '@/tests/component/TestProvider';
import ProtocolReviewPaymentDetails from '@pages/auth/protocolReview/reviewPages/paymentDetails';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { deepCopy } from '@utils/objectUtils';
import { beforeAll, beforeEach, describe, expect, vi } from 'vitest';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

const mockUseProtocolReviewUtils = vi.fn();
const mockUseFetch = vi.fn();
const mockMutate = vi.fn();

vi.mock('@pages/auth/protocolReview/hooks/useIsLeadSecretary', () => ({
  default: () => true,
}));
vi.mock('@pages/auth/protocolReview/hooks/useProtocolReviewUtils', () => ({
  default: (...args: unknown[]) => mockUseProtocolReviewUtils(...args),
}));

vi.mock('@pages/auth/settings/platformConfig/hooks/AppSetting', () => ({
  useAppSettings: () => ({ settings: { protocol_payment_required: true } }),
}));

vi.mock('@hooks/comments/useInitializeComments', () => ({
  useInitializeComments: () => {},
}));

vi.mock('@hooks/useFetch', () => ({
  default: (...args: unknown[]) => mockUseFetch(...args),
}));

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...actual,
    ScrollRestoration: () => null,
  };
});

vi.mock('@pages/auth/protocolReview/hooks/useRole', () => ({
  default: () => [
    ROLES.SUBMITTER,
    {
      can_comment: false,
      can_delete: false,
      can_read: false,
      can_update: false,
      can_write: false,
      can_read_comment: false,
      can_update_field: false,
    },
  ],
}));

const defaultProtocolData = {
  about: { assigned_irc: 1 },
  routing: { assigned_irc: '1' },
  research_team: { is_student_research: false },
  sponsorship_budget: {
    is_self_sponsored: 'yes',
    total_budget_currency: 'NPR',
  },
  review_and_approval: { has_assigned_ms: false },
  summary: { status: '', is_amendment: false },
  payment: {
    payment_method: '',
    payment_status: '',
    transaction_amount: null,
    currency: '',
    transaction_date: null,
    remarks: '',
    payment_proof: [],
    protocol_submission_fee: 1000,
    protocol_submission_fee_remarks: 'fee remarks',
  },
};

function setPaymentRedux(payment: Partial<IPaymentFields>) {
  const form = deepCopy(initialProtocolState.form);
  form.payment = { ...form.payment, ...payment } as IPaymentFields;
  store.dispatch(setProtocolView(form));
}

function renderPage() {
  return render(
    <TestProvider>
      <MemoryRouter
        initialEntries={['/auth/protocol-review/submission/1/payment']}
      >
        <Routes>
          <Route
            path="/auth/protocol-review/:type/:id/:step"
            element={<ProtocolReviewPaymentDetails />}
          />
        </Routes>
      </MemoryRouter>
    </TestProvider>,
  );
}

describe('ProtocolReviewPaymentDetails', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    store.dispatch(resetProtocolView());
    mockUseProtocolReviewUtils.mockReturnValue({
      currentRole: ROLES.PRINCIPAL_INVESTIGATOR,
      protocol: deepCopy(defaultProtocolData),
      isLoading: false,
      isProtocolFeeRequired: true,
      isSubmitterRole: false,
    });
    mockUseFetch.mockImplementation((url: string, method?: string) => {
      if (method === 'post') {
        return { mutate: mockMutate, isPending: false };
      }
      if (url.includes('/configure-bank-details/')) {
        return {
          data: {
            data: {
              results: [
                {
                  id: 1,
                  bank_name: 'NIC Asia Bank',
                  account_name: 'Test IRC',
                  account_number: '0000000000',
                  account_qr: null,
                },
              ],
            },
          },
        };
      }
      if (url.includes('/protocols/payment/calculate-fee/')) {
        return {
          data: { data: { submission_fee: 1000, remarks: 'fee remarks' } },
        };
      }
      return { data: undefined };
    });
  });

  it('renders the editable payment form for a researcher when payment is unpaid', async () => {
    setPaymentRedux({ payment_method: { value: '' } });
    // No payment record yet, so the researcher can pay
    mockUseProtocolReviewUtils.mockReturnValue({
      currentRole: ROLES.PRINCIPAL_INVESTIGATOR,
      protocol: { ...deepCopy(defaultProtocolData), payment: undefined },
      isLoading: false,
      isProtocolFeeRequired: true,
      isSubmitterRole: true,
    });

    renderPage();

    expect(
      await screen.findByText(
        'protocolReview.tabs.payment.paymentSubmission.title',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText('NIC Asia Bank')).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: 'protocolReview.tabs.payment.paymentSubmission.submit',
      }),
    ).toBeInTheDocument();
  });

  it('renders the read-only payment view for a reviewer role', () => {
    mockUseProtocolReviewUtils.mockReturnValue({
      currentRole: ROLES.REVIEWER,
      protocol: deepCopy(defaultProtocolData),
      isLoading: false,
      isProtocolFeeRequired: true,
    });
    setPaymentRedux({ payment_method: { value: 'bank_transfer' } });

    renderPage();

    expect(
      screen.queryByText('protocolReview.tabs.payment.paymentSubmission.title'),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText('protocolReview.tabs.payment.title'),
    ).toBeInTheDocument();
  });
});
