import { TestProvider } from '@/tests/component/TestProvider';
import NoData from '@pages/auth/settings/auditLog/components/noData';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

describe('NoData component', () => {
  test('renders image and text content', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <NoData />
        </MemoryRouter>
      </TestProvider>,
    );

    const image = screen.getByAltText(/no data/i);
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src');

    expect(screen.getByText(/no matching log found/i)).toBeInTheDocument();
    expect(screen.getByText(/please try different terms/i)).toBeInTheDocument();
  });
});
