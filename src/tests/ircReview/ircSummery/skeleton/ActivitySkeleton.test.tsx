import { TestProvider } from '@/tests/component/TestProvider';
import ActivitySkeleton from '@pages/auth/ircReview/ircSummary/components/skeleton/activitySkeleton';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

// Mock Timeline.Item to just render children (avoid Mantine context error)
vi.mock('@mantine/core', async () => {
  const actual =
    await vi.importActual<typeof import('@mantine/core')>('@mantine/core');
  return {
    ...actual,
    Timeline: {
      ...actual.Timeline,
      Item: ({ children, ...props }: any) => (
        <div data-testid="timeline-item" {...props}>
          {children}
        </div>
      ),
    },
  };
});

describe('<ActivitySkeleton />', () => {
  it('renders 5 timeline items', () => {
    render(
      <TestProvider>
        <ActivitySkeleton />
      </TestProvider>,
    );
    const items = screen.getAllByTestId('timeline-item');
    expect(items).toHaveLength(5);
  });

  it('renders correct number of skeletons', () => {
    render(
      <TestProvider>
        <ActivitySkeleton />
      </TestProvider>,
    );
    // Your component renders 1 circle + 4 skeletons per item = 5 per item * 5 items = 25 total skeletons
    const skeletons1 = screen.getAllByTestId('skeleton'); // circle skeleton
    const skeletons2 = screen.getAllByTestId('skeleton1');
    const skeletons3 = screen.getAllByTestId('skeleton2');
    const skeletons4 = screen.getAllByTestId('skeleton3');
    const skeletons5 = screen.getAllByTestId('skeleton4');
    const totalSkeletons =
      skeletons1.length +
      skeletons2.length +
      skeletons3.length +
      skeletons4.length +
      skeletons5.length;
    expect(totalSkeletons).toBe(5 * 5); // 5 skeletons per item, 5 items
  });
});
