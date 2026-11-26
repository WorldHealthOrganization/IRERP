// Put this at the very top of your test file
vi.stubEnv('VITE_DATE_FORMAT', 'MMM D, YYYY');
import { MantineProvider } from '@mantine/core';
import UpcomingPhysicalVisit from '@pages/auth/dashboard/components/dashboardUpdate/components/UpcomingPhysicalVisit';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

// Mock useNavigate from react-router-dom
const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// ✅ Mock VITE_DATE_FORMAT so dayjs always formats dates correctly
beforeAll(() => {
  (import.meta as any).env = {
    ...import.meta.env,
    VITE_DATE_FORMAT: 'MMM D, YYYY',
  };
});

describe('UpcomingPhysicalVisit', () => {
  const baseData = {
    id: '123',
    role: 'admin',
    upcoming_physical_visit: {
      scheduled_date: '2025-06-30',
      description: 'Please prepare documents.',
    },
  };

  afterEach(() => {
    vi.clearAllMocks();
  });

  test('renders correctly for admin with description', () => {
    render(
      <MantineProvider
        theme={{
          colors: {
            purple: [
              '#f3e8ff',
              '#e9d5ff',
              '#d8b4fe',
              '#c084fc',
              '#a855f7',
              '#9333ea',
              '#7e22ce',
              '#6b21a8',
              '#581c87',
              '#4c1d95',
            ],
          },
        }}
      >
        <MemoryRouter>
          <UpcomingPhysicalVisit data={baseData as any} />
        </MemoryRouter>
      </MantineProvider>,
    );

    expect(screen.getByText(/Upcoming Physical Visit/i)).toBeInTheDocument();
    expect(
      screen.getByText(/A physical verification visit is scheduled for/i),
    ).toBeInTheDocument();
    expect(screen.getByText('Jun 30, 2025')).toBeInTheDocument();
    expect(screen.getByText(/Please prepare documents\./)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /View Visit Details/i }),
    ).toBeInTheDocument();
  });

  test('renders correctly for non-admin without description', () => {
    const data = {
      ...baseData,
      role: 'member',
      upcoming_physical_visit: {
        scheduled_date: '2025-07-01',
        description: '',
      },
    };

    render(
      <MantineProvider
        theme={{
          colors: {
            purple: [
              '#f3e8ff',
              '#e9d5ff',
              '#d8b4fe',
              '#c084fc',
              '#a855f7',
              '#9333ea',
              '#7e22ce',
              '#6b21a8',
              '#581c87',
              '#4c1d95',
            ],
          },
        }}
      >
        <MemoryRouter>
          <UpcomingPhysicalVisit data={data as any} />
        </MemoryRouter>
      </MantineProvider>,
    );

    expect(screen.getByText(/Upcoming Physical Visit/i)).toBeInTheDocument();
    expect(
      screen.getByText(/A physical verification visit is scheduled for/i),
    ).toBeInTheDocument();
    expect(screen.getByText('Jul 1, 2025')).toBeInTheDocument();
    expect(
      screen.queryByText(/Please prepare documents\./),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /View Visit Details/i }),
    ).not.toBeInTheDocument();
  });

  test('navigates to physical visit details when button clicked', () => {
    render(
      <MantineProvider
        theme={{
          colors: {
            purple: [
              '#f3e8ff',
              '#e9d5ff',
              '#d8b4fe',
              '#c084fc',
              '#a855f7',
              '#9333ea',
              '#7e22ce',
              '#6b21a8',
              '#581c87',
              '#4c1d95',
            ],
          },
        }}
      >
        <MemoryRouter>
          <UpcomingPhysicalVisit data={baseData as any} />
        </MemoryRouter>
      </MantineProvider>,
    );

    const button = screen.getByRole('button', { name: /View Visit Details/i });
    fireEvent.click(button);

    expect(mockNavigate).toHaveBeenCalledWith('/auth/irc/123/physical-visit');
  });
});
