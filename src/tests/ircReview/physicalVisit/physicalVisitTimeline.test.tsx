import { TestProvider } from '@/tests/component/TestProvider';
import PhysicalVisitTimeline from '@pages/auth/ircReview/physicalVisit/physicalVisitTimeline';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

// Mock ResizeObserver for Mantine components that use it
class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
global.ResizeObserver = ResizeObserver;

// Mock Translation component with known keys
vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => {
    const mockTranslations: Record<string, string> = {
      'pendingCardStatus.scheduleDateText': 'Scheduled Visit',
      'pendingCardStatus.cancelBtn': 'Cancel',
      'pendingCardStatus.doneBtn': 'Done',
    };
    return <span>{mockTranslations[tkey] || tkey}</span>;
  },
}));

// Mock hooks
vi.mock('@hooks/useIrc', () => ({
  default: () => ({
    data: {
      data: {
        irc_status: 'active',
      },
    },
  }),
}));

vi.mock('@hooks/useFetch', () => ({
  default: vi.fn(() => ({
    data: {
      data: {
        results: [
          {
            date: new Date().toISOString(),
            status: 'pending',
            description: 'Scheduled visit',
            created_date: new Date().toISOString(),
          },
          {
            date: new Date().toISOString(),
            status: 'completed',
            description: 'Visit completed',
            created_date: new Date().toISOString(),
          },
        ],
      },
    },
  })),
}));

vi.mock('@utils/rolePermissions', () => ({
  useRolePermission: () => ({
    checkPermission: () => true,
  }),
}));

// Properly mock mantine modals with spy on open()
vi.mock('@mantine/modals', async () => {
  const actual =
    await vi.importActual<typeof import('@mantine/modals')>('@mantine/modals');
  return {
    ...actual,
    modals: {
      ...actual.modals,
      open: vi.fn(),
    },
  };
});

// Mock child components
vi.mock('../physicalVisitModal', () => ({
  __esModule: true,
  default: () => <div>MockPhysicalVisitModal</div>,
}));

vi.mock('../cancelPhysicalVisitModal', () => ({
  __esModule: true,
  default: () => <div>MockCancelPhysicalVisit</div>,
}));

vi.mock('../competePhysicalVisitModal', () => ({
  __esModule: true,
  default: () => <div>MockCompletePhysicalVisit</div>,
}));

vi.mock('../statusCard', () => ({
  __esModule: true,
  default: () => <div data-testid="mock-status-card">MockStatusCard</div>,
}));

// Import modals after mocking to ensure spy works
import { modals } from '@mantine/modals';

describe('PhysicalVisitTimeline', () => {
  // it('renders timeline with visits', () => {
  //   render(
  //     <TestProvider>
  //       <MemoryRouter>
  //         <PhysicalVisitTimeline is_superuser={true} />
  //       </MemoryRouter>
  //     </TestProvider>,
  //   );

  //   // Check for scheduled visit text from Translation mock
  //   expect(screen.getAllByText('Scheduled Visit').length).toBeGreaterThan(0);

  //   // Check that status cards rendered (3 visits in component logic)
  //   expect(screen.getAllByTestId('mock-status-card').length).toBeGreaterThan(0);
  // });

  it('opens cancel modal on cancel button click', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <PhysicalVisitTimeline is_superuser={true} />
        </MemoryRouter>
      </TestProvider>,
    );

    const cancelBtn = screen.getByText('Cancel');
    fireEvent.click(cancelBtn);

    expect(modals.open).toHaveBeenCalledWith(
      expect.objectContaining({ modalId: 'cancel-visit' }),
    );
  });

  it('opens complete modal on complete button click', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <PhysicalVisitTimeline is_superuser={true} />
        </MemoryRouter>
      </TestProvider>,
    );

    const completeBtn = screen.getByText('Done');
    fireEvent.click(completeBtn);

    expect(modals.open).toHaveBeenCalledWith(
      expect.objectContaining({ modalId: 'complete-visit' }),
    );
  });
});
