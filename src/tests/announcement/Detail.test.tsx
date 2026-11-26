import Detail from '@pages/announcements/component/Detail';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, vi } from 'vitest';
import { TestProvider } from '../component/TestProvider';

// ✅ Mock useParams to return a dummy ID
vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useParams: () => ({ id: '1' }),
    useNavigate: () => vi.fn(),
  };
});

// ✅ Mock your custom fetch hook
vi.mock('@hooks/useFetch', () => ({
  default: () => ({
    isFetching: false,
    data: {
      data: {
        results: [
          {
            id: '1',
            title: 'Test Announcement',
            content: '<p>This is the announcement content</p>',
            created_by: 'Admin',
            created_at: '2024-01-01T00:00:00Z',
            profile_photo: '/profile.jpg',
            announcement_type: 'Important',
            related_files: [
              { id: 'img1', file: 'image.jpg', title: 'Image File' },
              { id: 'doc1', file: 'file.pdf', title: 'PDF File' },
            ],
          },
        ],
      },
    },
  }),
}));

describe('Detail announcement page ', async () => {
  const renderDetailPage = () => {
    render(
      <TestProvider>
        <MemoryRouter initialEntries={['/news-announcements/1']}>
          <Routes>
            <Route path="/news-announcements/:id" element={<Detail />} />
          </Routes>
        </MemoryRouter>
      </TestProvider>,
    );
  };
  test('render detail component', async () => {
    renderDetailPage();
    expect(await screen.findByText('Test Announcement')).toBeInTheDocument();
  });
  test('render ceated by', async () => {
    renderDetailPage();
    expect(await screen.findByText('Admin')).toBeInTheDocument();
  });
  test('render content', async () => {
    renderDetailPage();
    expect(
      await screen.findByText('This is the announcement content'),
    ).toBeInTheDocument();
  });
  test('created at  ', async () => {
    renderDetailPage();
    expect(await screen.findByText('Jan 1, 2024')).toBeInTheDocument();
  });
  test('Download file ', async () => {
    renderDetailPage();
    expect(await screen.findByText('PDF File')).toBeInTheDocument();
  });
});
