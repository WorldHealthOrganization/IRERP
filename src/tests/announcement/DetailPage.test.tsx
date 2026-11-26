import { TestProvider } from '@/tests/component/TestProvider';
import DetailPage from '@pages/auth/announcement/detailPage';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi, type Mock } from 'vitest';

vi.mock('@hooks/useFetch', async () => {
  return {
    default: vi.fn(),
  };
});

vi.mock('@utils/rolePermissions', () => ({
  useRolePermission: () => ({
    checkPermission: () => true,
  }),
}));

vi.mock('dayjs', async (importOriginal) => {
  const actual = await importOriginal<typeof import('dayjs')>();
  return {
    __esModule: true,
    default: actual,
  };
});

vi.mock('@libs/downloadAuthFile', () => ({
  default: vi.fn(),
}));

const mockedUseFetch = (await import('@hooks/useFetch'))
  .default as unknown as Mock;

describe('DetailPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  function renderWithRouter() {
    return render(
      <TestProvider>
        <MemoryRouter initialEntries={['/auth/news-announcements/1']}>
          <Routes>
            <Route
              path="/auth/news-announcements/:id"
              element={<DetailPage />}
            />
          </Routes>
        </MemoryRouter>
      </TestProvider>,
    );
  }

  test('renders loading skeleton when fetching', () => {
    mockedUseFetch.mockImplementation((url: string) => {
      if (url.includes('/announcements/')) {
        return { isFetching: true };
      }
    });

    renderWithRouter();
    expect(screen.getByTestId('skeleton-loader')).toBeInTheDocument(); // You may need to add data-testid to <DetailSkeletonLoader />
  });

  test('shows not found message when no data', async () => {
    mockedUseFetch.mockImplementation((url: string) => {
      if (url.includes('/announcements/')) {
        return { isFetching: false, data: null };
      }
    });

    renderWithRouter();
    expect(
      await screen.findByText(/announcement you're looking for doesn't exist/i),
    ).toBeInTheDocument();
  });
});
