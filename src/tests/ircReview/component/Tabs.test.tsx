import Tabs from '@pages/auth/ircReview/components/IrcReviewTabs/Tabs';
import useIrcTabs from '@pages/auth/ircReview/hooks/useIrcViewTabs';
import { render, screen } from '@testing-library/react';
import { useLocation } from 'react-router-dom';
import { vi, type Mock } from 'vitest';

// ✅ Mocks
vi.mock('@utils/rolePermissions', () => ({
  useRolePermission: vi.fn(() => ({ role: 'admin' })),
}));
vi.mock('@pages/auth/ircReview/hooks/useIrcViewTabs', () => ({
  __esModule: true,
  default: vi.fn(),
}));
vi.mock('@components/Tabs/Tabs', () => ({
  __esModule: true,
  default: ({ selected, items }: any) => (
    <div data-testid="tabs-component">
      <div data-testid="selected-tab">{selected}</div>
      {items.map((tab: any) => (
        <div key={tab.id} data-testid="tab-item">
          {tab.label}
        </div>
      ))}
    </div>
  ),
}));
vi.mock('@/route-names', () => ({
  AUTH_IRC_REGISTER_REVIEW_ROUTE: '/auth/irc-register-review/:id',
}));
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useLocation: vi.fn(),
    useNavigate: () => mockNavigate,
  };
});

// ✅ Tests
describe('<Tabs />', () => {
  const irc = { id: '123' } as any;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders TabsComponent with filtered allowed tabs', () => {
    (useLocation as Mock).mockReturnValue({
      pathname: '/auth/irc-register-review/123/members',
    });

    (useIrcTabs as Mock).mockReturnValue({
      tabs: [
        { id: 'summary', label: 'Summary', path: '/summary', isAllowed: true },
        {
          id: 'members',
          label: 'Members',
          path: '/auth/irc-register-review/123/members',
          isAllowed: true,
        },
        { id: 'hidden', label: 'Hidden', path: '/hidden', isAllowed: false },
      ],
    });

    render(<Tabs irc={irc} />);

    expect(screen.getByTestId('tabs-component')).toBeInTheDocument();
    expect(screen.getAllByTestId('tab-item')).toHaveLength(2);
    expect(screen.getByText('Members')).toBeInTheDocument();
    expect(screen.getByText('Summary')).toBeInTheDocument();
  });

  test('navigates to first allowed tab if current path matches review root', () => {
    const mockTabs = [
      {
        id: 'summary',
        label: 'Summary',
        path: '/summary-path',
        isAllowed: true,
      },
      {
        id: 'members',
        label: 'Members',
        path: '/members-path',
        isAllowed: true,
      },
    ];

    (useLocation as Mock).mockReturnValue({
      pathname: '/auth/irc-register-review/123', // exactly matching replaced route
    });

    (useIrcTabs as Mock).mockReturnValue({
      tabs: mockTabs,
    });

    render(<Tabs irc={irc} />);

    expect(mockNavigate).toHaveBeenCalledWith('/summary-path', {
      replace: true,
    });
  });

  test('redirects to the IRC page if no allowed tabs are found', () => {
    (useLocation as Mock).mockReturnValue({
      pathname: '/auth/irc-register-review/123',
    });

    (useIrcTabs as Mock).mockReturnValue({
      tabs: [
        { id: 'hidden', label: 'Hidden', path: '/hidden', isAllowed: false },
      ],
    });

    render(<Tabs irc={irc} />);

    expect(mockNavigate).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('/auth/irc-register-review/123');
  });

  test('falls back to "summary" if current path does not match any tab', () => {
    (useLocation as Mock).mockReturnValue({
      pathname: '/unmatched-path',
    });

    (useIrcTabs as Mock).mockReturnValue({
      tabs: [
        {
          id: 'summary',
          label: 'Summary',
          path: '/summary',
          isAllowed: true,
        },
      ],
    });

    render(<Tabs irc={irc} />);

    expect(screen.getByTestId('selected-tab')).toHaveTextContent('summary');
  });
});
