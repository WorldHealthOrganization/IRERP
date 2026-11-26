import { TestProvider } from '@/tests/component/TestProvider';
import * as useAppSettingsModule from '@hooks/useAppSettings';
import * as queryClientModule from '@libs/queryClient';
import { modals } from '@mantine/modals';
import PhysicalVisitModal from '@pages/auth/ircReview/physicalVisit/PhysicalVisitModal';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi, type Mock } from 'vitest';

// Mock Translation to just render tkey
vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

// Mock usePlatformSettings to provide erc_name
(
  vi.spyOn(useAppSettingsModule, 'usePlatformSettings') as unknown as Mock
).mockReturnValue({
  settings: {
    erc_name: 'TestIRC',
  },
});

// Mock modals close function
vi.mock('@mantine/modals', () => ({
  modals: {
    close: vi.fn(),
  },
}));

// Mock queryClient's prefetchQuery, invalidateQueries, refetchQueries
(
  vi.spyOn(queryClientModule.default, 'prefetchQuery') as unknown as Mock
).mockImplementation(() => Promise.resolve());
(
  vi.spyOn(queryClientModule.default, 'invalidateQueries') as unknown as Mock
).mockImplementation(() => Promise.resolve());
(
  vi.spyOn(queryClientModule.default, 'refetchQueries') as unknown as Mock
).mockImplementation(() => Promise.resolve());

describe('PhysicalVisitModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders form fields and buttons', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <PhysicalVisitModal ircAction="pending" />
        </MemoryRouter>
      </TestProvider>,
    );

    // Title and description
    expect(screen.getByText('scheduleModal.title')).toBeInTheDocument();
    expect(screen.getByText('scheduleModal.desc')).toBeInTheDocument();

    // Date picker label
    expect(
      screen.getByText('scheduleModal.inputs.date.label'),
    ).toBeInTheDocument();

    // Note textarea label
    expect(
      screen.getByText('scheduleModal.inputs.note.label'),
    ).toBeInTheDocument();

    // Schedule and Cancel buttons
    expect(
      screen.getByRole('button', { name: /scheduleModal.buttons.schedule/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /scheduleModal.buttons.cancel/i }),
    ).toBeInTheDocument();
  });

  it('calls modals.close when cancel button is clicked', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <PhysicalVisitModal ircAction="pending" />
        </MemoryRouter>
      </TestProvider>,
    );
    const cancelBtn = screen.getByRole('button', {
      name: /scheduleModal.buttons.cancel/i,
    });

    fireEvent.click(cancelBtn);

    expect(modals.close).toHaveBeenCalledWith('physical-visit');
  });

  // it('shows file upload when ircAction is completed', () => {
  //   render(
  //     <TestProvider>
  //       <MemoryRouter>
  //         <PhysicalVisitModal ircAction="completed" />
  //       </MemoryRouter>
  //     </TestProvider>,
  //   );

  //   // File upload input presence by label text
  //   expect(screen.getByLabelText(/upload photo\/docs/i)).toBeInTheDocument();
  // });

  it('does not show file upload when ircAction is not completed', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <PhysicalVisitModal ircAction="pending" />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(
      screen.queryByLabelText(/upload photo\/docs/i),
    ).not.toBeInTheDocument();
  });

  // Additional tests could include simulating form submit, validation, etc.
});
