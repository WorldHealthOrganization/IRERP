import AdminActiveSummaryComponent from '@pages/auth/ircReview/ircSummary/components/adminAction/components/active';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

const renderWithQueryClient = (ui: React.ReactNode) => {
  const queryClient = new QueryClient();
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
  );
};

vi.mock(
  '@pages/auth/ircReview/ircSummary/components/adminAction/components/active/activeSummaryContent',
  () => ({
    __esModule: true,
    default: () => <div data-testid="ActiveSummaryContent" />,
  }),
);

describe('AdminActiveSummaryComponent', () => {
  it('renders ActiveSummaryContent', () => {
    renderWithQueryClient(
      <MemoryRouter>
        <AdminActiveSummaryComponent />
      </MemoryRouter>,
    );
    expect(screen.getByTestId('ActiveSummaryContent')).toBeInTheDocument();
  });
});
