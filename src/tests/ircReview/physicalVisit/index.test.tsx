import { TestProvider } from '@/tests/component/TestProvider';
import PhysicalVisit from '@pages/auth/ircReview/physicalVisit';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

vi.mock('@hooks/useAppSettings', () => ({
  usePlatformSettings: () => ({
    settings: { erc_name: 'ERC Name' },
  }),
}));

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
  default: vi.fn((...args) => {
    const [url] = args;
    if (url === 'physical-visits/logs') {
      return { data: { data: { results: [] } } };
    }
    if (url === '/physical-visits/') {
      return { data: { data: { results: [] } } };
    }
    return { data: { data: {} } };
  }),
}));

vi.mock('@utils/rolePermissions', () => ({
  useRolePermission: () => ({
    isSuperAdmin: true,
    checkPermission: () => true,
  }),
}));

vi.mock('@mantine/modals', () => ({
  modals: {
    open: vi.fn(),
  },
}));

vi.mock('./PhysicalVisitModal', () => ({
  __esModule: true,
  default: () => <div>MockPhysicalVisitModal</div>,
}));

vi.mock('./physicalVisitTimeline', () => ({
  __esModule: true,
  default: () => <div>MockPhysicalVisitTimeline</div>,
}));

describe('PhysicalVisit Component', () => {
  it('renders no visit state when no visits exist', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <PhysicalVisit />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(screen.getAllByText('Physical Visits Log')[0]).toBeInTheDocument();
    expect(
      screen.getByText('physicalVisit.buttonText.title'),
    ).toBeInTheDocument();
  });

  // it('opens modal on button click', () => {
  //   const modals = require('@mantine/modals').modals;

  //   render(
  //     <TestProvider>
  //       <MemoryRouter>
  //         <PhysicalVisit />
  //       </MemoryRouter>
  //     </TestProvider>,
  //   );

  //   const scheduleButton = screen.getByText('physicalVisit.buttonText.title');
  //   fireEvent.click(scheduleButton);
  //   expect(modals.open).toHaveBeenCalled();
  // });

  // it('renders timeline when visits exist', () => {
  //   const useFetch = require('@hooks/useFetch').default;
  //   useFetch.mockImplementationOnce(() => ({
  //     data: {
  //       data: {
  //         results: [
  //           {
  //             created_date: new Date().toISOString(),
  //             status: 'completed',
  //           },
  //         ],
  //       },
  //     },
  //   }));

  //   render(
  //     <TestProvider>
  //       <MemoryRouter>
  //         <PhysicalVisit />
  //       </MemoryRouter>
  //     </TestProvider>,
  //   );

  //   expect(screen.getByText('MockPhysicalVisitTimeline')).toBeInTheDocument();
  // });
});
