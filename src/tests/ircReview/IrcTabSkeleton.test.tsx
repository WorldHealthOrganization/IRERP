import IrcTabSkeleton from '@pages/auth/ircReview/IrcTabSkeleton';
import { render, screen } from '@testing-library/react';
import { TestProvider } from '../component/TestProvider';

describe('IrcTabSkeleton', () => {
  beforeEach(() => {
    render(
      <TestProvider>
        <IrcTabSkeleton />
      </TestProvider>,
    );
  });

  it('renders title skeleton with correct size', () => {
    const titleSkeleton = screen.getByTestId('skeleton-title');
    expect(titleSkeleton).toBeInTheDocument();
  });

  it('renders line 1 skeleton with correct size', () => {
    const line1 = screen.getByTestId('skeleton-line-1');
    expect(line1).toBeInTheDocument();
  });

  it('renders line 2 skeleton with correct size', () => {
    const line2 = screen.getByTestId('skeleton-line-2');
    expect(line2).toBeInTheDocument();
  });

  it('renders line 3 skeleton with correct size', () => {
    const line3 = screen.getByTestId('skeleton-line-3');
    expect(line3).toBeInTheDocument();
  });

  it('renders line 4 skeleton with correct size', () => {
    const line4 = screen.getByTestId('skeleton-line-4');
    expect(line4).toBeInTheDocument();
  });
});
