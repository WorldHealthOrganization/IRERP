import { TestProvider } from '@/tests/component/TestProvider';
import ResearchProfileSkeleton from '@pages/auth/ircReview/researchProfile/components/skeleton';
import { render, screen } from '@testing-library/react';

describe('ResearchProfileSkeleton', () => {
  it('renders expected number of skeleton lines', () => {
    render(
      <TestProvider>
        <ResearchProfileSkeleton />
      </TestProvider>,
    );

    const skeletonLines = screen.getAllByTestId('research-skeleton-line');
    expect(skeletonLines.length).toBeGreaterThanOrEqual(12);
  });
});
