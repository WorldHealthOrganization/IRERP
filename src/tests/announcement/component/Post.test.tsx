// src/tests/Post.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import Post from '@pages/auth/announcement/components/Post';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import { vi, type Mock } from 'vitest';

vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useNavigate: vi.fn(),
  };
});

const mockedNavigate = useNavigate as unknown as Mock;

const mockPost = {
  title: 'Test Announcement',
  tag: 'news',
  content: '<p>This is <strong>HTML</strong> content</p>',
  id: 42,
  user: 'John Doe',
  start_date: new Date('2023-12-01'),
  created_date: new Date().toISOString(),
  profile_image: 'https://example.com/avatar.jpg',
};

describe('<Post />', () => {
  // Setup function to render and mock navigate
  const setup = (showLink = true) => {
    const navigate = vi.fn();
    mockedNavigate.mockReturnValue(navigate);

    render(
      <TestProvider>
        <MemoryRouter>
          <Post {...mockPost} showLink={showLink} />
        </MemoryRouter>
      </TestProvider>,
    );

    return { navigate };
  };

  test('renders all post data correctly', () => {
    setup();

    expect(screen.getByTestId('post-title')).toHaveTextContent(
      'Test Announcement',
    );
    expect(screen.getByTestId('post-tag')).toHaveTextContent('news');
    expect(screen.getByTestId('post-avatar')).toBeInTheDocument();
    expect(screen.getByText('John Doe')).toBeInTheDocument(); // user text has no testid, so plain getByText
    expect(screen.getByTestId('post-content').innerHTML).toContain(
      '<strong>HTML</strong>',
    );
    expect(screen.getByTestId('post-readmore')).toHaveTextContent('Read more');
    expect(screen.getByText('Dec 1, 2023')).toBeInTheDocument(); // VITE_DATE_FORMAT is fixed in vitest.config.js
  });

  test('navigates to correct route on container click when showLink is true', async () => {
    const { navigate } = setup(true);

    await userEvent.click(screen.getByTestId('post-container'));

    expect(navigate).toHaveBeenCalledWith(
      '/auth/news-announcements/42/detail-page',
    );
  });

  test('navigates to correct route on container click when showLink is false', async () => {
    const { navigate } = setup(false);

    await userEvent.click(screen.getByTestId('post-container'));

    expect(navigate).toHaveBeenCalledWith('/news-announcements/42/detail');
  });
});
