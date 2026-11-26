import SidebarCommonNav from '@/layouts/auth/components/SidebarCommonNav';
import SidebarIrcSection from '@/layouts/auth/components/SidebarIrcSection';
import ConfigureReviewerPayment from '@/pages/auth/ircReview/components/ConfigureReviewerPayment';
import ReviewerPaymentSummary from '@/pages/auth/protocolReview/reviewPages/reviewAndApproval/reviewSummary/components/protocolReviewers/components/ReviewerPaymentSummary';
import ReviewerPaymentsRedirect from '@/pages/auth/reviewerPayments';
import Reviewers from '@/pages/auth/reviewers';
import useReviewerScope from '@/pages/auth/reviewers/hooks/useReviewerScope';
import PayReviewersModal from '@/pages/auth/reviewerPayments/components/PayReviewersModal';
import ReviewerPayablesSection from '@/pages/auth/reviewerPayments/components/ReviewerPayablesSection';
import RevertPayoutModal from '@/pages/auth/reviewerPayments/components/RevertPayoutModal';
import useReviewerPaymentScope from '@/pages/auth/reviewerPayments/hooks/useReviewerPaymentScope';
import { formatNpr } from '@/pages/auth/reviewerPayments/reviewerPayments.constants';
import theme from '@/theme';
import { TestProvider } from '@/tests/component/TestProvider';
import useFetch from '@hooks/useFetch';
import cax from '@libs/cax';
import downloadAuthFile from '@libs/downloadAuthFile';
import {
  downloadExcel,
  IExportOption,
} from '@/pages/auth/reviewers/components/ExportExcelButton';
import { DEFAULT_THEME, mergeMantineTheme } from '@mantine/core';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { vi, type Mock } from 'vitest';
import { PROTOCOL_REVIEW_STATUS } from '@/constants/protocols';
import type { ComponentProps } from 'react';

vi.mock('@hooks/useFetch');
vi.mock('@libs/cax');
// Mantine Menu dropdowns time out in jsdom: render each export option as a
// button that runs the real download
vi.mock('@/pages/auth/reviewers/components/ExportExcelButton', async (orig) => {
  const actual =
    await orig<
      typeof import('@/pages/auth/reviewers/components/ExportExcelButton')
    >();
  return {
    ...actual,
    default: ({ options }: { options: IExportOption[] }) => (
      <div data-testid="export-menu">
        {options.map((option) => (
          <button
            key={option.label}
            type="button"
            onClick={() => actual.downloadExcel(option)}
          >
            {option.label}
          </button>
        ))}
      </div>
    ),
  };
});
vi.mock('@libs/downloadAuthFile');
vi.mock('@/pages/auth/reviewerPayments/hooks/useReviewerPaymentScope');
vi.mock('@/pages/auth/reviewers/hooks/useReviewerScope');
vi.mock('@pages/auth/protocolReview/hooks/useProtocolReviewUtils', () => ({
  default: () => ({ isReviewerRole: false }),
}));

// Components take a full resolved theme, as from useMantineTheme()
const mockTheme = mergeMantineTheme(DEFAULT_THEME, theme);

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

function renderAt(path: string, element: React.ReactNode, route = '*') {
  return render(
    <TestProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={route} element={element} />
        </Routes>
      </MemoryRouter>
    </TestProvider>,
  );
}

const scope = (overrides = {}) => ({
  isLoading: false,
  canView: true,
  canPay: true,
  isReady: true,
  ircId: '7',
  fromMonth: '2026-09',
  toMonth: '2026-09',
  ...overrides,
});

const mutation = () => ({ mutate: vi.fn(), isPending: false });

const mockFetch = (results: object[] = [], extra: object = {}) => {
  const mutate = mutation();
  // Stable objects, like react-query's cached results
  const query = {
    data: { code: 200, data: { results, count: results.length, ...extra } },
    isLoading: false,
    isFetching: false,
    isRefetching: false,
    isError: false,
    refetch: vi.fn(),
  };
  (useFetch as unknown as Mock).mockImplementation(((
    _url: string,
    method: string,
  ) => (method === 'get' ? query : mutate)) as unknown as typeof useFetch);
  return mutate;
};

describe('Reviewer payments sidebar', () => {
  it('has no separate Reviewer Payments link for account users', () => {
    renderAt(
      '/auth/dashboard',
      <SidebarCommonNav
        isSuperAdmin={false}
        isAccountUser={true}
        accountIrcs={[{ id: 5, name: 'IRC Five' }]}
        theme={mockTheme}
      />,
    );
    expect(
      screen.queryByRole('link', { name: 'Reviewer Payments' }),
    ).toBeNull();
    expect(screen.getByRole('link', { name: 'Reviewers' })).toHaveAttribute(
      'href',
      '/auth/reviewers?irc=5',
    );
  });

  it('gives secretaries and secretary admins a single Reviewers link', () => {
    const irc = (id: number, role: string) => ({
      irc: { id, name: `IRC ${id}`, is_draft: false, irc_status: 'active' },
      role,
    });
    renderAt(
      '/auth/dashboard',
      <SidebarIrcSection
        // @ts-expect-error minimal IRC shape for the test
        myIrcs={[irc(1, 'secretary'), irc(2, 'secretary_admin')]}
        settings={{ erc_name: 'IRC' }}
        theme={mockTheme}
      />,
    );
    expect(
      screen.queryByRole('link', { name: 'Reviewer Payments' }),
    ).toBeNull();
    expect(
      screen
        .getAllByRole('link', { name: 'Reviewers' })
        .map((link) => link.getAttribute('href')),
    ).toEqual(['/auth/reviewers?irc=1', '/auth/reviewers?irc=2']);
  });
});

const reviewerScope = (overrides = {}) => ({
  isSuperAdmin: false,
  isIrcAdmin: false,
  canView: true,
  isLoading: false,
  isReady: true,
  ircId: '7',
  ...overrides,
});

const reviewerRow = (id: number, overrides = {}) => ({
  irc_id: 7,
  irc_name: 'IRC Alpha',
  profile_id: id,
  name: `Reviewer ${id}`,
  email: `r${id}@example.com`,
  is_irc_member: true,
  total_protocols: 2,
  in_progress_count: 0,
  completed_count: 2,
  last_assigned_date: '2026-09-01',
  pending_count: 2,
  pending_amount: '3000.00',
  paid_count: 0,
  paid_amount: '0.00',
  has_bank_details: true,
  ...overrides,
});

const payable = (id: number, overrides = {}) => ({
  id,
  irc: 7,
  irc_name: 'IRC Alpha',
  protocol: 10 + id,
  protocol_num: `P-00${id}`,
  scientific_title: `Study ${id}`,
  reviewer: 42,
  reviewer_name: 'Alice',
  cycle_type: 'initial',
  cycle_type_display: 'Initial Submission',
  amount: '1500.00',
  submitted_date: '2026-09-10',
  period: '2026-09-01',
  status: 'pending',
  payout: null,
  paid_date: null,
  payment_reference: null,
  ...overrides,
});

function LocationProbe() {
  const location = useLocation();
  return (
    <div data-testid="location">{location.pathname + location.search}</div>
  );
}

describe('Reviewers list with payments', () => {
  const PATH = '/auth/reviewers?irc=7&from_month=2026-09&to_month=2026-09';

  beforeEach(() => {
    (useReviewerScope as unknown as Mock).mockReturnValue(reviewerScope());
  });

  it('shows no payment columns or actions without payment access (IRC admin, super admin)', () => {
    (useReviewerPaymentScope as unknown as Mock).mockReturnValue(
      scope({ canView: false, canPay: false, isReady: false }),
    );
    mockFetch([reviewerRow(1)]);
    renderAt(PATH, <Reviewers />);
    expect(screen.getByText('Reviewer 1')).toBeInTheDocument();
    expect(screen.queryByText('Unpaid')).toBeNull();
    expect(screen.queryByTestId('payment-stats')).toBeNull();
    expect(screen.queryByTestId('pay-selected')).toBeNull();
    expect(screen.queryByRole('tab')).toBeNull();
  });

  it('lets account users see payments and pay reviewers in bulk', () => {
    (useReviewerPaymentScope as unknown as Mock).mockReturnValue(scope());
    mockFetch(
      [
        reviewerRow(1),
        reviewerRow(2, { pending_count: 0, pending_amount: '0' }),
      ],
      {
        payment_stats: {
          reviewers: 2,
          pending_count: 2,
          pending_amount: '3000.00',
          paid_count: 1,
          paid_amount: '1500.00',
        },
        can_pay: true,
      },
    );
    renderAt(PATH, <Reviewers />);
    expect(screen.getByText('Unpaid')).toBeInTheDocument();
    expect(screen.getByTestId('payment-stats')).toHaveTextContent(
      formatNpr('3000.00'),
    );
    const payButton = screen.getByTestId('pay-selected');
    expect(payButton).toBeDisabled();
    expect(screen.getByTestId('select-reviewer-2')).toBeDisabled();
    fireEvent.click(screen.getByTestId('select-reviewer-1'));
    expect(payButton).not.toBeDisabled();
    expect(vi.mocked(useFetch)).toHaveBeenCalledWith(
      'reports/irc-reviewers',
      'get',
      expect.objectContaining({ enabled: true }),
      'irc=7&from_month=2026-09&to_month=2026-09',
    );
  });

  it('is read-only for secretaries', () => {
    (useReviewerPaymentScope as unknown as Mock).mockReturnValue(
      scope({ canPay: false }),
    );
    mockFetch([reviewerRow(1)], { can_pay: false });
    renderAt(PATH, <Reviewers />);
    expect(screen.getByText('Unpaid')).toBeInTheDocument();
    expect(screen.queryByTestId('pay-selected')).toBeNull();
    expect(screen.queryByTestId('select-reviewer-1')).toBeNull();
    expect(screen.getByTestId('export-menu')).toBeInTheDocument();
    expect(screen.getByText('Payout history')).toBeInTheDocument();
  });

  it('shows when the IRC has turned reviewer payment off', () => {
    (useReviewerPaymentScope as unknown as Mock).mockReturnValue(scope());
    mockFetch([reviewerRow(1)], {
      can_pay: true,
      reviewer_payment_enabled: false,
      reviewer_payment_amount: '1500.00',
    });
    renderAt(PATH, <Reviewers />);
    expect(screen.getByTestId('payment-setting-off')).toHaveTextContent(
      'Reviewer payment is turned off for this IRC',
    );
    expect(screen.queryByTestId('payment-setting-on')).toBeNull();
    // Earlier unpaid reviews can still be paid
    expect(screen.getByTestId('pay-selected')).toBeInTheDocument();
  });

  it('shows the amount per review when reviewer payment is on', () => {
    (useReviewerPaymentScope as unknown as Mock).mockReturnValue(
      scope({ canPay: false }),
    );
    mockFetch([reviewerRow(1)], {
      can_pay: false,
      reviewer_payment_enabled: true,
      reviewer_payment_amount: '1500.00',
    });
    renderAt(PATH, <Reviewers />);
    expect(screen.getByTestId('payment-setting-on')).toHaveTextContent(
      `Reviewer payment: on, ${formatNpr('1500.00')} per review.`,
    );
    expect(screen.queryByTestId('payment-setting-off')).toBeNull();
  });

  it('does not show the payment setting without payment access', () => {
    (useReviewerPaymentScope as unknown as Mock).mockReturnValue(
      scope({ canView: false, canPay: false, isReady: false }),
    );
    mockFetch([reviewerRow(1)], { reviewer_payment_enabled: false });
    renderAt(PATH, <Reviewers />);
    expect(screen.queryByTestId('payment-setting-off')).toBeNull();
    expect(screen.queryByTestId('payment-setting-on')).toBeNull();
  });

  it('uses one period for the whole page, with a hint and Clear Filters', () => {
    (useReviewerPaymentScope as unknown as Mock).mockReturnValue(scope());
    mockFetch([reviewerRow(1)]);
    render(
      <TestProvider>
        <MemoryRouter initialEntries={[`${PATH}&include_earlier=true`]}>
          <Routes>
            <Route
              path="*"
              element={
                <>
                  <Reviewers />
                  <LocationProbe />
                </>
              }
            />
          </Routes>
        </MemoryRouter>
      </TestProvider>,
    );
    expect(screen.getByTestId('period-filter')).toBeInTheDocument();
    expect(screen.queryByPlaceholderText('Assigned Year')).toBeNull();
    expect(screen.getByTestId('period-hint')).toHaveTextContent(
      'Period (Sep 2026): review counts by assigned date, payments by review-submitted date.',
    );
    expect(screen.getByTestId('include-earlier')).not.toBeDisabled();
    fireEvent.click(screen.getByTestId('clear-filters'));
    // The IRC stays, everything else is cleared
    expect(screen.getByTestId('location')).toHaveTextContent(
      /^\/auth\/reviewers\?irc=7$/,
    );
  });

  it('turns off "include earlier" without a start month', () => {
    (useReviewerPaymentScope as unknown as Mock).mockReturnValue(
      scope({ fromMonth: undefined, toMonth: undefined }),
    );
    mockFetch([reviewerRow(1)]);
    renderAt('/auth/reviewers?irc=7', <Reviewers />);
    expect(screen.getByTestId('include-earlier')).toBeDisabled();
    expect(screen.getByTestId('period-hint')).toHaveTextContent('All time');
    // No filter set: nothing to clear
    expect(screen.queryByTestId('clear-filters')).toBeNull();
  });

  it('redirects the old Reviewer Payments link to the reviewer list', () => {
    render(
      <MemoryRouter
        initialEntries={['/auth/reviewer-payments?irc=7&tab=payments']}
      >
        <Routes>
          <Route
            path="/auth/reviewer-payments"
            element={<ReviewerPaymentsRedirect />}
          />
          <Route path="/auth/reviewers" element={<LocationProbe />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByTestId('location')).toHaveTextContent(
      '/auth/reviewers?irc=7',
    );
    expect(screen.getByTestId('location')).not.toHaveTextContent('tab=');
  });
});

describe('Reviewer detail payments (protocol-wise)', () => {
  it('lets account users mark one protocol paid or pay selected ones', () => {
    mockFetch([
      payable(1),
      payable(2, { status: 'paid', paid_date: '2026-09-20' }),
    ]);
    renderAt(
      '/',
      <ReviewerPayablesSection ircId="7" reviewerId={42} canPay={true} />,
    );
    expect(screen.getByTestId('mark-paid-1')).toBeInTheDocument();
    // Paid reviews can't be paid again
    expect(screen.queryByTestId('mark-paid-2')).toBeNull();
    expect(screen.getByTestId('select-payable-2')).toBeDisabled();
    const paySelected = screen.getByTestId('pay-selected-payables');
    expect(paySelected).toBeDisabled();
    fireEvent.click(screen.getByTestId('select-payable-1'));
    expect(paySelected).not.toBeDisabled();
    expect(vi.mocked(useFetch)).toHaveBeenCalledWith(
      'protocols/reviewer-payments/payables',
      'get',
      { enabled: true },
      'irc=7&reviewer=42&limit=100&status=pending',
    );
  });

  it('is read-only for secretaries', () => {
    mockFetch([payable(1)]);
    renderAt(
      '/',
      <ReviewerPayablesSection ircId="7" reviewerId={42} canPay={false} />,
    );
    expect(screen.getByText('P-001 · Initial Submission')).toBeInTheDocument();
    expect(screen.queryByTestId('mark-paid-1')).toBeNull();
    expect(screen.queryByTestId('pay-selected-payables')).toBeNull();
  });
});

describe('PayReviewersModal', () => {
  it('posts the selected reviewers for the period (bulk)', async () => {
    const mutate = mockFetch();
    renderAt(
      '/',
      <PayReviewersModal
        ircId="7"
        fromMonth="2026-07"
        toMonth="2026-09"
        includeEarlier={true}
        reviewers={[
          { reviewer_id: 1, pending_count: 2, pending_amount: '3000' },
          { reviewer_id: 3, pending_count: 1, pending_amount: '1500' },
        ]}
      />,
    );
    expect(screen.getByTestId('pay-total')).toHaveTextContent(formatNpr(4500));
    fireEvent.change(screen.getByLabelText('Payment reference'), {
      target: { value: 'TXN-9' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm payment' }));
    await waitFor(() => expect(mutate.mutate).toHaveBeenCalled());
    expect(mutate.mutate.mock.calls[0][0]).toMatchObject({
      irc: 7,
      reviewers: [1, 3],
      from_month: '2026-07',
      to_month: '2026-09',
      include_earlier: true,
      payment_reference: 'TXN-9',
    });
    expect(mutate.mutate.mock.calls[0][0].paid_date).toMatch(
      /^\d{4}-\d{2}-\d{2}$/,
    );
  });

  it('posts payable ids when paying protocol by protocol', async () => {
    const mutate = mockFetch();
    renderAt(
      '/',
      // @ts-expect-error test payable shape
      <PayReviewersModal ircId="7" payables={[payable(1), payable(2)]} />,
    );
    expect(screen.getByTestId('pay-total')).toHaveTextContent(formatNpr(3000));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm payment' }));
    await waitFor(() => expect(mutate.mutate).toHaveBeenCalled());
    expect(mutate.mutate.mock.calls[0][0]).toMatchObject({
      irc: 7,
      payable_ids: [1, 2],
    });
    expect(mutate.mutate.mock.calls[0][0].reviewers).toBeUndefined();
  });
});

describe('RevertPayoutModal', () => {
  const payout = {
    id: 11,
    irc: 7,
    irc_name: 'IRC',
    reviewer: 1,
    reviewer_name: 'Reviewer 1',
    period: '2026-09-01',
    total_amount: '3000.00',
    payable_count: 2,
    paid_date: '2026-09-20',
    payment_reference: null,
    remarks: null,
    paid_by_name: 'Account',
    status: 'paid' as const,
    reverted_by_name: null,
    reverted_at: null,
    revert_reason: null,
    created_at: '2026-09-20',
  };

  it('requires a reason before reverting', async () => {
    const mutate = mockFetch();
    renderAt('/', <RevertPayoutModal payout={payout} />);
    fireEvent.click(screen.getByRole('button', { name: 'Revert payment' }));
    expect(
      await screen.findByText('A reason is required to revert a payment.'),
    ).toBeInTheDocument();
    expect(mutate.mutate).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText(/Reason/), {
      target: { value: 'Wrong account' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Revert payment' }));
    await waitFor(() =>
      expect(mutate.mutate.mock.calls[0][0]).toEqual({
        reason: 'Wrong account',
      }),
    );
  });
});

describe('ConfigureReviewerPayment', () => {
  it('requires an amount when reviewer payment is enabled', async () => {
    const mutate = mutation();
    const settings = {
      data: {
        data: { reviewer_payment_enabled: true, reviewer_payment_amount: null },
      },
      isLoading: false,
    };
    (useFetch as unknown as Mock).mockImplementation(((
      _url: string,
      method: string,
    ) => (method === 'get' ? settings : mutate)) as unknown as typeof useFetch);
    renderAt('/irc/7', <ConfigureReviewerPayment />, '/irc/:id');
    fireEvent.click(await screen.findByRole('button', { name: 'Save' }));
    expect(
      await screen.findByText(
        'Amount per review is required and must be greater than 0.',
      ),
    ).toBeInTheDocument();
    expect(mutate.mutate).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText(/Amount per review/), {
      target: { value: '2000' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() =>
      expect(mutate.mutate.mock.calls[0][0]).toEqual({
        reviewer_payment_enabled: true,
        reviewer_payment_amount: 2000,
      }),
    );
    expect(vi.mocked(useFetch)).toHaveBeenCalledWith(
      '/irc/7/reviewer-payment-settings/',
      'patch',
      { withId: true },
    );
  });
});

describe('ConfigureReviewerPayment unpaid reviews warning', () => {
  const renderSettings = (data: object) => {
    const settings = { data: { data }, isLoading: false };
    const mutate = mutation();
    (useFetch as unknown as Mock).mockImplementation(((
      _url: string,
      method: string,
    ) => (method === 'get' ? settings : mutate)) as unknown as typeof useFetch);
    renderAt('/irc/7', <ConfigureReviewerPayment />, '/irc/:id');
  };
  const toggle = () => fireEvent.click(screen.getByRole('switch'));

  it('warns when turning payment off with unpaid reviews', async () => {
    renderSettings({
      reviewer_payment_enabled: true,
      reviewer_payment_amount: '1500.00',
      pending_payables_count: 3,
      pending_payables_amount: '4500.00',
    });
    await screen.findByRole('button', { name: 'Save' });
    expect(screen.queryByTestId('unpaid-reviews-warning')).toBeNull();
    toggle();
    expect(
      await screen.findByTestId('unpaid-reviews-warning'),
    ).toHaveTextContent(
      `3 reviews worth NPR ${Number('4500.00').toLocaleString()} are still unpaid`,
    );
    // Turning it back on hides the warning
    toggle();
    await waitFor(() =>
      expect(screen.queryByTestId('unpaid-reviews-warning')).toBeNull(),
    );
  });

  it('does not warn without unpaid reviews or when payment was already off', async () => {
    renderSettings({
      reviewer_payment_enabled: true,
      reviewer_payment_amount: '1500.00',
      pending_payables_count: 0,
      pending_payables_amount: '0.00',
    });
    await screen.findByRole('button', { name: 'Save' });
    toggle();
    expect(screen.queryByTestId('unpaid-reviews-warning')).toBeNull();
    cleanup();
    renderSettings({
      reviewer_payment_enabled: false,
      reviewer_payment_amount: null,
      pending_payables_count: 2,
      pending_payables_amount: '3000.00',
    });
    await screen.findByRole('button', { name: 'Save' });
    expect(screen.queryByTestId('unpaid-reviews-warning')).toBeNull();
  });
});

describe('Review & Approval reviewer payment', () => {
  it('no longer shows a Mark Paid button', () => {
    mockFetch();
    renderAt(
      '/',
      <ReviewerPaymentSummary
        reviewer={{
          ...({} as ComponentProps<typeof ReviewerPaymentSummary>['reviewer']),
          id: 1,
          status: PROTOCOL_REVIEW_STATUS.COMPLETED,
          payment_status: 'pending_payment',
          payment_amount: '1500.00',
        }}
      />,
    );
    expect(screen.getByText('NPR 1,500')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Mark Paid' })).toBeNull();
  });
});

describe('Reviewer exports', () => {
  const PATH = '/auth/reviewers?irc=7&from_month=2026-09&to_month=2026-09';
  const mockDownload = () => {
    const get = vi.fn().mockResolvedValue({
      data: { data: { download_url: 'http://x/a.xlsx' } },
    });
    (cax as unknown as Mock).mockReturnValue({ get } as never);
    return get;
  };

  beforeEach(() => {
    (useReviewerScope as unknown as Mock).mockReturnValue(reviewerScope());
  });

  it('offers completed reviews, unpaid reviewers and paid reviewers to payment viewers', async () => {
    (useReviewerPaymentScope as unknown as Mock).mockReturnValue(scope());
    mockFetch([reviewerRow(1)], { can_pay: true });
    const get = mockDownload();
    renderAt(PATH, <Reviewers />);
    const menu = screen.getByTestId('export-menu');
    expect(
      Array.from(menu.querySelectorAll('button')).map((b) => b.textContent),
    ).toEqual(['Completed reviews', 'Unpaid reviewers', 'Paid reviewers']);

    fireEvent.click(screen.getByRole('button', { name: 'Completed reviews' }));
    await waitFor(() =>
      expect(get).toHaveBeenLastCalledWith(
        '/reports/irc-reviewers/completed-reviews/excel/',
        { params: { irc: '7', from_month: '2026-09', to_month: '2026-09' } },
      ),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Unpaid reviewers' }));
    await waitFor(() =>
      expect(get).toHaveBeenLastCalledWith(
        '/protocols/reviewer-payments/monthly-summary/excel/',
        { params: { irc: '7', from_month: '2026-09', to_month: '2026-09' } },
      ),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Paid reviewers' }));
    await waitFor(() =>
      expect(get).toHaveBeenLastCalledWith(
        '/protocols/reviewer-payments/paid-summary/excel/',
        { params: { irc: '7', from_month: '2026-09', to_month: '2026-09' } },
      ),
    );
  });

  it('offers only completed reviews without payment access', () => {
    (useReviewerPaymentScope as unknown as Mock).mockReturnValue(
      scope({ canView: false, canPay: false, isReady: false }),
    );
    mockFetch([reviewerRow(1)]);
    renderAt(PATH, <Reviewers />);
    expect(
      Array.from(
        screen.getByTestId('export-menu').querySelectorAll('button'),
      ).map((b) => b.textContent),
    ).toEqual(['Completed reviews']);
  });

  it("exports one reviewer's paid and unpaid protocols from their Payments section", async () => {
    mockFetch([payable(1)]);
    const get = mockDownload();
    renderAt(
      '/',
      <ReviewerPayablesSection ircId="7" reviewerId={42} canPay={false} />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Export' }));
    await waitFor(() =>
      expect(get).toHaveBeenCalledWith(
        '/protocols/reviewer-payments/reviewer-statement/excel/',
        { params: { irc: '7', reviewer: 42 } },
      ),
    );
  });
});

describe('downloadExcel', () => {
  it('requests the export with the given filters and downloads it', async () => {
    const get = vi.fn().mockResolvedValue({
      data: {
        data: { download_url: 'http://x/media/protected/exports/a.xlsx' },
      },
    });
    (cax as unknown as Mock).mockReturnValue({ get } as never);
    await downloadExcel({
      label: 'Completed reviews',
      url: '/reports/irc-reviewer-protocols/excel/',
      params: { irc: '7', review_state: 'completed', year: undefined },
      fileName: 'completed-reviews',
    });
    expect(get).toHaveBeenCalledWith('/reports/irc-reviewer-protocols/excel/', {
      params: { irc: '7', review_state: 'completed' },
    });
    expect(vi.mocked(downloadAuthFile)).toHaveBeenCalledWith(
      'http://x/media/protected/exports/a.xlsx',
      'download',
      'completed-reviews',
    );
  });
});
