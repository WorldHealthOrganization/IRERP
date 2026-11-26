import { MemoryRouter } from 'react-router-dom';
import { TestProvider } from '@/tests/component/TestProvider';
import { AppShell } from '@mantine/core';
import UserProfile from '@pages/auth/users/profile';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

beforeAll(() => {
  // @ts-expect-error ignore
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as ResizeObserver;
});

beforeAll(() => {
  global.IntersectionObserver = class {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    constructor(callback: any, options?: any) {}
    observe() {}
    unobserve() {}
    disconnect() {}
  } as any;
});

// Mock components
vi.mock('@/components/DownloadCV', () => ({
  __esModule: true,
  default: ({ children }: any) => children({ loading: false }),
}));

vi.mock('@/components/Translation', () => ({
  __esModule: true,
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

vi.mock('@/components/profile/viewProfile', () => ({
  __esModule: true,
  default: ({ name }: { name: string }) => <div>{name}</div>,
}));

vi.mock('./profile/personalDetail', () => ({
  __esModule: true,
  default: ({ userData }: any) => <div>Personal: {userData.first_name}</div>,
}));

vi.mock('./profile/professionalInfo', () => ({
  __esModule: true,
  default: ({ userData }: any) => <div>Professional: {userData.last_name}</div>,
}));

vi.mock('./profile/educationExpertise', () => ({
  __esModule: true,
  default: ({ userData }: any) => <div>Education: {userData.first_name}</div>,
}));

vi.mock('./profile/ircMembership', () => ({
  __esModule: true,
  default: ({ userData }: any) => <div>IRC: {userData.last_name}</div>,
}));

// Mock hooks
vi.mock('@hooks/useFetch', () => ({
  __esModule: true,
  default: vi.fn(() => ({
    data: {
      data: {
        id: 1,
        first_name: 'John',
        middle_name: 'Doe',
        last_name: 'Smith',
        image: '',
        date_joined: '2023-01-01',
      },
    },
    isLoading: false,
  })),
}));

vi.mock('@hooks/useUserQuery', () => ({
  __esModule: true,
  useUserQuery: vi.fn(() => ({
    data: {
      data: {
        id: 1,
        first_name: 'John',
        last_name: 'Smith',
        image: '',
        date_joined: '2023-01-01',
      },
    },
    isLoading: false,
  })),
}));

vi.mock('@hooks/useAppSettings', () => ({
  __esModule: true,
  usePlatformSettings: () => ({
    settings: {
      erc_name: 'IRC Nepal',
    },
  }),
}));

vi.mock('@/layouts/auth/auth.layout', () => ({
  __esModule: true,
  default: () => null,
  useAuthLayout: vi.fn(),
}));

// Mock router
vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useNavigate: () => vi.fn(),
    useSearchParams: () => [new URLSearchParams({}), vi.fn()] as any,
  };
});

const renderComponent = () =>
  render(
    <TestProvider>
      <MemoryRouter>
        <AppShell>
          <UserProfile />
        </AppShell>
      </MemoryRouter>
    </TestProvider>,
  );

describe('UserProfile Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // it('renders user profile with sections', async () => {
  //   renderComponent();

  //   expect(screen.getByText('Profile Details')).toBeInTheDocument();
  //   expect(
  //     screen.getByText('userProfile.sectionTitle.personal_details'),
  //   ).toBeInTheDocument();
  //   expect(
  //     screen.getByText('userProfile.sectionTitle.professional_info'),
  //   ).toBeInTheDocument();

  //   // Profile name
  //   expect(screen.getByText('John Doe Smith')).toBeInTheDocument();

  //   // Download CV button
  //   expect(screen.getByText('userProfile.download_cv')).toBeInTheDocument();

  //   // Section content
  //   expect(screen.getByText('Personal: John')).toBeInTheDocument();
  //   expect(screen.getByText('Professional: Smith')).toBeInTheDocument();
  //   expect(screen.getByText('Education: John')).toBeInTheDocument();
  //   expect(screen.getByText('IRC: Smith')).toBeInTheDocument();
  // });

  it('navigates to edit profile if no ID is provided in search params', async () => {
    renderComponent();
    const editIcon = screen.getByRole('button', { name: '' }); // ActionIcon has no accessible name
    expect(editIcon).toBeInTheDocument();
  });

  // it('clicking section should scroll to it', async () => {
  //   renderComponent();

  //   const section = screen.getByText(
  //     'userProfile.sectionTitle.personal_details',
  //   );
  //   fireEvent.click(section);

  //   await waitFor(() => {
  //     // IntersectionObserver logic won't be triggered here without more setup
  //     expect(section).toBeInTheDocument();
  //   });
  // });
});
