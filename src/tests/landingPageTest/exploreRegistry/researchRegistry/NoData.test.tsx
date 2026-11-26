import { TestProvider } from '@/tests/component/TestProvider';
import { MantineProvider } from '@mantine/core';
import NoData from '@pages/exploreRegistries/ResearcherRegistry/components/nodata';
import { render, screen } from '@testing-library/react';

describe('NoData component', () => {
  const renderNoData = () => {
    render(
      <TestProvider>
        <MantineProvider>
          <NoData />
        </MantineProvider>
      </TestProvider>,
    );
  };

  it('should render the title', () => {
    renderNoData();
    expect(
      screen.getByText('No matching Reseachers found'),
    ).toBeInTheDocument();
  });
  it('should render the description', () => {
    renderNoData();

    expect(
      screen.getByText('Please try different search terms.'),
    ).toBeInTheDocument();
  });
});
