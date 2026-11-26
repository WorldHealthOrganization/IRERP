import { TestProvider } from '@/tests/component/TestProvider';
import IrcApplicationActionSkeleton from '@pages/auth/ircReview/ircSummary/components/skeleton/ircApplicationActionSkeleton';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('<IrcApplicationActionSkeleton />', () => {
  const renderIrcApplicationActionSkeleton = () => {
    render(
      <TestProvider>
        <IrcApplicationActionSkeleton />
      </TestProvider>,
    );
  };
  it('renders outer wrapper stack', () => {
    renderIrcApplicationActionSkeleton();
    // Outer wrapper stack
    expect(screen.getByTestId('outer-stack')).toBeInTheDocument();
  });
  it('renders text skeleton', () => {
    renderIrcApplicationActionSkeleton();

    expect(screen.getByTestId('text-skeleton-stack')).toBeInTheDocument();
    expect(screen.getByTestId('skeleton-text-1')).toBeInTheDocument();
    expect(screen.getByTestId('skeleton-text-2')).toBeInTheDocument();
    expect(screen.getByTestId('skeleton-text-3')).toBeInTheDocument();
  });
  it('renders card copnatiner skeleton', () => {
    renderIrcApplicationActionSkeleton();

    // Card container
    expect(screen.getByTestId('card')).toBeInTheDocument();
  });
  it('renders skeleton card  skeleton.', () => {
    renderIrcApplicationActionSkeleton();
    // Skeleton inside the card
    expect(screen.getByTestId('skeleton-card')).toBeInTheDocument();
  });
});
