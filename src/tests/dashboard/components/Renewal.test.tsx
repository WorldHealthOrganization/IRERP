import { TestProvider } from '@/tests/component/TestProvider';
import { TDashboard } from '@/validations/dashboard.validation';
import Renewal from '@pages/auth/dashboard/components/dashboardUpdate/components/Renewal';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import { vi, type Mock } from 'vitest';

vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useNavigate: vi.fn(),
  };
});

// Mock RenewalSubmitted since it's a child component
vi.mock(
  '@pages/auth/dashboard/globalDashboard/component/renewalSubmitted',
  () => ({
    __esModule: true,
    default: () => (
      <div data-testid="renewal-submitted">Renewal Submitted Component</div>
    ),
  }),
);

// Mock StartRenewalButton since it's a child component
vi.mock('@components/IRC/startRenewalButton', () => ({
  __esModule: true,
  default: ({ title }: { title: string }) => <button>{title}</button>,
}));

describe('Renewal', () => {
  const baseData: TDashboard = {
    id: 1,
    name: 'Demo IRC',
    role: 'admin',
    compliance: true,
    renewal_warning: false,
    membership_resigned: false,
    upcoming_physical_visit: {},
    renewal_stage: 'pending_resubmission',
    under_renewal: true,
    has_renewal_files: true,
    renewal_deadline: 10,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders renewal submit card when under_renewal and pending_resubmission with files', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <Renewal data={baseData} />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(screen.getByText('Renewal to Submit Renewal')).toBeInTheDocument();
    expect(
      screen.getByText(/all required documents are uploaded/i),
    ).toBeInTheDocument();
    expect(screen.getByText('Submit for Renewal')).toBeInTheDocument();
    expect(screen.getByText(/deadline:in 10 days/i)).toBeInTheDocument();
  });

  test('renders renewal submit card when under_renewal and pending_resubmission without files', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <Renewal data={{ ...baseData, has_renewal_files: false }} />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(screen.getByText('Renewal to Submit Renewal')).toBeInTheDocument();
    expect(
      screen.getByText(/please upload all the required documents/i),
    ).toBeInTheDocument();
    expect(screen.getByText('Upload & Submit')).toBeInTheDocument();
  });

  test('renders RenewalSubmitted component when under_renewal but renewal_stage not pending_resubmission', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <Renewal data={{ ...baseData, renewal_stage: 'submitted' }} />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(screen.getByText('Renewal')).toBeInTheDocument();
    expect(screen.getByTestId('renewal-submitted')).toBeInTheDocument();
  });

  test('navigates to summary page on submit button click', () => {
    const navigate = vi.fn();
    (useNavigate as unknown as Mock).mockReturnValue(navigate);

    render(
      <TestProvider>
        <MemoryRouter>
          <Renewal data={baseData} />
        </MemoryRouter>
      </TestProvider>,
    );

    screen.getByText('Submit for Renewal').click();
    expect(navigate).toHaveBeenCalledWith('/auth/irc/1/summary');
  });

  test('navigates to summary page on prepare renewal button click', () => {
    const navigate = vi.fn();
    (useNavigate as unknown as Mock).mockReturnValue(navigate);

    render(
      <TestProvider>
        <MemoryRouter>
          <Renewal data={{ ...baseData, under_renewal: false }} />
        </MemoryRouter>
      </TestProvider>,
    );

    screen.getByText('Prepare for Renewal').click();
    expect(navigate).toHaveBeenCalledWith('/auth/irc/1/summary');
  });
});
