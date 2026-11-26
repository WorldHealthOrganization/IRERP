import { TestProvider } from '@/tests/component/TestProvider';
import PostSkeletonLoader from '@pages/auth/announcement/components/postSkeletonLoader';
import { render, screen } from '@testing-library/react';

describe('<PostSkeletonLoader />', () => {
  beforeEach(() => {
    render(
      <TestProvider>
        <PostSkeletonLoader />
      </TestProvider>,
    );
  });

  test('renders wrapper', () => {
    expect(screen.getByTestId('post-skeleton-wrapper')).toBeInTheDocument();
  });

  test('renders header skeletons', () => {
    expect(screen.getByTestId('skeleton-date')).toBeInTheDocument();
    expect(screen.getByTestId('skeleton-title')).toBeInTheDocument();
    expect(screen.getByTestId('skeleton-tag')).toBeInTheDocument();
  });

  test('renders user info skeletons', () => {
    expect(screen.getByTestId('skeleton-avatar')).toBeInTheDocument();
    expect(screen.getByTestId('skeleton-username')).toBeInTheDocument();
  });
  test('renders user content', () => {
    expect(screen.getByTestId('skeleton-content1')).toBeInTheDocument();
    expect(screen.getByTestId('skeleton-content2')).toBeInTheDocument();
    expect(screen.getByTestId('skeleton-content3')).toBeInTheDocument();
    expect(screen.getByTestId('skeleton-content4')).toBeInTheDocument();
    expect(screen.getByTestId('skeleton-content5')).toBeInTheDocument();
  });

  test('renders read more skeleton', () => {
    expect(screen.getByTestId('skeleton-readmore')).toBeInTheDocument();
  });
});
