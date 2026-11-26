import { TestProvider } from '@/tests/component/TestProvider';
import NoData from '@pages/auth/settings/userManagement/components/noData';
import { render, screen } from '@testing-library/react';

describe('NoData component', () => {
  it('renders the image and texts correctly', () => {
    render(
      <TestProvider>
        <NoData />
      </TestProvider>,
    );

    // Check if image with alt text "No Data" is rendered
    const image = screen.getByAltText('No Data');
    expect(image).toBeInTheDocument();

    // Check for main text
    expect(screen.getByText('No matching Users found')).toBeInTheDocument();

    // Check for secondary text
    expect(
      screen.getByText('Please try different search terms.'),
    ).toBeInTheDocument();
  });
});
