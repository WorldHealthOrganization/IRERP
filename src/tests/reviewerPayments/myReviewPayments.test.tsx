import SidebarMyProtocols from '@/layouts/auth/components/SidebarMyProtocols';
import generateUrl from '@/layouts/auth/utils/generateUrl';
import MyReviewPayments from '@/pages/auth/myReviewPayments';
import { TestProvider } from '@/tests/component/TestProvider';
import useFetch from '@hooks/useFetch';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi, type Mock } from 'vitest';

vi.mock('@hooks/useFetch');

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

function renderAt(path: string, element: React.ReactNode) {
  return render(
    <TestProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="*" element={element} />
        </Routes>
      </MemoryRouter>
    </TestProvider>,
  );
}

const payable = {
  id: 1,
  irc: 7,
  irc_name: 'IRC Alpha',
  protocol: 11,
  protocol_num: 'P-0011',
  scientific_title: 'Study of something',
  reviewer: 42,
  reviewer_name: 'Alice',
  cycle_type: 'deviation',
  cycle_type_display: 'Deviation Report',
  amount: '1500.00',
  submitted_date: '2026-09-10',
  period: '2026-09-01',
  status: 'paid',
  payout: 3,
  paid_date: '2026-09-20',
  payment_reference: 'TXN-1',
};

describe('My Review Payments', () => {
  it('lists the reviewer’s own payments with totals', () => {
    const query = {
      data: {
        code: 200,
        data: {
          results: [payable],
          count: 1,
          stats: {
            pending_count: 1,
            pending_amount: '1500.00',
            paid_count: 1,
            paid_amount: '1500.00',
          },
        },
      },
      isLoading: false,
      isFetching: false,
      isRefetching: false,
      refetch: vi.fn(),
    };
    (useFetch as unknown as Mock).mockReturnValue(query as never);
    renderAt('/auth/my-review-payments', <MyReviewPayments />);
    expect(screen.getByTestId('my-review-payments-page')).toBeInTheDocument();
    expect(screen.getByText('P-0011')).toBeInTheDocument();
    expect(screen.getByText('Deviation Report')).toBeInTheDocument();
    expect(screen.getByText(/TXN-1/)).toBeInTheDocument();
    expect(screen.getByTestId('my-payment-stats')).toHaveTextContent(
      'NPR 1,500',
    );
    expect(vi.mocked(useFetch)).toHaveBeenCalledWith(
      'protocols/reviewer-payments/mine',
      'get',
      expect.anything(),
      '',
    );
  });

  it('shows the sidebar link under Assigned Protocols only to users with review payments', () => {
    const { unmount } = renderAt(
      '/auth/dashboard',
      <SidebarMyProtocols hasReviewPayments={true} />,
    );
    const link = screen.getByRole('link', { name: 'My Review Payments' });
    expect(link).toHaveAttribute('href', '/auth/my-review-payments');
    const links = screen.getAllByRole('link').map((el) => el.textContent);
    expect(links.indexOf('My Review Payments')).toBe(
      links.indexOf('Assigned Protocols') + 1,
    );
    unmount();
    renderAt('/auth/dashboard', <SidebarMyProtocols />);
    expect(
      screen.queryByRole('link', { name: 'My Review Payments' }),
    ).toBeNull();
  });

  it('links payment notifications to the page', () => {
    expect(generateUrl({ route_key: 'AUTH_MY_REVIEW_PAYMENTS_ROUTE' })).toBe(
      '/auth/my-review-payments',
    );
  });
});
