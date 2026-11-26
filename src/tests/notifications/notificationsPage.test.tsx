import Notifications from '@/pages/auth/notifications';
import { TestProvider } from '@/tests/component/TestProvider';
import useFetch from '@hooks/useFetch';
import useMyIrcs from '@hooks/useMyIrcs';
import cax from '@libs/cax';
import queryClient from '@libs/queryClient';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { vi, type Mock } from 'vitest';

vi.mock('@hooks/useFetch');
vi.mock('@hooks/useMyIrcs');
vi.mock('@libs/cax');
vi.mock('@utils/rolePermissions', () => ({
  useRolePermission: () => ({ isSuperAdmin: false }),
}));
// Native select stand-in for the Mantine select (slow in jsdom)
vi.mock('@components/Form/Elements', () => ({
  default: (props: {
    placeholder?: string;
    value?: string;
    data?: { value: string; label: string }[];
    onChange?: (value: string) => void;
  }) => (
    <select
      aria-label={props.placeholder}
      value={props.value ?? ''}
      onChange={(e) => props.onChange?.(e.target.value)}
    >
      <option value="">{props.placeholder}</option>
      {props.data?.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  ),
}));

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

const categories = [
  {
    value: 'review',
    label: 'Reviews',
    count: 3,
    unread_count: 2,
    events: [
      {
        value:
          'protocol_resubmission_alert_to_secretary,protocol_resubmission_alert_to_asst_secretary',
        label: 'Resubmitted by researcher',
        count: 1,
        unread_count: 1,
      },
      {
        value: 'protocol_review_completed_to_secretary',
        label: 'Reviewer review completed',
        count: 1,
        unread_count: 0,
      },
      {
        value: 'asst_secretary_review_completed_to_secretary',
        label: 'Asst. Secretary review completed',
        count: 1,
        unread_count: 1,
      },
    ],
  },
  {
    value: 'payment',
    label: 'Payments',
    count: 1,
    unread_count: 0,
    events: [
      {
        value: 'reviewer_payment_paid',
        label: 'Payment made',
        count: 1,
        unread_count: 0,
      },
    ],
  },
];

const notification = (
  id: number,
  title: string,
  is_read = false,
  extra: Record<string, unknown> = {},
) => ({
  ...extra,
  id,
  title,
  message: `${title} message`,
  icon: 'alert',
  is_read,
  created_at: new Date().toISOString(),
  action_params: null,
});

const categoriesQuery = { data: { data: categories }, isLoading: false };
const emptyQuery = { data: { data: [] }, isLoading: false };
const myIrcsQuery = {
  data: { data: { results: [{ irc: { id: 1, name: 'IRC One' } }] } },
};

let get: ReturnType<typeof vi.fn>;
let post: ReturnType<typeof vi.fn>;

function mockList(results: unknown[], extra = {}) {
  get = vi.fn().mockResolvedValue({
    data: {
      data: {
        results,
        next: null,
        count: results.length,
        unread_count: 1,
        ...extra,
      },
    },
  });
  post = vi.fn().mockResolvedValue({ data: {} });
  (cax as unknown as Mock).mockReturnValue({ get, post } as never);
}

function LocationDisplay() {
  const location = useLocation();
  return <div data-testid="location">{location.search}</div>;
}

function renderPage(path = '/auth/notifications') {
  return render(
    <TestProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route
            path="*"
            element={
              <>
                <Notifications />
                <LocationDisplay />
              </>
            }
          />
        </Routes>
      </MemoryRouter>
    </TestProvider>,
  );
}

describe('Notifications page', () => {
  beforeEach(() => {
    queryClient.clear();
    // Stable references, like real query results (selects re-sync on new data)
    (useFetch as unknown as Mock).mockImplementation(
      (url: string) =>
        (url === '/notifications/categories'
          ? categoriesQuery
          : emptyQuery) as never,
    );
    (useMyIrcs as unknown as Mock).mockReturnValue(myIrcsQuery as never);
    mockList([notification(1, 'Review done'), notification(2, 'Paid', true)]);
  });

  it('lists the user’s notifications with the total', async () => {
    renderPage();
    expect(await screen.findByText('Review done')).toBeInTheDocument();
    expect(screen.getByText('Paid')).toBeInTheDocument();
    expect(screen.getByText('2 notifications')).toBeInTheDocument();
    expect(get).toHaveBeenCalledWith('/notifications?offset=0&limit=20');
  });

  it('offers only the user’s categories, with unread counts', () => {
    renderPage();
    const options = Array.from(
      screen.getByLabelText('Category').querySelectorAll('option'),
    ).map((option) => option.textContent);
    expect(options).toEqual(['Category', 'Reviews (2 unread)', 'Payments']);
  });

  it('sends URL filters to the API', async () => {
    renderPage('/auth/notifications?category=review&is_read=false');
    await screen.findByText('Review done');
    expect(get).toHaveBeenCalledWith(
      '/notifications?offset=0&limit=20&category=review&is_read=false',
    );
  });

  it('choosing a category updates the URL', async () => {
    renderPage();
    await userEvent.selectOptions(screen.getByLabelText('Category'), 'review');
    await waitFor(() =>
      expect(screen.getByTestId('location').textContent).toContain(
        'category=review',
      ),
    );
  });

  it('shows no type tabs until a category is chosen', async () => {
    const tabNames = () =>
      screen.queryAllByRole('tab').map((tab) => tab.textContent);
    renderPage();
    expect(tabNames()).toEqual([]);
    await userEvent.selectOptions(screen.getByLabelText('Category'), 'review');
    await waitFor(() =>
      expect(tabNames()).toEqual([
        'All',
        'Resubmitted by researcher1',
        'Reviewer review completed',
        'Asst. Secretary review completed1',
      ]),
    );
    expect(screen.getByRole('tab', { name: /^All/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await userEvent.selectOptions(screen.getByLabelText('Category'), 'payment');
    await waitFor(() => expect(tabNames()).toEqual(['All', 'Payment made']));
  });

  it('clicking a type tab filters by its notification keys', async () => {
    renderPage('/auth/notifications?category=review');
    await userEvent.click(
      screen.getByRole('tab', { name: /Asst\. Secretary review completed/ }),
    );
    await waitFor(() =>
      expect(screen.getByTestId('location').textContent).toContain(
        'notification_type=asst_secretary_review_completed_to_secretary',
      ),
    );
    await userEvent.click(screen.getByRole('tab', { name: /^All/ }));
    await waitFor(() =>
      expect(screen.getByTestId('location').textContent).not.toContain(
        'notification_type',
      ),
    );
  });

  it('a grouped tab covers every key with that label', async () => {
    renderPage('/auth/notifications?category=review');
    await userEvent.click(
      screen.getByRole('tab', { name: /Resubmitted by researcher/ }),
    );
    await waitFor(() =>
      expect(
        decodeURIComponent(screen.getByTestId('location').textContent ?? ''),
      ).toContain(
        'notification_type=protocol_resubmission_alert_to_secretary,protocol_resubmission_alert_to_asst_secretary',
      ),
    );
  });

  it('changing the category clears the type', async () => {
    renderPage(
      '/auth/notifications?category=review&notification_type=protocol_review_completed_to_secretary',
    );
    await userEvent.selectOptions(screen.getByLabelText('Category'), 'payment');
    await waitFor(() => {
      const search = screen.getByTestId('location').textContent;
      expect(search).toContain('category=payment');
      expect(search).not.toContain('notification_type');
    });
  });

  it('shows the event badge on each notification', async () => {
    mockList([
      notification(3, 'Researcher A resubmitted protocol P-1.', false, {
        event_label: 'Resubmitted by researcher',
        notification_type: 'protocol_resubmission_alert_to_secretary',
        category: 'review',
      }),
      notification(
        4,
        'Reviewer B completed the review of protocol P-1.',
        false,
        {
          event_label: 'Reviewer review completed',
          notification_type: 'protocol_review_completed_to_secretary',
          category: 'review',
        },
      ),
    ]);
    renderPage();
    expect(await screen.findByTestId('notification-event-3')).toHaveTextContent(
      'Resubmitted by researcher',
    );
    expect(screen.getByTestId('notification-event-4')).toHaveTextContent(
      'Reviewer review completed',
    );
  });

  it('choosing unread status updates the URL', async () => {
    renderPage();
    await userEvent.selectOptions(screen.getByLabelText('Status'), 'false');
    await waitFor(() =>
      expect(screen.getByTestId('location').textContent).toContain(
        'is_read=false',
      ),
    );
  });

  it('hides the IRC filter for a single-IRC user', () => {
    renderPage();
    expect(screen.queryByLabelText('IRC')).not.toBeInTheDocument();
  });

  it('clear filters resets the URL', async () => {
    renderPage('/auth/notifications?category=review&search=done');
    await userEvent.click(await screen.findByText('Clear Filters'));
    await waitFor(() =>
      expect(screen.getByTestId('location').textContent).toBe(''),
    );
  });

  it('marks all as read', async () => {
    renderPage();
    await screen.findByText('Review done');
    await userEvent.click(screen.getByText('Mark all as read'));
    await waitFor(() =>
      expect(post).toHaveBeenCalledWith('/notifications/mark-all-as-read/'),
    );
  });

  it('disables mark all as read when nothing is unread', async () => {
    mockList([notification(2, 'Paid', true)], { unread_count: 0 });
    renderPage();
    await screen.findByText('Paid');
    expect(
      screen.getByText('Mark all as read').closest('button'),
    ).toBeDisabled();
  });

  it('shows the empty state', async () => {
    mockList([]);
    renderPage();
    expect(
      await screen.findByText(/No notifications yet/i),
    ).toBeInTheDocument();
  });
});
