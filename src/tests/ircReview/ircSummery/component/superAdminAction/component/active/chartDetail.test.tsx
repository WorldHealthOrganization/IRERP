class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

global.ResizeObserver = ResizeObserver;

import { TestProvider } from '@/tests/component/TestProvider';
import ChartDetail from '@pages/auth/ircReview/ircSummary/components/superAdminAction/components/active/chartDetail';
import { render, screen } from '@testing-library/react';

describe('ChartDetail', () => {
  it('renders main titles and buttons', () => {
    render(
      <TestProvider>
        <ChartDetail />
      </TestProvider>,
    );

    // Check main section titles
    expect(screen.getByText('Reports')).toBeInTheDocument();
    expect(screen.getByText('Protocols')).toBeInTheDocument();
    expect(screen.getByText('Training Complains Rate')).toBeInTheDocument();
    expect(screen.getByText('Average Review Time')).toBeInTheDocument();

    // Check "View all" button
    expect(
      screen.getByRole('button', { name: /view all/i }),
    ).toBeInTheDocument();

    // Check counts inside cards
    expect(screen.getAllByText('12')).toHaveLength(2); // Submitted and Reviewed counts

    expect(screen.getByText('87%')).toBeInTheDocument();
    expect(screen.getByText('814 days')).toBeInTheDocument();

    // Check some descriptive texts
    expect(
      screen.getByText(/of members have valid training certificates/i),
    ).toBeInTheDocument();

    // Check presence of SVG (LineChart renders svg)
    // Mantine LineChart doesn't add data-testid by default,
    // so fallback: check for svg elements inside the container
    const svgElements = document.querySelectorAll('svg');
    expect(svgElements.length).toBeGreaterThan(0);
  });
});
