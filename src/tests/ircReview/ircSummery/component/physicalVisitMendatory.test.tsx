import { TestProvider } from '@/tests/component/TestProvider';
import { modals } from '@mantine/modals';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

// Mock react-router-dom's useParams
vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useParams: () => ({ id: '123' }),
  };
});

// Mock useIrc hook
import useIrc from '@hooks/useIrc';
vi.mock('@hooks/useIrc', () => ({
  __esModule: true,
  default: vi.fn(() => ({
    data: {
      data: {
        marked_for_physical_visit: false,
      },
    },
  })),
}));

// Mock @mantine/modals
vi.mock('@mantine/modals', () => ({
  modals: {
    open: vi.fn(),
    close: vi.fn(),
  },
}));

// Mock PhysicalVisitModal so it doesn't render full component
vi.mock('../../physicalVisit/PhysicalVisitModal', () => () => (
  <div>Physical Visit Modal</div>
));

import PhysicalVisitMendatory from '@pages/auth/ircReview/ircSummary/components/PhysicalVisitMendatory';

describe('PhysicalVisitMendatory component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (useIrc as unknown as ReturnType<typeof vi.fn>).mockImplementation(() => ({
      data: { data: { marked_for_physical_visit: false } },
    }));
  });

  test('renders action required card with correct texts and badge', () => {
    render(
      <TestProvider>
        <MemoryRouter initialEntries={['/irc/123']}>
          <PhysicalVisitMendatory />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(screen.getByText(/Action Required/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Physical Visit is Mandatory/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /A physical visit must be conducted before this submission can proceed./i,
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(/System-Flagged/i)).toBeInTheDocument();
  });

  test('schedule button is enabled when visit is not marked', () => {
    render(
      <TestProvider>
        <MemoryRouter initialEntries={['/irc/123']}>
          <PhysicalVisitMendatory />
        </MemoryRouter>
      </TestProvider>,
    );

    const button = screen.getByRole('button', {
      name: /Schedule Physical Visit/i,
    });
    expect(button).toBeEnabled();
    expect(button).toHaveStyle({ cursor: 'pointer' });
  });

  test('schedule button is disabled and has correct style when visit is marked', () => {
    (useIrc as unknown as ReturnType<typeof vi.fn>).mockImplementation(() => ({
      data: { data: { marked_for_physical_visit: true } },
    }));

    render(
      <TestProvider>
        <MemoryRouter initialEntries={['/irc/123']}>
          <PhysicalVisitMendatory />
        </MemoryRouter>
      </TestProvider>,
    );

    const button = screen.getByRole('button', {
      name: /Schedule Physical Visit/i,
    });
    expect(button).toBeDisabled();
    expect(button).toHaveStyle({ cursor: 'not-allowed' });
  });

  test('clicking schedule button opens modal', () => {
    render(
      <TestProvider>
        <MemoryRouter initialEntries={['/irc/123']}>
          <PhysicalVisitMendatory />
        </MemoryRouter>
      </TestProvider>,
    );

    const button = screen.getByRole('button', {
      name: /Schedule Physical Visit/i,
    });
    fireEvent.click(button);

    expect(modals.open).toHaveBeenCalledWith(
      expect.objectContaining({
        modalId: 'physical-visit',
        size: 'md',
        centered: true,
        padding: 0,
        withCloseButton: false,
      }),
    );
  });
});
