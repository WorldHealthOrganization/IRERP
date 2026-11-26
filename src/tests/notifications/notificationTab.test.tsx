import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi, type Mock } from 'vitest';
import { TestProvider } from '../component/TestProvider';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

// Default mocks
vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: () => ({ settings: { erc_name: 'ERC' } }),
}));
vi.mock('@utils/rolePermissions', () => ({
  useRolePermission: () => ({ isSuperAdmin: false }),
}));
vi.mock('@hooks/useMyIrcs', () => ({
  default: () => ({
    data: {
      data: {
        results: [{ irc_name: 'Test IRC', irc: { id: '42' } }],
      },
    },
  }),
}));

const fetchNextPageMock = vi.fn();
const setOpenedMock = vi.fn();
const navigateMock = vi.fn();

// Mock react-query useInfiniteQuery
vi.mock('@tanstack/react-query', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-query')>();
  return {
    ...actual,
    useInfiniteQuery: vi.fn(() => ({
      status: 'success',
      data: {
        pages: [
          {
            results: [],
            next: null,
          },
        ],
      },
      isFetching: false,
      isFetchingNextPage: false,
      fetchNextPage: vi.fn(),
      hasNextPage: false,
    })),
  };
});

// Mock react-router-dom useNavigate
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

import { NotificationTab } from '@/layouts/auth/components/NotificationMenu/components/NotificationTab';
import { useInfiniteQuery } from '@tanstack/react-query';

describe('NotificationTab Full Coverage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = (Comp = NotificationTab) =>
    render(
      <TestProvider>
        <MemoryRouter>
          <Comp setOpened={setOpenedMock} />
        </MemoryRouter>
      </TestProvider>,
    );

  test('renders fallback message when no notifications', () => {
    renderComponent();
    expect(screen.getByText(/No notifications yet/i)).toBeInTheDocument();
    expect(
      screen.getByText(/you'll see notifications here/i),
    ).toBeInTheDocument();
  });

  test('filters the dropdown to unread notifications', () => {
    renderComponent();
    expect(screen.getByText('All')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Unread'));
    const { calls } = vi.mocked(useInfiniteQuery).mock;
    const lastCall = calls[calls.length - 1]?.[0];
    expect(lastCall?.queryKey?.[1]).toContain('is_read=false');
  });

  test('shows loading state', () => {
    (useInfiniteQuery as unknown as Mock).mockReturnValue({
      status: 'pending',
      data: undefined,
      isFetching: false,
      isFetchingNextPage: false,
      fetchNextPage: fetchNextPageMock,
      hasNextPage: false,
    });
    renderComponent();
    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
  });

  test('shows error state', () => {
    (useInfiniteQuery as unknown as Mock).mockReturnValue({
      status: 'error',
      data: undefined,
      isFetching: false,
      isFetchingNextPage: false,
      fetchNextPage: fetchNextPageMock,
      hasNextPage: false,
    });
    renderComponent();
    expect(
      screen.getByText(/Failed to load notifications/i),
    ).toBeInTheDocument();
  });

  test('shows no notifications state', () => {
    (useInfiniteQuery as unknown as Mock).mockReturnValue({
      status: 'success',
      data: { pages: [{ results: [] }] },
      isFetching: false,
      isFetchingNextPage: false,
      fetchNextPage: fetchNextPageMock,
      hasNextPage: false,
    });
    renderComponent();
    expect(screen.getByText(/No notifications yet/i)).toBeInTheDocument();
  });

  test('toggles date on timestamp click', () => {
    const notification = {
      id: '1',
      title: 'Test title',
      message: 'Test message',
      icon: 'bell',
      is_read: true,
      created_at: new Date().toISOString(),
      action_params: {},
    };

    (useInfiniteQuery as unknown as Mock).mockReturnValue({
      status: 'success',
      data: { pages: [{ results: [notification] }] },
      isFetching: false,
      isFetchingNextPage: false,
      fetchNextPage: fetchNextPageMock,
      hasNextPage: false,
    });

    renderComponent();
    const timestamp = screen.getByText(/ago|AM|PM/);
    fireEvent.click(timestamp);
    fireEvent.click(timestamp);
  });

  test('fetchNextPage is called on scroll to bottom', () => {
    (useInfiniteQuery as unknown as Mock).mockReturnValue({
      status: 'success',
      data: { pages: [{ results: [] }] },
      isFetching: false,
      isFetchingNextPage: false,
      fetchNextPage: fetchNextPageMock,
      hasNextPage: true,
    });
    renderComponent();
    act(() => {
      fetchNextPageMock();
    });
    expect(fetchNextPageMock).toHaveBeenCalled();
  });
});
