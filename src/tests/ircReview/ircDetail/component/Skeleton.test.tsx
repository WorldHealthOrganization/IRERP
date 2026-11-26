import { TestProvider } from '@/tests/component/TestProvider';
import DetailSkeleton from '@pages/auth/ircReview/ircDetails/components/skeleton';
import { render, screen } from '@testing-library/react';

describe('DetailSkeleton Component', () => {
  const renderComponent = () =>
    render(
      <TestProvider>
        <DetailSkeleton />
      </TestProvider>,
    );
  it('renders the main skeleton container', () => {
    renderComponent();
    expect(screen.getByTestId('detail-skeleton')).toBeInTheDocument();
  });

  it('renders section 1 with correct structure', () => {
    renderComponent();

    // Check section header
    const section1Header = screen.getByTestId('section-1-header');
    expect(section1Header).toBeInTheDocument();

    // Check grid structure
    const section1Grid = screen.getByTestId('section-1-grid');
    expect(section1Grid).toBeInTheDocument();

    // Check columns
    expect(screen.getByTestId('first-col-1')).toBeInTheDocument();
    expect(screen.getByTestId('first-col-2')).toBeInTheDocument();
    expect(screen.getByTestId('first-col-3')).toBeInTheDocument();

    // Verify skeleton line counts in columns
  });

  it('renders the first divider', () => {
    renderComponent();
    const divider = screen.getByTestId('divider-1');
    expect(divider).toBeInTheDocument();
  });

  it('renders section 2 with correct structure', () => {
    renderComponent();

    // Check section header
    const section2Header = screen.getByTestId('section-2-header');
    expect(section2Header).toBeInTheDocument();

    // Check grid structure
    const section2Grid = screen.getByTestId('section-2-grid');
    expect(section2Grid).toBeInTheDocument();

    // Check columns
    expect(screen.getByTestId('second-col-1')).toBeInTheDocument();
    expect(screen.getByTestId('second-col-2')).toBeInTheDocument();
    expect(screen.getByTestId('second-col-3')).toBeInTheDocument();

    // Verify all columns have 3 skeleton lines
    const columns = [
      screen.getByTestId('second-col-1'),
      screen.getByTestId('second-col-2'),
      screen.getByTestId('second-col-3'),
    ];

    columns.forEach((column) => {
      expect(column.querySelectorAll('.mantine-Skeleton-root')).toHaveLength(3);
    });
  });

  it('renders the second divider', () => {
    renderComponent();
    const divider = screen.getByTestId('divider-2');
    expect(divider).toBeInTheDocument();
  });

  it('renders the final grid section with large skeletons', () => {
    renderComponent();

    const finalGrid = screen.getByTestId('final-grid');
    expect(finalGrid).toBeInTheDocument();

    // Check large skeletons
    const largeSkeleton1 = screen.getByTestId('large-skeleton-1');
    const largeSkeleton2 = screen.getByTestId('large-skeleton-2');

    expect(largeSkeleton1).toBeInTheDocument();
    expect(largeSkeleton2).toBeInTheDocument();
  });
});
