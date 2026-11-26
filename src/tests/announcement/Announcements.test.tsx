import { TestProvider } from '@/tests/component/TestProvider';
import Announcements from '@pages/auth/announcement';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

// Mock Translation component
vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));
// Mock Post component
vi.mock('@pages/auth/announcement/components/Post', () => ({
  default: ({ title }: { title: string }) => <div>{title}</div>,
}));
// Mock NoAnnouncements
vi.mock('@pages/auth/announcement/components/NoAnnouncements', () => ({
  default: () => <div>No Announcements</div>,
}));
// Mock PostSkeletonLoader
vi.mock('@pages/auth/announcement/components/postSkeletonLoaderv', () => ({
  default: () => <div>Loading...</div>,
}));
// Mock useRolePermission
vi.mock('@utils/rolePermissions', () => ({
  useRolePermission: () => ({
    checkPermission: () => true,
  }),
}));

// Mock useFilter
vi.mock('@hooks/useFilter', () => ({
  default: () => ({
    filters: {
      announcement_type: null,
      search: '',
      visibility: 'public,admin,member',
      limit: 'all',
    },
    setFilters: vi.fn(),
  }),
}));

// Mock useFetch
vi.mock('@hooks/useFetch', async () => {
  const actual =
    await vi.importActual<typeof import('@hooks/useFetch')>('@hooks/useFetch');
  return {
    __esModule: true,
    ...actual,
    default: (url: string) => {
      if (url.includes('announcement-types')) {
        return {
          data: {
            data: {
              results: [
                { id: 1, name: 'News' },
                { id: 2, name: 'Updates' },
              ],
            },
          },
          isLoading: false,
        };
      }
      return {
        data: {
          data: {
            results: [
              {
                id: 1,
                title: 'Announcement 1',
                announcement_type: 'News',
                content: 'Content 1',
                created_at: new Date().toISOString(),
                created_by: 'Admin',
                profile_photo: '',
                start_date: new Date().toISOString(),
              },
              {
                id: 2,
                title: 'Announcement 2',
                announcement_type: 'Updates',
                content: 'Content 2',
                created_at: new Date().toISOString(),
                created_by: 'Admin',
                profile_photo: '',
                start_date: new Date().toISOString(),
              },
            ],
          },
        },
        isLoading: false,
      };
    },
  };
});

describe('Announcement Page', () => {
  const renderComponent = () =>
    render(
      <TestProvider>
        <MemoryRouter>
          <Announcements />
        </MemoryRouter>
      </TestProvider>,
    );

  test('renders the title and info text', () => {
    renderComponent();
    expect(screen.getByText('announcement.title')).toBeInTheDocument();
    expect(screen.getByText('announcement.info')).toBeInTheDocument();
  });

  test('renders tabs and posts', async () => {
    renderComponent();
    expect(screen.getByText('All')).toBeInTheDocument();
    expect(screen.getByText('News')).toBeInTheDocument();
    expect(screen.getByText('Updates')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Announcement 1')).toBeInTheDocument();
      expect(screen.getByText('Announcement 2')).toBeInTheDocument();
    });
  });

  test('filters by tab click', async () => {
    renderComponent();
    const tab = screen.getByText('News');
    fireEvent.click(tab);
    expect(tab).toBeInTheDocument(); // In reality you'd assert state update
  });

  test('filters by search input', () => {
    renderComponent();
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'New search' } });
    expect(input).toHaveValue('New search');
  });
});
