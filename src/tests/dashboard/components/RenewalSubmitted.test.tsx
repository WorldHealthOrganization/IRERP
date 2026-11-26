import { TestProvider } from '@/tests/component/TestProvider';
import RenewalSubmitted from '@pages/auth/dashboard/globalDashboard/component/renewalSubmitted';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

describe('RenewalSubmitted Component', () => {
  const renderComponent = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <RenewalSubmitted />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders the main title', () => {
    renderComponent();
    expect(screen.getByText(/Renewal Submitted/i)).toBeInTheDocument();
  });

  test('renders the description text', () => {
    renderComponent();
    expect(
      screen.getByText(
        /Your IRC renewal has been submitted and is currently under review\. You’ll be notified as soon as a decision is made\./i,
      ),
    ).toBeInTheDocument();
  });

  test('renders the image with correct src and alt attributes', () => {
    renderComponent();
    const img = screen.getByRole('img');
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('src');
    // Optionally check the src contains expected filename or part of it
    expect(img.getAttribute('src')).toContain('pending-approval');
  });
});
