import SidebarCommonNav from '@/layouts/auth/components/SidebarCommonNav';
import SidebarIrcSection from '@/layouts/auth/components/SidebarIrcSection';
import Reviewers from '@/pages/auth/reviewers';
import ReviewerFilters from '@/pages/auth/reviewers/components/reviewerFilters';
import ReviewerDetail from '@/pages/auth/reviewers/detailPage';
import ReviewerProtocols from '@/pages/auth/reviewers/protocolsPage';
import {
  useReviewerProtocols,
  useReviewerSummary,
} from '@/pages/auth/reviewers/hooks/useReviewerDetail';
import useReviewerScope from '@/pages/auth/reviewers/hooks/useReviewerScope';
import useReviewerPaymentScope from '@/pages/auth/reviewerPayments/hooks/useReviewerPaymentScope';
import {
  getStatusBadgeColors,
  protocolStatusOptions,
  reviewerStatusOptions,
} from '@/pages/auth/reviewers/reviewers.constants';
import { store } from '@/redux/store';
import { ircSlice } from '@/redux/slices/irc.slice';
import { IRC } from '@/interface/irc.interface';
import theme from '@/theme';
import { TestProvider } from '@/tests/component/TestProvider';
import useFetch from '@hooks/useFetch';
import { useUserQuery } from '@hooks/useUserQuery';
import { DEFAULT_THEME, mergeMantineTheme } from '@mantine/core';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { vi, type Mock } from 'vitest';

vi.mock('@hooks/useFetch');
vi.mock('@/pages/auth/reviewers/hooks/useReviewerScope');
vi.mock('@/pages/auth/reviewers/hooks/useReviewerDetail');
vi.mock('@hooks/useUserQuery');
vi.mock('@/pages/auth/reviewerPayments/hooks/useReviewerPaymentScope');

// No payment access unless a test says otherwise
const noPayments = {
  isLoading: false,
  canView: false,
  canPay: false,
  isReady: false,
  ircId: undefined,
  fromMonth: undefined,
  toMonth: undefined,
};
beforeEach(() => {
  (useReviewerPaymentScope as unknown as Mock).mockReturnValue(noPayments);
});

// Components take a full resolved theme, as from useMantineTheme()
const mockTheme = mergeMantineTheme(DEFAULT_THEME, theme);

beforeAll(() => {
  // Mantine Select / ScrollArea need ResizeObserver, which jsdom lacks
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

const scope = (overrides = {}) => ({
  isSuperAdmin: false,
  isIrcAdmin: false,
  canView: false,
  isLoading: false,
  isReady: false,
  ircId: undefined,
  ...overrides,
});

const reviewerRow = {
  irc_id: 7,
  irc_name: 'IRC Alpha',
  profile_id: 42,
  name: 'Alice Reviewer',
  email: 'alice@example.com',
  is_irc_member: false,
  total_protocols: 4,
  awaiting_count: 0,
  in_progress_count: 1,
  completed_count: 2,
  declined_count: 1,
  last_assigned_date: '2026-02-01',
};

const protocolRow = {
  id: 1,
  irc_id: 7,
  irc_name: 'IRC Alpha',
  profile_id: 42,
  reviewer_name: 'Alice Reviewer',
  reviewer_email: 'alice@example.com',
  protocol_id: 11,
  protocol_num: 'P-0011',
  scientific_title: 'Study of something',
  protocol_status: 'under_review',
  protocol_stage: 'initial_submission',
  assigned_date: '2026-02-01',
  deadline: '2026-02-15',
  review_status: 'assigned',
  reviewer_status: 'accepted',
  reviewer_decision: null,
  review_submitted_date: null,
};

const listResponse = <T,>(results: T[]) =>
  ({
    data: { code: 200, data: { results, count: results.length } },
    isLoading: false,
    isFetching: false,
    isRefetching: false,
    refetch: vi.fn(),
  }) as unknown as ReturnType<typeof useFetch>;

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

describe('Reviewers sidebar menu', () => {
  it('shows Reviewers below Reports & Analytics for super admin', () => {
    renderAt(
      '/auth/dashboard',
      <SidebarCommonNav
        isSuperAdmin={true}
        isAccountUser={false}
        theme={mockTheme}
      />,
    );
    const links = screen.getAllByRole('link').map((link) => link.textContent);
    const reportsIndex = links.indexOf('Reports & Analytics');
    expect(reportsIndex).toBeGreaterThan(-1);
    expect(links[reportsIndex + 1]).toBe('Reviewers');
    expect(screen.getByRole('link', { name: 'Reviewers' })).toHaveAttribute(
      'href',
      '/auth/reviewers',
    );
  });

  it('hides Reviewers for a user who is not super admin', () => {
    renderAt(
      '/auth/dashboard',
      <SidebarCommonNav
        isSuperAdmin={false}
        isAccountUser={false}
        theme={mockTheme}
      />,
    );
    expect(screen.queryByRole('link', { name: 'Reviewers' })).toBeNull();
  });

  it('shows Reviewers scoped to the IRC for IRC admins only', () => {
    const irc = (id: number, role: string) => ({
      irc: { id, name: `IRC ${id}`, is_draft: false, irc_status: 'active' },
      role,
    });
    renderAt(
      '/auth/dashboard',
      <SidebarIrcSection
        // @ts-expect-error minimal IRC shape for the test
        myIrcs={[irc(1, 'admin'), irc(2, 'member')]}
        settings={{ erc_name: 'IRC' }}
        theme={mockTheme}
      />,
    );
    const reviewerLinks = screen.getAllByRole('link', { name: 'Reviewers' });
    expect(reviewerLinks).toHaveLength(1);
    expect(reviewerLinks[0]).toHaveAttribute('href', '/auth/reviewers?irc=1');
  });

  it('shows Reviewers (without Reports) to IRC secretaries', () => {
    renderAt(
      '/auth/dashboard',
      <SidebarIrcSection
        myIrcs={[
          {
            irc: {
              id: 3,
              name: 'IRC 3',
              is_draft: false,
              irc_status: 'active',
            } as IRC,
            role: 'secretary',
          },
        ]}
        settings={{ erc_name: 'IRC' }}
        theme={mockTheme}
      />,
    );
    expect(screen.getByRole('link', { name: 'Reviewers' })).toHaveAttribute(
      'href',
      '/auth/reviewers?irc=3',
    );
    expect(
      screen.queryByRole('link', { name: 'Reports & Analytics' }),
    ).toBeNull();
  });

  it('shows Reviewers scoped to the IRC for account users', () => {
    renderAt(
      '/auth/dashboard',
      <SidebarCommonNav
        isSuperAdmin={false}
        isAccountUser={true}
        accountIrcs={[{ id: 5, name: 'IRC Five' }]}
        theme={mockTheme}
      />,
    );
    expect(screen.getByRole('link', { name: 'Reviewers' })).toHaveAttribute(
      'href',
      '/auth/reviewers?irc=5',
    );
  });

  it('names the IRC on each Reviewers link for account users of several IRCs', () => {
    renderAt(
      '/auth/dashboard',
      <SidebarCommonNav
        isSuperAdmin={false}
        isAccountUser={true}
        accountIrcs={[
          { id: 5, name: 'IRC Five' },
          { id: 6, name: 'IRC Six' },
        ]}
        theme={mockTheme}
      />,
    );
    expect(
      screen.getByRole('link', { name: 'Reviewers (IRC Five)' }),
    ).toHaveAttribute('href', '/auth/reviewers?irc=5');
    expect(
      screen.getByRole('link', { name: 'Reviewers (IRC Six)' }),
    ).toHaveAttribute('href', '/auth/reviewers?irc=6');
  });
});

describe('Reviewers list page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (useFetch as unknown as Mock).mockReturnValue(listResponse([reviewerRow]));
  });

  it('shows a no-access message and does not list reviewers for other users', () => {
    (useReviewerScope as unknown as Mock).mockReturnValue(scope());
    renderAt('/auth/reviewers', <Reviewers />);
    expect(
      screen.getByText('You do not have access to the reviewer list.'),
    ).toBeInTheDocument();
    expect(screen.queryByTestId('reviewers-page')).toBeNull();
  });

  it('renders one row per reviewer for super admin, without IRC or reviewer type', () => {
    (useReviewerScope as unknown as Mock).mockReturnValue(
      scope({ isSuperAdmin: true, canView: true, isReady: true }),
    );
    (useFetch as unknown as Mock).mockReturnValue(
      listResponse([
        { ...reviewerRow, irc_id: null, irc_name: null, is_irc_member: null },
      ]),
    );
    renderAt('/auth/reviewers', <Reviewers />);

    expect(screen.getByTestId('reviewers-page')).toBeInTheDocument();
    const [table] = screen.getAllByRole('table');
    expect(within(table).getByText('Alice Reviewer')).toBeInTheDocument();
    expect(within(table).getByText('alice@example.com')).toBeInTheDocument();
    expect(within(table).queryByText('External')).toBeNull();
    expect(within(table).queryByText('Reviewer Type')).toBeNull();
    expect(within(table).queryByText('IRC Alpha')).toBeNull();
    expect(within(table).getByText('Awaiting Response')).toBeInTheDocument();
    expect(within(table).getByText('Declined')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('IRC')).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText('Search reviewer by name or email'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('view-reviewer-all-42')).toBeInTheDocument();
    expect(screen.getByTestId('reviewer-link-all-42')).toHaveAttribute(
      'href',
      '/auth/reviewers/42',
    );
  });

  it('shows reviewer type but not the IRC name to IRC users', () => {
    (useReviewerScope as unknown as Mock).mockReturnValue(
      scope({ isIrcAdmin: true, canView: true, isReady: true, ircId: '7' }),
    );
    renderAt('/auth/reviewers?irc=7', <Reviewers />);
    const [table] = screen.getAllByRole('table');
    expect(within(table).getByText('External')).toBeInTheDocument();
    expect(within(table).queryByText('IRC Alpha')).toBeNull();
    expect(screen.getByTestId('reviewer-link-7-42')).toHaveAttribute(
      'href',
      '/auth/reviewers/42?irc=7',
    );
  });

  it('renders the list after loading without a hook order crash', () => {
    vi.mocked(useReviewerScope).mockReturnValue(scope({ isLoading: true }));
    const { rerender } = renderAt('/auth/reviewers', <Reviewers />);
    expect(screen.queryByTestId('reviewers-page')).toBeNull();

    vi.mocked(useReviewerScope).mockReturnValue(
      scope({ isSuperAdmin: true, canView: true, isReady: true }),
    );
    rerender(
      <TestProvider>
        <MemoryRouter initialEntries={['/auth/reviewers']}>
          <Routes>
            <Route path="*" element={<Reviewers />} />
          </Routes>
        </MemoryRouter>
      </TestProvider>,
    );
    expect(screen.getByTestId('reviewers-page')).toBeInTheDocument();
  });

  it('opens the reviewer detail page from the view button', () => {
    vi.mocked(useReviewerScope).mockReturnValue(
      scope({ isSuperAdmin: true, canView: true, isReady: true }),
    );
    function DetailStub() {
      return <div>{useLocation().pathname}</div>;
    }
    render(
      <TestProvider>
        <MemoryRouter initialEntries={['/auth/reviewers']}>
          <Routes>
            <Route path="/auth/reviewers" element={<Reviewers />} />
            <Route
              path="/auth/reviewers/:reviewerId"
              element={<DetailStub />}
            />
          </Routes>
        </MemoryRouter>
      </TestProvider>,
    );
    fireEvent.click(screen.getByTestId('view-reviewer-7-42'));
    expect(screen.getByText('/auth/reviewers/42')).toBeInTheDocument();
  });

  it('requests the reviewer list endpoint with the URL filters', () => {
    (useReviewerScope as unknown as Mock).mockReturnValue(
      scope({ isSuperAdmin: true, canView: true, isReady: true }),
    );
    renderAt('/auth/reviewers?irc=7&review_state=completed', <Reviewers />);
    const call = vi
      .mocked(useFetch)
      .mock.calls.find(([url]) => url === 'reports/irc-reviewers');
    expect(call).toBeDefined();
    expect(call?.[3]).toContain('irc=7');
    // "Completed" = review submitted (review_state), not reviewer status
    expect(call?.[3]).toContain('review_state=completed');
  });
});

describe('ReviewerFilters', () => {
  beforeEach(() => {
    (useFetch as unknown as Mock).mockReturnValue(listResponse([]));
  });

  it('hides the IRC select for IRC admins and search on the detail page', () => {
    renderAt('/auth/reviewers', <ReviewerFilters showSearch={false} />);
    const filters = screen.getByTestId('reviewer-filters');
    expect(within(filters).queryByPlaceholderText('IRC')).toBeNull();
    expect(
      within(filters).queryByPlaceholderText(
        'Search reviewer by name or email',
      ),
    ).toBeNull();
    expect(
      within(filters).getByPlaceholderText('Review Status'),
    ).toBeInTheDocument();
    // No protocol status or reviewer status filters
    expect(
      within(filters).queryByPlaceholderText('Protocol Status'),
    ).toBeNull();
    expect(
      within(filters).queryByPlaceholderText('Reviewer Status'),
    ).toBeNull();
    expect(screen.getByTestId('period-filter')).toBeInTheDocument();
  });

  it('has no review status select on the assigned protocols page (tabs)', () => {
    renderAt(
      '/auth/reviewers/42/protocols',
      <ReviewerFilters showSearch={false} showReviewState={false} />,
    );
    expect(screen.queryByPlaceholderText('Review Status')).toBeNull();
  });
});

describe('Reviewer detail page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (useFetch as unknown as Mock).mockReturnValue(listResponse([]));
    (useReviewerSummary as unknown as Mock).mockReturnValue(
      listResponse([reviewerRow]),
    );
    (useReviewerProtocols as unknown as Mock).mockReturnValue(
      listResponse([protocolRow]),
    );
  });

  const renderDetail = (path = '/auth/reviewers/42?irc=7') =>
    renderAt(path, <ReviewerDetail />, '/auth/reviewers/:reviewerId');

  it('shows assignment cards that open the assigned protocols page', () => {
    (useReviewerScope as unknown as Mock).mockReturnValue(
      scope({ isSuperAdmin: true, canView: true, isReady: true, ircId: '7' }),
    );
    renderDetail();

    expect(
      screen.getByRole('heading', { name: 'Alice Reviewer' }),
    ).toBeInTheDocument();
    // Every bucket, Declined included; the list itself is on its own page
    expect(screen.getByTestId('reviewer-stat-all')).toHaveTextContent('4');
    expect(screen.getByTestId('reviewer-stat-all')).toHaveTextContent(
      'View all assigned protocols',
    );
    expect(screen.getByTestId('reviewer-stat-declined')).toHaveTextContent('1');
    expect(screen.queryAllByRole('table')).toHaveLength(0);
    expect(screen.getByTestId('reviewer-stat-all')).toHaveAttribute(
      'href',
      '/auth/reviewers/42/protocols?irc=7',
    );
    expect(screen.getByTestId('reviewer-stat-declined')).toHaveAttribute(
      'href',
      '/auth/reviewers/42/protocols?irc=7&review_state=declined',
    );
    expect(
      screen.getByRole('button', { name: /Back to Reviewers/ }),
    ).toBeInTheDocument();
  });

  it('rejects a non-numeric reviewer id without calling the API', () => {
    (useReviewerScope as unknown as Mock).mockReturnValue(
      scope({ isSuperAdmin: true, canView: true, isReady: true }),
    );
    renderDetail('/auth/reviewers/abc');
    expect(screen.getByText('Reviewer not found.')).toBeInTheDocument();
    expect(vi.mocked(useReviewerSummary)).toHaveBeenCalledWith(
      expect.anything(),
      false,
    );
  });

  it('hides the reviewer payments from users without payment access', () => {
    (useReviewerScope as unknown as Mock).mockReturnValue(
      scope({ isIrcAdmin: true, canView: true, isReady: true, ircId: '7' }),
    );
    renderDetail();
    expect(screen.queryByTestId('reviewer-payables-section')).toBeNull();
  });

  it('lists the reviewer payments for account users and secretaries', () => {
    (useReviewerScope as unknown as Mock).mockReturnValue(
      scope({ canView: true, isReady: true, ircId: '7' }),
    );
    (useReviewerPaymentScope as unknown as Mock).mockReturnValue({
      ...noPayments,
      canView: true,
      ircId: '7',
    });
    renderDetail();
    expect(screen.getByTestId('reviewer-payables-section')).toBeInTheDocument();
    expect(vi.mocked(useFetch)).toHaveBeenCalledWith(
      'protocols/reviewer-payments/payables',
      'get',
      { enabled: true },
      'irc=7&reviewer=42&limit=100&status=pending',
    );
  });

  it('shows a no-access message for users who are not admins', () => {
    (useReviewerScope as unknown as Mock).mockReturnValue(scope());
    renderDetail();
    expect(
      screen.getByText('You do not have access to the reviewer list.'),
    ).toBeInTheDocument();
  });

  describe('bank details', () => {
    const bankDetail = {
      account_holder_name: 'Alice Reviewer',
      bank_name: 'Nepal Bank',
      branch_name: 'Kathmandu',
      account_number: '0123456789',
      account_type: 'savings',
      pan_number: '123456789',
    };
    const currentUser = (can_view_bank_details: boolean) =>
      (useUserQuery as unknown as Mock).mockReturnValue({
        data: { data: { can_view_bank_details } },
        isLoading: false,
      });
    const mockBankFetch = (bank: object | 'forbidden') =>
      vi
        .mocked(useFetch)
        .mockImplementation(((url: string) =>
          url === '/profiles/42/bank-details/'
            ? bank === 'forbidden'
              ? { data: undefined, isLoading: false, isError: true }
              : { data: { data: bank }, isLoading: false, isError: false }
            : listResponse([])) as unknown as typeof useFetch);

    beforeEach(() => {
      (useReviewerScope as unknown as Mock).mockReturnValue(
        scope({ isIrcAdmin: true, canView: true, isReady: true, ircId: '7' }),
      );
    });

    it('shows masked bank details to users allowed to view them', () => {
      currentUser(true);
      mockBankFetch(bankDetail);
      renderDetail();
      expect(screen.getByTestId('reviewer-bank-details')).toBeInTheDocument();
      expect(screen.getByText('Nepal Bank')).toBeInTheDocument();
      expect(screen.getByText('••••••6789')).toBeInTheDocument();
      expect(screen.queryByText('0123456789')).not.toBeInTheDocument();
      expect(vi.mocked(useFetch)).toHaveBeenCalledWith(
        '/profiles/42/bank-details/',
        'get',
        { enabled: true, retry: false },
      );
    });

    it('shows the empty state without an add button when none are added', () => {
      currentUser(true);
      mockBankFetch({});
      renderDetail();
      expect(screen.getByTestId('bank-details-empty')).toBeInTheDocument();
      expect(
        screen.queryByTestId('add-bank-details-button'),
      ).not.toBeInTheDocument();
    });

    it('does not request or show bank details for users without access (IRC admin)', () => {
      currentUser(false);
      mockBankFetch(bankDetail);
      renderDetail();
      expect(
        screen.queryByTestId('reviewer-bank-details'),
      ).not.toBeInTheDocument();
      expect(vi.mocked(useFetch)).toHaveBeenCalledWith(
        '/profiles/42/bank-details/',
        'get',
        { enabled: false, retry: false },
      );
    });

    it('does not request or show bank details for super admin', () => {
      (useReviewerScope as unknown as Mock).mockReturnValue(
        scope({ isSuperAdmin: true, canView: true, isReady: true }),
      );
      // The API sends can_view_bank_details: false for superusers
      currentUser(false);
      mockBankFetch(bankDetail);
      renderDetail();
      expect(
        screen.queryByTestId('reviewer-bank-details'),
      ).not.toBeInTheDocument();
      expect(vi.mocked(useFetch)).toHaveBeenCalledWith(
        '/profiles/42/bank-details/',
        'get',
        { enabled: false, retry: false },
      );
    });

    it('hides the section when the API denies access', () => {
      currentUser(true);
      mockBankFetch('forbidden');
      renderDetail();
      expect(
        screen.queryByTestId('reviewer-bank-details'),
      ).not.toBeInTheDocument();
    });
  });
});

describe('Reviewer assigned protocols page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (useFetch as unknown as Mock).mockReturnValue(listResponse([]));
    (useReviewerSummary as unknown as Mock).mockReturnValue(
      listResponse([reviewerRow]),
    );
    (useReviewerProtocols as unknown as Mock).mockReturnValue(
      listResponse([protocolRow]),
    );
    (useReviewerScope as unknown as Mock).mockReturnValue(
      scope({ isIrcAdmin: true, canView: true, isReady: true, ircId: '7' }),
    );
  });

  const renderProtocols = (path = '/auth/reviewers/42/protocols?irc=7') =>
    renderAt(
      path,
      <ReviewerProtocols />,
      '/auth/reviewers/:reviewerId/protocols',
    );

  it('lists all assigned protocols with bucket tabs and counts', () => {
    renderProtocols();
    expect(
      screen.getByRole('heading', {
        name: 'Assigned Protocols – Alice Reviewer',
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Assigned/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByRole('tab', { name: /Declined/ })).toHaveTextContent(
      '1',
    );
    const [table] = screen.getAllByRole('table');
    expect(within(table).getByText('P-0011')).toBeInTheDocument();
    expect(within(table).getByText('Under Review')).toBeInTheDocument();
    expect(within(table).queryByText('IRC Alpha')).toBeNull();
    expect(vi.mocked(useReviewerProtocols)).toHaveBeenCalledWith(
      expect.objectContaining({
        reviewer: '42',
        irc: '7',
        review_state: undefined,
      }),
      true,
    );
  });

  it('shows paid / unpaid and a payment filter to payment viewers', () => {
    (useReviewerPaymentScope as unknown as Mock).mockReturnValue({
      ...noPayments,
      canView: true,
      ircId: '7',
    });
    (useReviewerProtocols as unknown as Mock).mockReturnValue(
      listResponse([
        {
          ...protocolRow,
          payment_state: 'paid',
          payment_amount: '1500.00',
          payment_paid_date: '2026-09-20',
        },
      ]),
    );
    renderProtocols(
      '/auth/reviewers/42/protocols?irc=7&review_state=completed&payment_status=paid',
    );
    expect(screen.getByTestId(`payment-${protocolRow.id}`)).toHaveTextContent(
      'Paid',
    );
    expect(screen.getByPlaceholderText('Payment')).toBeInTheDocument();
    expect(vi.mocked(useReviewerProtocols)).toHaveBeenLastCalledWith(
      expect.objectContaining({
        review_state: 'completed',
        payment_status: 'paid',
      }),
      true,
    );
    expect(screen.getByRole('button', { name: 'Export' })).toBeInTheDocument();
  });

  it('hides payment details from users without payment access', () => {
    renderProtocols(
      '/auth/reviewers/42/protocols?irc=7&review_state=completed&payment_status=paid',
    );
    expect(screen.queryByPlaceholderText('Payment')).toBeNull();
    expect(screen.queryByText('Payment')).toBeNull();
    expect(vi.mocked(useReviewerProtocols)).toHaveBeenLastCalledWith(
      expect.objectContaining({ payment_status: undefined }),
      true,
    );
    // Completed reviews can still be exported
    expect(screen.getByRole('button', { name: 'Export' })).toBeInTheDocument();
  });

  it('lets IRC secretaries open a protocol and come back to this list', () => {
    store.dispatch(
      ircSlice.actions.setMyIrcs([
        {
          irc: { id: 7, irc_status: 'active' },
          role: 'secretary',
          status: 'active',
        },
      ]),
    );
    const listPath =
      '/auth/reviewers/42/protocols?irc=7&review_state=completed';
    function ProtocolPage() {
      const location = useLocation();
      return (
        <div data-testid="protocol-page">
          {(location.state as { from?: string })?.from}
        </div>
      );
    }
    render(
      <TestProvider>
        <MemoryRouter initialEntries={[listPath]}>
          <Routes>
            <Route
              path="/auth/reviewers/:reviewerId/protocols"
              element={<ReviewerProtocols />}
            />
            <Route
              path="/auth/protocol/:type/:id/:step"
              element={<ProtocolPage />}
            />
          </Routes>
        </MemoryRouter>
      </TestProvider>,
    );
    const link = screen.getByTestId(`protocol-link-${protocolRow.id}`);
    expect(link).toHaveAttribute('href', '/auth/protocol/review/11/summary');
    expect(
      screen.getByTestId(`view-protocol-${protocolRow.id}`),
    ).toBeInTheDocument();
    fireEvent.click(link);
    // The protocol page's Back button returns to location.state.from
    expect(screen.getByTestId('protocol-page')).toHaveTextContent(listPath);
    store.dispatch(ircSlice.actions.setMyIrcs([]));
  });

  it('shows protocol IDs as plain text to users who are not IRC secretaries', () => {
    renderProtocols();
    expect(screen.getByText('P-0011')).toBeInTheDocument();
    expect(screen.queryByTestId(`protocol-link-${protocolRow.id}`)).toBeNull();
    expect(screen.queryByTestId(`view-protocol-${protocolRow.id}`)).toBeNull();
  });

  it('clears filters but keeps the IRC and the tab', () => {
    function Location() {
      const location = useLocation();
      return <div data-testid="location">{location.search}</div>;
    }
    render(
      <TestProvider>
        <MemoryRouter
          initialEntries={[
            '/auth/reviewers/42/protocols?irc=7&review_state=completed&payment_status=paid&from_month=2026-01&to_month=2026-02',
          ]}
        >
          <Routes>
            <Route
              path="/auth/reviewers/:reviewerId/protocols"
              element={
                <>
                  <ReviewerProtocols />
                  <Location />
                </>
              }
            />
          </Routes>
        </MemoryRouter>
      </TestProvider>,
    );
    expect(vi.mocked(useReviewerProtocols)).toHaveBeenLastCalledWith(
      expect.objectContaining({ from_month: '2026-01', to_month: '2026-02' }),
      true,
    );
    fireEvent.click(screen.getByTestId('clear-filters'));
    expect(screen.getByTestId('location')).toHaveTextContent(
      /^\?irc=7&review_state=completed$/,
    );
  });

  it('opens a bucket from the URL and switches with the tabs', () => {
    renderProtocols('/auth/reviewers/42/protocols?irc=7&review_state=declined');
    expect(screen.getByRole('tab', { name: /Declined/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(vi.mocked(useReviewerProtocols)).toHaveBeenLastCalledWith(
      expect.objectContaining({ review_state: 'declined' }),
      true,
    );
    fireEvent.click(screen.getByRole('tab', { name: /In Review/ }));
    expect(vi.mocked(useReviewerProtocols)).toHaveBeenLastCalledWith(
      expect.objectContaining({ review_state: 'in_review' }),
      true,
    );
  });
});

describe('reviewers.constants', () => {
  it('maps statuses to readable options', () => {
    expect(reviewerStatusOptions).toContainEqual({
      value: 'review_completed',
      label: 'Review Completed',
    });
    expect(protocolStatusOptions.map((o) => o.value)).not.toContain('draft');
  });

  it('falls back to gray badge colors for unknown statuses', () => {
    expect(getStatusBadgeColors('something_else')).toEqual({
      c: 'gray.9',
      bg: 'gray.1',
    });
    expect(getStatusBadgeColors(undefined)).toEqual({
      c: 'gray.9',
      bg: 'gray.1',
    });
  });
});
