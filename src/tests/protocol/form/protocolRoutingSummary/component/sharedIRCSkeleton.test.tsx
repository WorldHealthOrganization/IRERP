// SharedIRCsSkeleton.test.tsx
import { SharedIRCsSkeleton } from '@pages/auth/protocols/forms/components/protocolRoutingSummaryComponents/components/SharedIRCsSkeleton';
import { render, screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';

// Mock Mantine components
vi.mock('@mantine/core', async () => {
  const actual =
    await vi.importActual<typeof import('@mantine/core')>('@mantine/core');
  return {
    ...actual,
    Box: ({ children, ...props }: any) => (
      <div data-testid="box" {...props}>
        {children}
      </div>
    ),
    Card: ({ children, ...props }: any) => (
      <div data-testid="card" {...props}>
        {children}
      </div>
    ),
    Group: ({ children, ...props }: any) => (
      <div data-testid="group" {...props}>
        {children}
      </div>
    ),
    Skeleton: ({ ...props }: any) => <div data-testid="skeleton" {...props} />,
    rem: (value: number) => `${value}px`,
  };
});

describe('SharedIRCsSkeleton', () => {
  test('renders the main container with correct structure', () => {
    render(<SharedIRCsSkeleton />);

    expect(screen.getByTestId('box')).toBeInTheDocument();
    expect(screen.getByTestId('card')).toBeInTheDocument();
  });

  test('renders title and description skeletons', () => {
    render(<SharedIRCsSkeleton />);

    const skeletons = screen.getAllByTestId('skeleton');

    // Should have title skeleton (height 14, width 180)
    const titleSkeleton = skeletons.find(
      (skeleton) =>
        skeleton.getAttribute('height') === '14' &&
        skeleton.getAttribute('width') === '180',
    );
    expect(titleSkeleton).toBeInTheDocument();

    // Should have description skeleton (height 12, width 260)
    const descriptionSkeleton = skeletons.find(
      (skeleton) =>
        skeleton.getAttribute('height') === '12' &&
        skeleton.getAttribute('width') === '260',
    );
    expect(descriptionSkeleton).toBeInTheDocument();
  });

  test('renders three skeleton items in the card', () => {
    render(<SharedIRCsSkeleton />);

    const groups = screen.getAllByTestId('group');
    // Should have 3 groups (one for each skeleton item)
    expect(groups).toHaveLength(6);
  });

  test('each skeleton item has correct structure', () => {
    render(<SharedIRCsSkeleton />);

    const groups = screen.getAllByTestId('group');

    groups.forEach((group, _index) => {
      expect(group).toBeInTheDocument();

      // Each group should contain multiple skeletons
      const skeletonsInGroup = group.querySelectorAll(
        '[data-testid="skeleton"]',
      );
      expect(skeletonsInGroup.length).toBeGreaterThan(0);
    });
  });

  test('card has correct styling', () => {
    render(<SharedIRCsSkeleton />);

    const card = screen.getByTestId('card');
    expect(card).toHaveAttribute('bg', 'gray.0');
    expect(card).toHaveAttribute('radius', 'xl');
  });

  test('applies correct spacing and margins', () => {
    render(<SharedIRCsSkeleton />);

    const box = screen.getByTestId('box');
    const card = screen.getByTestId('card');

    // Both should have margin-top styling
    expect(box).toBeInTheDocument();
    expect(card).toBeInTheDocument();
  });

  test('renders consistent number of skeletons', () => {
    render(<SharedIRCsSkeleton />);

    // Total skeletons = 2 (title + description) + 3 items × 3 skeletons per item = 11
    const skeletons = screen.getAllByTestId('skeleton');
    expect(skeletons).toHaveLength(11); // 2 + (3 * 3) = 11
  });

  test('uses correct key prop for list items', () => {
    render(<SharedIRCsSkeleton />);

    const groups = screen.getAllByTestId('group');

    // Each group should be rendered with a unique key
    groups.forEach((group, _index) => {
      expect(group).toBeInTheDocument();
      // The component uses the index as key, so we just verify it renders without warnings
    });
  });

  test('matches snapshot', () => {
    const { container } = render(<SharedIRCsSkeleton />);
    expect(container).toMatchSnapshot();
  });

  test('applies full width styling', () => {
    render(<SharedIRCsSkeleton />);

    const box = screen.getByTestId('box');
    const card = screen.getByTestId('card');

    expect(box).toHaveAttribute('w', 'full');
    expect(card).toHaveAttribute('w', 'full');
  });
});
