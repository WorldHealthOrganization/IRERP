import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi } from 'vitest';

import useFetch from '@hooks/useFetch';
import CmsContentPage, {
  CMS_PAGE_ROUTE,
} from '@pages/cmsContentPage/cmsContentPage';
import { TestProvider } from '../component/TestProvider';

global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
// Mock all necessary modules
vi.mock('@hooks/useFetch', () => ({
  default: vi.fn(),
}));

const mockUseFetch = useFetch as unknown as ReturnType<typeof vi.fn>;

describe('<CmsContentPage />', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderWithSlug = (slug: string) =>
    render(
      <TestProvider>
        <MemoryRouter initialEntries={[`/cms/${slug}`]}>
          <Routes>
            <Route path={CMS_PAGE_ROUTE} element={<CmsContentPage />} />
          </Routes>
        </MemoryRouter>
      </TestProvider>,
    );

  it('renders fallback title when title is "Terms of Use"', () => {
    mockUseFetch.mockReturnValueOnce({
      isLoading: false,
      data: {
        data: {
          results: [
            {
              slug: 'terms-of-use',
              title: 'Terms of Use',
              content: '<p>This is terms content</p>',
            },
          ],
        },
      },
    });

    renderWithSlug('terms-of-use');

    expect(screen.getByText('Our Terms of Service')).toBeInTheDocument();
    expect(screen.getByText('This is terms content')).toBeInTheDocument();
  });

  it('renders custom title and content from CMS', () => {
    mockUseFetch.mockReturnValueOnce({
      isLoading: false,
      data: {
        data: {
          results: [
            {
              slug: 'privacy',
              title: 'Privacy Policy',
              content: '<strong>Read this carefully</strong>',
            },
          ],
        },
      },
    });

    renderWithSlug('privacy');

    expect(screen.getByText('Privacy Policy')).toBeInTheDocument();
    expect(screen.getByText('Read this carefully')).toBeInTheDocument();
  });

  it('renders nothing when no CMS data available', () => {
    mockUseFetch.mockReturnValueOnce({
      isLoading: false,
      data: {
        data: {
          results: [],
        },
      },
    });

    renderWithSlug('empty-page');

    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(screen.queryByText(/terms|privacy/i)).not.toBeInTheDocument();
  });
});
