import DetailSkeletonLoader from '@pages/auth/announcement/components/detailSkeletonLoader';
import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { TestProvider } from '../component/TestProvider';

describe('DetailSkeletonLoader Component', () => {
  const renderDetailSkeleton = () => {
    render(
      <TestProvider>
        <DetailSkeletonLoader />
      </TestProvider>,
    );
  };
  test('renders title skeleton', () => {
    renderDetailSkeleton();
    expect(screen.getByTestId('title-skeleton')).toBeInTheDocument();
  });
  test('renders skeleton. ', () => {
    renderDetailSkeleton();
    expect(screen.getByTestId('content-skeleton')).toBeInTheDocument();
  });
});
